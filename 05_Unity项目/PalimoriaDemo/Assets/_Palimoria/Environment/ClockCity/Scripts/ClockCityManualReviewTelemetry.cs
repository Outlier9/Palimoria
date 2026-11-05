using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace Palimoria.ClockCity
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class ClockCityManualReviewTelemetry : MonoBehaviour
    {
        [SerializeField] private Camera viewCamera;
        [SerializeField] private float sampleInterval = 0.5f;

        private readonly List<string> events = new();
        private float nextSampleTime;
        private bool fallRecorded;

        public void SetViewCamera(Camera camera) => viewCamera = camera;

        private void Start()
        {
            if (viewCamera == null)
            {
                viewCamera = Camera.main;
            }

            events.Add($"START time={DateTime.Now:O} position={Format(transform.position)}");
            WriteReport("RUNNING");
        }

        private void Update()
        {
            if (Time.unscaledTime < nextSampleTime)
            {
                return;
            }

            nextSampleTime = Time.unscaledTime + sampleInterval;
            events.Add($"t={Time.time:F1}s player={Format(transform.position)} camera={Format(viewCamera != null ? viewCamera.transform.position : Vector3.zero)} {DescribeCameraState()}");

            if (!fallRecorded && transform.position.y < -4f)
            {
                fallRecorded = true;
                events.Add($"FAIL_FALL position={Format(transform.position)}");
            }

            WriteReport(fallRecorded ? "FAIL_FALL" : "RUNNING");
        }

        private string DescribeCameraState()
        {
            if (viewCamera == null)
            {
                return "cameraState=missing";
            }

            Collider[] overlaps = Physics.OverlapSphere(viewCamera.transform.position, 0.2f, Physics.DefaultRaycastLayers, QueryTriggerInteraction.Ignore);
            foreach (Collider overlap in overlaps)
            {
                if (overlap.transform == transform || overlap.transform.IsChildOf(transform))
                {
                    continue;
                }

                return $"cameraState=overlap collider={overlap.name}";
            }

            return "cameraState=clear";
        }

        private void OnDisable()
        {
            if (Application.isPlaying)
            {
                WriteReport(fallRecorded ? "FAIL_FALL" : "STOPPED");
            }
        }

        private void WriteReport(string result)
        {
            string projectRoot = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "..", ".."));
            string outputDirectory = Path.Combine(projectRoot, "10_测试与反馈", "停滞钟城", "2026-11-05_阶段1灰盒验收");
            Directory.CreateDirectory(outputDirectory);
            string outputPath = Path.Combine(outputDirectory, "ManualReviewTelemetry.txt");

            using StreamWriter writer = new(outputPath, false);
            writer.WriteLine("Clock City manual review telemetry");
            writer.WriteLine($"Unity: {Application.unityVersion}");
            writer.WriteLine($"Result: {result}");
            writer.WriteLine();
            foreach (string entry in events)
            {
                writer.WriteLine(entry);
            }
        }

        private static string Format(Vector3 value) => $"({value.x:F2},{value.y:F2},{value.z:F2})";
    }
}
