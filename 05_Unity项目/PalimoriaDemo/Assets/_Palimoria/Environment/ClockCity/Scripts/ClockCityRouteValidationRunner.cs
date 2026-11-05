using System.Collections.Generic;
using System.IO;
using UnityEngine;

#if UNITY_EDITOR
using UnityEditor;
#endif

namespace Palimoria.ClockCity
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class ClockCityRouteValidationRunner : MonoBehaviour
    {
        [SerializeField] private float speed = 7f;
        [SerializeField] private float waypointRadius = 0.75f;
        [SerializeField] private float stuckTimeout = 5f;
        [SerializeField] private float totalTimeout = 120f;

        private readonly List<string> events = new();
        private CharacterController controller;
        private ClockCityReviewController reviewController;
        private int waypointIndex = 1;
        private float elapsed;
        private float waypointElapsed;
        private Vector3 lastProgressPosition;
        private float lastProgressTime;
        private bool finished;
        private string lastCollision = "none";

        private static readonly (string name, int waypoint)[] ZoneEnds =
        {
            ("Z01", 2), ("Z02", 5), ("Z03", 8), ("Z04", 12), ("Z05", 13)
        };

        private void Awake()
        {
            controller = GetComponent<CharacterController>();
            reviewController = GetComponent<ClockCityReviewController>();
        }

        private void Start()
        {
            if (reviewController != null)
            {
                reviewController.SetMovementInputEnabled(false);
            }

            transform.position = ClockCityBlockoutBuilder.TraversalPathPoints[0] + Vector3.up * 0.08f;
            lastProgressPosition = transform.position;
            events.Add($"START position={Format(transform.position)}");
        }

        private void Update()
        {
            if (finished)
            {
                return;
            }

            elapsed += Time.deltaTime;
            waypointElapsed += Time.deltaTime;
            Vector3 target = ClockCityBlockoutBuilder.TraversalPathPoints[waypointIndex];
            Vector3 horizontal = target - transform.position;
            horizontal.y = 0f;

            if (horizontal.magnitude <= waypointRadius)
            {
                ReachWaypoint();
                return;
            }

            Vector3 direction = horizontal.normalized;
            float vertical = controller.isGrounded ? -2f : -12f;
            CollisionFlags flags = controller.Move(new Vector3(direction.x * speed, vertical, direction.z * speed) * Time.deltaTime);
            transform.forward = Vector3.Slerp(transform.forward, direction, Time.deltaTime * 12f);

            if (Vector3.Distance(transform.position, lastProgressPosition) >= 0.5f)
            {
                lastProgressPosition = transform.position;
                lastProgressTime = elapsed;
            }

            if (elapsed - lastProgressTime >= stuckTimeout)
            {
                Finish(false, $"STUCK before {ClockCityBlockoutBuilder.TraversalPathLabels[waypointIndex]}, flags={flags}, position={Format(transform.position)}, collision={lastCollision}");
            }
            else if (elapsed >= totalTimeout)
            {
                Finish(false, $"TIMEOUT before {ClockCityBlockoutBuilder.TraversalPathLabels[waypointIndex]}, position={Format(transform.position)}");
            }
        }

        private void ReachWaypoint()
        {
            events.Add($"{ClockCityBlockoutBuilder.TraversalPathLabels[waypointIndex]} reached total={elapsed:F2}s segment={waypointElapsed:F2}s position={Format(transform.position)}");
            foreach ((string name, int waypoint) in ZoneEnds)
            {
                if (waypoint == waypointIndex)
                {
                    events.Add($"ZONE {name} end={elapsed:F2}s");
                }
            }

            waypointIndex++;
            waypointElapsed = 0f;
            lastProgressPosition = transform.position;
            lastProgressTime = elapsed;
            if (waypointIndex >= ClockCityBlockoutBuilder.TraversalPathPoints.Length)
            {
                Finish(true, $"PASS reached P11 in {elapsed:F2}s position={Format(transform.position)}");
            }
        }

        private void Finish(bool passed, string conclusion)
        {
            finished = true;
            events.Add(conclusion);
            string projectRoot = Path.GetFullPath(Path.Combine(Application.dataPath, "../../.."));
            string outputRoot = Path.Combine(projectRoot, "10_测试与反馈", "停滞钟城", "2026-11-05_阶段1灰盒验收");
            Directory.CreateDirectory(outputRoot);
            string path = Path.Combine(outputRoot, "PlayModeRouteValidation.txt");
            List<string> lines = new()
            {
                "Clock City CharacterController Play validation",
                $"Unity: {Application.unityVersion}",
                $"Result: {(passed ? "PASS" : "FAIL")}",
                $"Speed: {speed:F1} m/s",
                $"Conclusion: {conclusion}",
                string.Empty,
                "Event log:"
            };
            lines.AddRange(events);
            File.WriteAllLines(path, lines);
            Debug.Log($"Clock City route validation {(passed ? "PASS" : "FAIL")}: {path}");

#if UNITY_EDITOR
            EditorApplication.delayCall += () => EditorApplication.isPlaying = false;
#endif
        }

        private void OnControllerColliderHit(ControllerColliderHit hit)
        {
            if (Mathf.Abs(hit.normal.y) < 0.5f)
            {
                lastCollision = $"{hit.collider.name} normal={Format(hit.normal)} point={Format(hit.point)}";
            }
        }

        private static string Format(Vector3 value) => $"({value.x:F2},{value.y:F2},{value.z:F2})";
    }
}
