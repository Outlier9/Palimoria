#if UNITY_EDITOR
using Palimoria.ClockCity;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Palimoria.EditorTools
{
    [InitializeOnLoad]
    public static class ClockCityRouteValidationMenu
    {
        private const string ScenePath = "Assets/_Palimoria/Environment/ClockCity/Scenes/ClockCity_Blockout.unity";
        private const string PendingKey = "Palimoria.ClockCity.RouteValidationPending";

        static ClockCityRouteValidationMenu()
        {
            EditorApplication.playModeStateChanged -= OnPlayModeStateChanged;
            EditorApplication.playModeStateChanged += OnPlayModeStateChanged;
        }

        [MenuItem("Palimoria/Clock City/Run CharacterController Route Validation")]
        public static void Run()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode)
            {
                Debug.LogWarning("Stop Play mode before starting Clock City route validation.");
                return;
            }

            EditorSceneManager.OpenScene(ScenePath, OpenSceneMode.Single);
            ClockCityRouteValidationRunner runner = Object.FindFirstObjectByType<ClockCityRouteValidationRunner>(FindObjectsInactive.Include);
            if (runner == null)
            {
                GameObject player = GameObject.Find("PlayerProxy_2m");
                runner = player.AddComponent<ClockCityRouteValidationRunner>();
            }
            runner.enabled = true;
            EditorUtility.SetDirty(runner);
            EditorSceneManager.MarkSceneDirty(runner.gameObject.scene);
            EditorSceneManager.SaveScene(runner.gameObject.scene);
            EditorApplication.isPlaying = true;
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
                GameObject player = GameObject.Find("PlayerProxy_2m");
                runner = player.AddComponent<ClockCityRouteValidationRunner>();
            }
            runner.enabled = true;
        }
    }
}
#endif
