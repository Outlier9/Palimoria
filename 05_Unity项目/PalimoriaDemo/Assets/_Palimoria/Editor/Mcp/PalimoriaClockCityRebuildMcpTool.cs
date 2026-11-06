using System;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using Palimoria.ClockCity;
using Palimoria.EditorTools;
using Unity.AI.MCP.Editor.Helpers;
using Unity.AI.MCP.Editor.ToolRegistry;
using UnityEditor;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Palimoria.Editor.Mcp
{
    /// <summary>
    /// Rebuilds only the approved Clock City blockout scene through its existing generator.
    /// A successful preview and matching one-use token are required before replacement.
    /// </summary>
    public static class PalimoriaClockCityRebuildMcpTool
    {
        private const string ToolName = "palimoria_rebuild_clock_city";
        private const string ScenePath =
            "Assets/_Palimoria/Environment/ClockCity/Scenes/ClockCity_Blockout.unity";
        private const string PreviewTokenKey = "Palimoria.Mcp.ClockCityRebuildPreviewToken";

        [McpTool(
            ToolName,
            "Previews or rebuilds the Clock City blockout through the existing approved generator. Call with action 'preview' first, then pass its one-use confirmationToken with action 'rebuild'. Refuses to run in Play Mode, while compiling/updating, or when any open scene has unsaved changes.",
            "Preview or rebuild Clock City",
            EnabledByDefault = true,
            Groups = new[] { "palimoria", "clock-city" })]
        public static object HandleCommand(RebuildParameters parameters)
        {
            string action = parameters?.Action?.Trim().ToLowerInvariant();
            return action switch
            {
                "preview" => Preview(),
                "rebuild" => Rebuild(parameters.ConfirmationToken),
                _ => Response.Error("INVALID_ACTION", new
                {
                    expected = new[] { "preview", "rebuild" }
                })
            };
        }

        private static object Preview()
        {
            string blocker = GetBlocker();
            string token = blocker == null ? Guid.NewGuid().ToString("N") : string.Empty;
            if (blocker == null)
            {
                SessionState.SetString(PreviewTokenKey, token);
            }
            else
            {
                SessionState.EraseString(PreviewTokenKey);
            }

            Scene activeScene = SceneManager.GetActiveScene();
            string absolutePath = ToAbsolutePath(ScenePath);
            bool sceneExists = File.Exists(absolutePath);

            return Response.Success("Clock City rebuild preview created. No scene or asset was changed.", new
            {
                canRebuild = blocker == null,
                blocker,
                confirmationToken = token,
                tokenUsage = "One use in this Unity Editor session.",
                target = new
                {
                    scenePath = ScenePath,
                    sceneExists,
                    fileSizeBytes = sceneExists ? new FileInfo(absolutePath).Length : 0L,
                    fileSha256 = sceneExists ? ComputeSha256(absolutePath) : string.Empty,
                    activeScenePath = activeScene.IsValid() ? activeScene.path : string.Empty,
                    activeSceneDirty = activeScene.IsValid() && activeScene.isDirty,
                    openSceneCount = SceneManager.sceneCount
                },
                replacement = new
                {
                    generator = nameof(ClockCityBlockoutSceneCreator),
                    method = nameof(ClockCityBlockoutSceneCreator.CreateScene),
                    effect = "Replace the target scene with a newly generated Clock City blockout, review camera, and player proxy.",
                    preservesManualSceneEdits = false
                }
            });
        }

        private static object Rebuild(string confirmationToken)
        {
            string expectedToken = SessionState.GetString(PreviewTokenKey, string.Empty);
            if (string.IsNullOrWhiteSpace(confirmationToken) ||
                string.IsNullOrEmpty(expectedToken) ||
                !string.Equals(confirmationToken, expectedToken, StringComparison.Ordinal))
            {
                return Response.Error("PREVIEW_REQUIRED", new
                {
                    recovery = "Call this tool with action 'preview', inspect the result, then retry with its confirmationToken."
                });
            }

            string blocker = GetBlocker();
            if (blocker != null)
            {
                return Response.Error("REBUILD_BLOCKED", new { blocker });
            }

            SessionState.EraseString(PreviewTokenKey);
            ClockCityBlockoutSceneCreator.CreateScene();

            Scene rebuiltScene = SceneManager.GetActiveScene();
            ClockCityBlockoutBuilder builder = UnityEngine.Object.FindFirstObjectByType<ClockCityBlockoutBuilder>();
            bool saved = rebuiltScene.IsValid() &&
                         rebuiltScene.path == ScenePath &&
                         !rebuiltScene.isDirty &&
                         File.Exists(ToAbsolutePath(ScenePath));

            if (!saved || builder == null)
            {
                return Response.Error("REBUILD_VERIFICATION_FAILED", new
                {
                    activeScenePath = rebuiltScene.IsValid() ? rebuiltScene.path : string.Empty,
                    activeSceneDirty = rebuiltScene.IsValid() && rebuiltScene.isDirty,
                    builderFound = builder != null
                });
            }

            return Response.Success("Clock City blockout rebuilt and saved.", new
            {
                scenePath = rebuiltScene.path,
                rootObjectCount = rebuiltScene.rootCount,
                builderObject = builder.gameObject.name,
                fileSha256 = ComputeSha256(ToAbsolutePath(ScenePath))
            });
        }

        private static string GetBlocker()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode)
            {
                return "Exit Play Mode before rebuilding.";
            }

            if (EditorApplication.isCompiling || EditorApplication.isUpdating)
            {
                return "Wait for Unity compilation and asset updates to finish.";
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

        private static string ToAbsolutePath(string assetPath)
        {
            string projectRoot = Directory.GetParent(Application.dataPath)?.FullName ?? string.Empty;
            return Path.Combine(projectRoot, assetPath);
        }

        private static string ComputeSha256(string path)
        {
            using SHA256 sha256 = SHA256.Create();
            using FileStream stream = File.OpenRead(path);
            return BitConverter.ToString(sha256.ComputeHash(stream)).Replace("-", string.Empty).ToLowerInvariant();
        }

        public sealed class RebuildParameters
        {
            [McpDescription("Action to perform: 'preview' or 'rebuild'.", Required = true)]
            public string Action { get; set; }

            [McpDescription("One-use token returned by the latest successful preview.", Required = false)]
            public string ConfirmationToken { get; set; }
        }
    }
}
