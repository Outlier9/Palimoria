using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using Palimoria.EditorTools;
using Unity.AI.MCP.Editor.Helpers;
using Unity.AI.MCP.Editor.ToolRegistry;
using UnityEditor;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Palimoria.Editor.Mcp
{
    /// <summary>
    /// Starts the approved Clock City CharacterController traversal and reports its file-backed result.
    /// The tool never blocks while Play Mode is running; callers poll with action 'status'.
    /// </summary>
    public static class PalimoriaClockCityRouteValidationMcpTool
    {
        private const string ToolName = "palimoria_validate_clock_city_route";
        private const string RunIdKey = "Palimoria.Mcp.ClockCityRouteValidation.RunId";
        private const string StartedUtcTicksKey = "Palimoria.Mcp.ClockCityRouteValidation.StartedUtcTicks";
        private const string BaselineWriteUtcTicksKey = "Palimoria.Mcp.ClockCityRouteValidation.BaselineWriteUtcTicks";
        private const double ToolTimeoutSeconds = 150d;

        [McpTool(
            ToolName,
            "Starts or polls the approved Clock City CharacterController route validation. Call action 'start' once, then action 'status' until it returns passed or failed. Start refuses dirty scenes, Play Mode, compilation, asset updates, or another active run.",
            "Validate Clock City route",
            EnabledByDefault = true,
            Groups = new[] { "palimoria", "clock-city", "validation" })]
        public static object HandleCommand(ValidationParameters parameters)
        {
            string action = parameters?.Action?.Trim().ToLowerInvariant();
            return action switch
            {
                "start" => Start(),
                "status" => Status(parameters?.RunId),
                _ => Response.Error("INVALID_ACTION", new { expected = new[] { "start", "status" } })
            };
        }

        private static object Start()
        {
            string blocker = GetStartBlocker();
            if (blocker != null)
            {
                return Response.Error("VALIDATION_BLOCKED", new { blocker });
            }

            string resultPath = GetResultPath();
            long baselineWriteUtcTicks = File.Exists(resultPath)
                ? File.GetLastWriteTimeUtc(resultPath).Ticks
                : 0L;
            string runId = Guid.NewGuid().ToString("N");
            long startedUtcTicks = DateTime.UtcNow.Ticks;

            SessionState.SetString(RunIdKey, runId);
            SessionState.SetString(StartedUtcTicksKey, startedUtcTicks.ToString(CultureInfo.InvariantCulture));
            SessionState.SetString(BaselineWriteUtcTicksKey, baselineWriteUtcTicks.ToString(CultureInfo.InvariantCulture));

            if (!ClockCityRouteValidationMenu.TryRun(out string error))
            {
                ClearRunState();
                return Response.Error("VALIDATION_START_FAILED", new { error });
            }

            return Response.Success("Clock City route validation started. Poll this tool with action 'status' and the returned runId.", new
            {
                runId,
                status = "running",
                resultPath,
                timeoutSeconds = ToolTimeoutSeconds
            });
        }

        private static object Status(string requestedRunId)
        {
            string runId = SessionState.GetString(RunIdKey, string.Empty);
            if (string.IsNullOrEmpty(runId))
            {
                return Response.Error("NO_ACTIVE_VALIDATION", new
                {
                    recovery = "Call this tool with action 'start'.",
                    resultPath = GetResultPath()
                });
            }

            if (!string.IsNullOrWhiteSpace(requestedRunId) &&
                !string.Equals(requestedRunId, runId, StringComparison.Ordinal))
            {
                return Response.Error("RUN_ID_MISMATCH", new { activeRunId = runId });
            }

            long startedUtcTicks = ReadSessionTicks(StartedUtcTicksKey);
            long baselineWriteUtcTicks = ReadSessionTicks(BaselineWriteUtcTicksKey);
            DateTime startedUtc = new(startedUtcTicks, DateTimeKind.Utc);
            double elapsedSeconds = Math.Max(0d, (DateTime.UtcNow - startedUtc).TotalSeconds);
            string resultPath = GetResultPath();

            if (HasFreshResult(resultPath, baselineWriteUtcTicks, startedUtcTicks))
            {
                ParsedResult parsed = ParseResult(resultPath);
                ClearRunState();
                return Response.Success($"Clock City route validation {parsed.Status}.", new
                {
                    runId,
                    status = parsed.Status,
                    parsed.UnityVersion,
                    parsed.Conclusion,
                    parsed.LastReachedPoint,
                    parsed.FailingSegment,
                    parsed.TotalSeconds,
                    zoneEndSeconds = parsed.ZoneEndSeconds,
                    resultPath
                });
            }

            if (elapsedSeconds >= ToolTimeoutSeconds)
            {
                if (EditorApplication.isPlayingOrWillChangePlaymode)
                {
                    EditorApplication.isPlaying = false;
                }

                ClearRunState();
                return Response.Error("VALIDATION_TIMED_OUT", new
                {
                    runId,
                    status = "timed_out",
                    elapsedSeconds,
                    resultPath
                });
            }

            if (!EditorApplication.isPlayingOrWillChangePlaymode && elapsedSeconds > 5d)
            {
                ClearRunState();
                return Response.Error("VALIDATION_INTERRUPTED", new
                {
                    runId,
                    status = "interrupted",
                    elapsedSeconds,
                    recovery = "Inspect the Unity Console, then start a new validation run.",
                    resultPath
                });
            }

            return Response.Success("Clock City route validation is still running.", new
            {
                runId,
                status = "running",
                elapsedSeconds,
                currentEditorState = EditorApplication.isPlaying ? "play_mode" : "entering_play_mode",
                resultPath
            });
        }

        private static string GetStartBlocker()
        {
            if (EditorApplication.isCompiling || EditorApplication.isUpdating)
            {
                return "Wait for Unity compilation and asset updates to finish.";
            }

            if (EditorApplication.isPlayingOrWillChangePlaymode)
            {
                return "Exit Play Mode before starting route validation.";
            }

            if (!string.IsNullOrEmpty(SessionState.GetString(RunIdKey, string.Empty)))
            {
                return "A route validation run is already active. Poll it with action 'status'.";
            }

            string[] dirtyScenes = Enumerable.Range(0, SceneManager.sceneCount)
                .Select(SceneManager.GetSceneAt)
                .Where(scene => scene.IsValid() && scene.isLoaded && scene.isDirty)
                .Select(scene => string.IsNullOrEmpty(scene.path) ? scene.name : scene.path)
                .ToArray();

            return dirtyScenes.Length > 0
                ? $"Unsaved scene changes detected: {string.Join(", ", dirtyScenes)}"
                : null;
        }

        private static bool HasFreshResult(string path, long baselineWriteUtcTicks, long startedUtcTicks)
        {
            if (!File.Exists(path))
            {
                return false;
            }

            long writeUtcTicks = File.GetLastWriteTimeUtc(path).Ticks;
            return writeUtcTicks > baselineWriteUtcTicks && writeUtcTicks >= startedUtcTicks;
        }

        private static ParsedResult ParseResult(string path)
        {
            string[] lines = File.ReadAllLines(path);
            string result = ReadValue(lines, "Result:");
            string conclusion = ReadValue(lines, "Conclusion:");
            string unityVersion = ReadValue(lines, "Unity:");
            string[] reachedLines = lines.Where(line => line.Contains(" reached total=", StringComparison.Ordinal)).ToArray();
            string lastReachedPoint = reachedLines.LastOrDefault()?.Split(' ')[0] ?? string.Empty;
            string failingSegment = result == "PASS" ? string.Empty : ExtractFailingSegment(conclusion);
            Dictionary<string, float> zoneEndSeconds = lines
                .Where(line => line.StartsWith("ZONE ", StringComparison.Ordinal) && line.Contains(" end=", StringComparison.Ordinal))
                .Select(ParseZoneEnd)
                .Where(item => item.HasValue)
                .ToDictionary(item => item.Value.zone, item => item.Value.seconds);

            return new ParsedResult
            {
                Status = result == "PASS" ? "passed" : "failed",
                UnityVersion = unityVersion,
                Conclusion = conclusion,
                LastReachedPoint = lastReachedPoint,
                FailingSegment = failingSegment,
                TotalSeconds = ExtractSeconds(conclusion),
                ZoneEndSeconds = zoneEndSeconds
            };
        }

        private static (string zone, float seconds)? ParseZoneEnd(string line)
        {
            string[] parts = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length < 3 || !parts[2].StartsWith("end=", StringComparison.Ordinal))
            {
                return null;
            }

            string value = parts[2].Substring("end=".Length).TrimEnd('s');
            return float.TryParse(value, NumberStyles.Float, CultureInfo.InvariantCulture, out float seconds)
                ? (parts[1], seconds)
                : null;
        }

        private static string ExtractFailingSegment(string conclusion)
        {
            const string before = " before ";
            int start = conclusion.IndexOf(before, StringComparison.Ordinal);
            if (start < 0)
            {
                return string.Empty;
            }

            start += before.Length;
            int end = conclusion.IndexOf(',', start);
            return (end < 0 ? conclusion.Substring(start) : conclusion.Substring(start, end - start)).Trim();
        }

        private static float? ExtractSeconds(string conclusion)
        {
            const string marker = " in ";
            int start = conclusion.IndexOf(marker, StringComparison.Ordinal);
            if (start < 0)
            {
                return null;
            }

            start += marker.Length;
            int end = conclusion.IndexOf('s', start);
            string value = end < 0 ? conclusion.Substring(start) : conclusion.Substring(start, end - start);
            return float.TryParse(value, NumberStyles.Float, CultureInfo.InvariantCulture, out float seconds)
                ? seconds
                : null;
        }

        private static string ReadValue(IEnumerable<string> lines, string prefix)
        {
            string line = lines.FirstOrDefault(item => item.StartsWith(prefix, StringComparison.Ordinal));
            return line == null ? string.Empty : line.Substring(prefix.Length).Trim();
        }

        private static long ReadSessionTicks(string key)
        {
            string value = SessionState.GetString(key, "0");
            return long.TryParse(value, NumberStyles.Integer, CultureInfo.InvariantCulture, out long ticks)
                ? ticks
                : 0L;
        }

        private static string GetResultPath()
        {
            string projectRoot = Path.GetFullPath(Path.Combine(Application.dataPath, "../../.."));
            return Path.Combine(projectRoot, "10_测试与反馈", "停滞钟城", "2026-11-05_阶段1灰盒验收", "PlayModeRouteValidation.txt");
        }

        private static void ClearRunState()
        {
            SessionState.EraseString(RunIdKey);
            SessionState.EraseString(StartedUtcTicksKey);
            SessionState.EraseString(BaselineWriteUtcTicksKey);
        }

        public sealed class ValidationParameters
        {
            [McpDescription("Action to perform: 'start' or 'status'.", Required = true)]
            public string Action { get; set; }

            [McpDescription("Optional runId returned by 'start'. Recommended when polling 'status'.", Required = false)]
            public string RunId { get; set; }
        }

        private sealed class ParsedResult
        {
            public string Status { get; set; }
            public string UnityVersion { get; set; }
            public string Conclusion { get; set; }
            public string LastReachedPoint { get; set; }
            public string FailingSegment { get; set; }
            public float? TotalSeconds { get; set; }
            public Dictionary<string, float> ZoneEndSeconds { get; set; }
        }
    }
}
