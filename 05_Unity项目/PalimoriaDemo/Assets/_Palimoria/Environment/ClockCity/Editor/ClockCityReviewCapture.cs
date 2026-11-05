#if UNITY_EDITOR
using System;
using System.Collections.Generic;
using System.IO;
using Palimoria.ClockCity;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Palimoria.EditorTools
{
    public static class ClockCityReviewCapture
    {
        private const string ScenePath = "Assets/_Palimoria/Environment/ClockCity/Scenes/ClockCity_Blockout.unity";
        private const int ScreenshotWidth = 1920;
        private const int ScreenshotHeight = 1080;
        private const int VideoWidth = 1280;
        private const int VideoHeight = 720;
        private const int VideoFps = 15;
        private const float WalkSpeed = 7f;

        private static readonly HashSet<int> DuskViews = new() { 1, 4, 5, 6 };

        [MenuItem("Palimoria/Clock City/Capture Validation Media")]
        public static void CaptureValidationMedia()
        {
            if (!File.Exists(ScenePath))
            {
                throw new FileNotFoundException("Create the Clock City blockout scene first.", ScenePath);
            }

            EditorSceneManager.OpenScene(ScenePath, OpenSceneMode.Single);
            ClockCityBlockoutBuilder builder = UnityEngine.Object.FindFirstObjectByType<ClockCityBlockoutBuilder>();
            Camera camera = UnityEngine.Object.FindFirstObjectByType<Camera>();
            if (builder == null || camera == null)
            {
                throw new InvalidOperationException("Clock City builder or review camera is missing.");
            }

            string outputRoot = GetOutputRoot();
            string dayFolder = Path.Combine(outputRoot, "Screenshots", "Day");
            string duskFolder = Path.Combine(outputRoot, "Screenshots", "StormDusk");
            string frameFolder = Path.Combine(outputRoot, "VideoFrames");
            Directory.CreateDirectory(dayFolder);
            Directory.CreateDirectory(duskFolder);
            RecreateDirectory(frameFolder);

            builder.UseDayLighting();
            CaptureViewpoints(camera, dayFolder, null);

            builder.UseStormDuskLighting();
            CaptureViewpoints(camera, duskFolder, DuskViews);

            builder.UseDayLighting();
            CaptureWalkthroughFrames(camera, frameFolder);
            WriteMetrics(outputRoot);
            builder.UseDayLighting();
            EditorSceneManager.MarkSceneDirty(EditorSceneManager.GetActiveScene());
            EditorSceneManager.SaveOpenScenes();
            AssetDatabase.Refresh();
            Debug.Log($"Clock City validation media captured: {outputRoot}");
        }

        private static void CaptureViewpoints(Camera camera, string folder, HashSet<int> filter)
        {
            Transform root = GameObject.Find("GENERATED_CLOCK_CITY/ReviewViewpoints")?.transform;
            if (root == null)
            {
                throw new InvalidOperationException("Review viewpoints are missing.");
            }

            for (int i = 0; i < root.childCount; i++)
            {
                int viewNumber = i + 1;
                if (filter != null && !filter.Contains(viewNumber))
                {
                    continue;
                }

                Transform view = root.GetChild(i);
                camera.transform.SetPositionAndRotation(view.position, view.rotation);
                CaptureCamera(camera, Path.Combine(folder, $"V{viewNumber:00}_{Sanitize(view.name)}.png"), ScreenshotWidth, ScreenshotHeight);
            }
        }

        private static void CaptureWalkthroughFrames(Camera camera, string folder)
        {
            Vector3[] points = ClockCityBlockoutBuilder.TraversalPathPoints;
            float totalLength = RouteLength(points);
            int totalFrames = Mathf.CeilToInt(totalLength / WalkSpeed * VideoFps);

            for (int frame = 0; frame < totalFrames; frame++)
            {
                float distance = Mathf.Min(totalLength, frame * WalkSpeed / VideoFps);
                EvaluateRoute(points, distance, out Vector3 playerPosition, out Vector3 forward);
                float yaw = Mathf.Atan2(forward.x, forward.z) * Mathf.Rad2Deg;
                Quaternion rotation = Quaternion.Euler(18f, yaw, 0f);
                Vector3 focus = playerPosition + Vector3.up * 1.2f;
                Vector3 desired = focus - rotation * Vector3.forward * 7f;
                camera.transform.SetPositionAndRotation(ResolveCameraPosition(focus, desired), rotation);
                CaptureCamera(camera, Path.Combine(folder, $"frame_{frame:0000}.png"), VideoWidth, VideoHeight);
            }
        }

        private static Vector3 ResolveCameraPosition(Vector3 focus, Vector3 desired)
        {
            Vector3 delta = desired - focus;
            float distance = delta.magnitude;
            Vector3 direction = delta.normalized;
            if (Physics.SphereCast(focus, 0.25f, direction, out RaycastHit hit, distance, Physics.DefaultRaycastLayers, QueryTriggerInteraction.Ignore))
            {
                distance = Mathf.Max(0.6f, hit.distance - 0.15f);
            }
            return focus + direction * distance;
        }

        private static void CaptureCamera(Camera camera, string path, int width, int height)
        {
            RenderTexture texture = RenderTexture.GetTemporary(width, height, 24, RenderTextureFormat.ARGB32);
            RenderTexture previousTarget = camera.targetTexture;
            RenderTexture previousActive = RenderTexture.active;
            camera.targetTexture = texture;
            camera.Render();
            RenderTexture.active = texture;
            Texture2D image = new(width, height, TextureFormat.RGB24, false);
            image.ReadPixels(new Rect(0, 0, width, height), 0, 0);
            image.Apply();
            File.WriteAllBytes(path, image.EncodeToPNG());
            UnityEngine.Object.DestroyImmediate(image);
            camera.targetTexture = previousTarget;
            RenderTexture.active = previousActive;
            RenderTexture.ReleaseTemporary(texture);
        }

        private static void WriteMetrics(string outputRoot)
        {
            Vector3[] p = ClockCityBlockoutBuilder.MainPathControlPoints;
            (string name, int start, int end)[] zones =
            {
                ("Z01", 0, 2),
                ("Z02", 2, 5),
                ("Z03", 5, 7),
                ("Z04", 7, 10),
                ("Z05", 10, 11)
            };

            List<string> lines = new()
            {
                "Clock City blockout automated metrics",
                $"Unity: {Application.unityVersion}",
                "Camera vertical FOV: 60 degrees",
                $"Route length: {RouteLength(p):F1} m",
                $"Estimated continuous walk time at {WalkSpeed:F1} m/s: {RouteLength(p) / WalkSpeed:F1} s",
                string.Empty,
                "Per-zone estimates:"
            };

            foreach ((string name, int start, int end) in zones)
            {
                float length = RouteLength(p, start, end);
                lines.Add($"{name}: {length:F1} m / {length / WalkSpeed:F1} s");
            }

            File.WriteAllLines(Path.Combine(outputRoot, "AutomatedMetrics.txt"), lines);
        }

        private static float RouteLength(IReadOnlyList<Vector3> points, int start = 0, int end = -1)
        {
            int final = end < 0 ? points.Count - 1 : end;
            float length = 0f;
            for (int i = start; i < final; i++)
            {
                length += Vector3.Distance(points[i], points[i + 1]);
            }
            return length;
        }

        private static void EvaluateRoute(IReadOnlyList<Vector3> points, float distance, out Vector3 position, out Vector3 forward)
        {
            for (int i = 0; i < points.Count - 1; i++)
            {
                Vector3 delta = points[i + 1] - points[i];
                float segmentLength = delta.magnitude;
                if (distance <= segmentLength || i == points.Count - 2)
                {
                    position = Vector3.Lerp(points[i], points[i + 1], Mathf.Clamp01(distance / segmentLength));
                    forward = new Vector3(delta.x, 0f, delta.z).normalized;
                    return;
                }
                distance -= segmentLength;
            }

            position = points[^1];
            forward = Vector3.forward;
        }

        private static string GetOutputRoot()
        {
            string projectRoot = Path.GetFullPath(Path.Combine(Application.dataPath, "../../.."));
            string output = Path.Combine(projectRoot, "10_测试与反馈", "停滞钟城", "2026-11-05_阶段1灰盒验收");
            Directory.CreateDirectory(output);
            return output;
        }

        private static void RecreateDirectory(string path)
        {
            if (Directory.Exists(path))
            {
                Directory.Delete(path, true);
            }
            Directory.CreateDirectory(path);
        }

        private static string Sanitize(string value)
        {
            foreach (char invalid in Path.GetInvalidFileNameChars())
            {
                value = value.Replace(invalid, '_');
            }
            return value;
        }
    }
}
#endif
