#if UNITY_EDITOR
using Palimoria.ClockCity;
using UnityEditor;
using UnityEngine;

namespace Palimoria.EditorTools
{
    [InitializeOnLoad]
    public static class ClockCityRouteValidationMenu
    {
        public const string ScenePath = "Assets/_Palimoria/Environment/ClockCity/Scenes/ClockCity_Blockout.unity";
        private const string PendingKey = "Palimoria.ClockCity.RouteValidationPending";

        static ClockCityRouteValidationMenu()
        {
            EditorApplication.playModeStateChanged -= OnPlayModeStateChanged;
            EditorApplication.playModeStateChanged += OnPlayModeStateChanged;
        }

        [MenuItem("Palimoria/Clock City/Run CharacterController Route Validation")]
        public static void Run()
        {
            if (!TryRun(out string error))
            {
                Debug.LogWarning(error);
            }
        }

        public static bool TryRun(out string error)
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode)
            {
                error = "Stop Play mode before starting Clock City route validation.";
                return false;
            }

            UnityEditor.SceneManagement.EditorSceneManager.OpenScene(
                ScenePath,
                UnityEditor.SceneManagement.OpenSceneMode.Single);
            ClockCityRouteValidationRunner runner = Object.FindFirstObjectByType<ClockCityRouteValidationRunner>(FindObjectsInactive.Include);
            if (runner == null)
            {
                error = "Clock City scene is missing ClockCityRouteValidationRunner. Rebuild the approved blockout before validation.";
                return false;
            }

            runner.enabled = false;
            EditorPrefs.SetBool(PendingKey, true);
            EditorApplication.isPlaying = true;
            error = string.Empty;
            return true;
        }

        private static void OnPlayModeStateChanged(PlayModeStateChange state)
        {
            if (state == PlayModeStateChange.ExitingPlayMode)
            {
                EditorPrefs.DeleteKey(PendingKey);
                return;
            }

            if (state != PlayModeStateChange.EnteredPlayMode || !EditorPrefs.GetBool(PendingKey, false))
            {
                return;
            }

            ClockCityRouteValidationRunner runner = Object.FindFirstObjectByType<ClockCityRouteValidationRunner>(FindObjectsInactive.Include);
            if (runner == null)
            {
                Debug.LogError("Clock City route validation could not start because its runner is missing.");
                EditorPrefs.DeleteKey(PendingKey);
                EditorApplication.isPlaying = false;
                return;
            }

            EditorPrefs.DeleteKey(PendingKey);
            runner.enabled = true;
        }
    }
}
#endif
