#if UNITY_EDITOR
using Palimoria.ClockCity;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Palimoria.EditorTools
{
    [InitializeOnLoad]
    public static class ClockCityBlockoutSceneCreator
    {
        private const string ScenePath = "Assets/_Palimoria/Environment/ClockCity/Scenes/ClockCity_Blockout.unity";
        private const string RebuildPendingKey = "Palimoria.ClockCity.RebuildPending";

        static ClockCityBlockoutSceneCreator()
        {
            EditorApplication.playModeStateChanged -= OnPlayModeStateChanged;
            EditorApplication.playModeStateChanged += OnPlayModeStateChanged;
        }

        [MenuItem("Palimoria/Clock City/Create or Replace Blockout Scene")]
        public static void CreateScene()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode)
            {
                EditorPrefs.SetBool(RebuildPendingKey, true);
                EditorApplication.isPlaying = false;
                return;
            }

            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            GameObject root = new("ClockCity_Blockout_Root");
            ClockCityBlockoutBuilder builder = root.AddComponent<ClockCityBlockoutBuilder>();
            builder.BuildWorld();

            Camera reviewCamera = CreateReviewCamera();
            CreatePlayerProxy(reviewCamera);

            EditorSceneManager.SaveScene(scene, ScenePath);
            Selection.activeGameObject = root;
            Debug.Log($"Clock City blockout scene created: {ScenePath}");
        }

        private static void OnPlayModeStateChanged(PlayModeStateChange state)
        {
            if (state != PlayModeStateChange.EnteredEditMode || !EditorPrefs.GetBool(RebuildPendingKey, false))
            {
                return;
            }

            EditorPrefs.DeleteKey(RebuildPendingKey);
            EditorApplication.delayCall += CreateScene;
        }

        private static Camera CreateReviewCamera()
        {
            GameObject cameraObject = new("ClockCity_ReviewCamera");
            cameraObject.tag = "MainCamera";
            Camera camera = cameraObject.AddComponent<Camera>();
            camera.fieldOfView = 60f;
            camera.nearClipPlane = 0.1f;
            camera.farClipPlane = 600f;
            cameraObject.transform.position = new Vector3(0f, 3.2f, -187f);
            cameraObject.transform.rotation = Quaternion.Euler(12f, 0f, 0f);
            return camera;
        }

        private static void CreatePlayerProxy(Camera reviewCamera)
        {
            GameObject player = new("PlayerProxy_2m");
            player.transform.position = new Vector3(0f, 0f, -180f);
            CharacterController collider = player.AddComponent<CharacterController>();
            collider.height = 2f;
            collider.radius = 0.48f;
            collider.center = new Vector3(0f, 1f, 0f);

            GameObject visual = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            visual.name = "PlayerVisual";
            visual.transform.SetParent(player.transform, false);
            visual.transform.localPosition = new Vector3(0f, 1f, 0f);
            Object.DestroyImmediate(visual.GetComponent<Collider>());

            ClockCityReviewController controller = player.AddComponent<ClockCityReviewController>();
            controller.SetViewCamera(reviewCamera);
            ClockCityManualReviewTelemetry telemetry = player.AddComponent<ClockCityManualReviewTelemetry>();
            telemetry.SetViewCamera(reviewCamera);
            ClockCityRouteValidationRunner validationRunner = player.AddComponent<ClockCityRouteValidationRunner>();
            validationRunner.enabled = false;
        }
    }
}
#endif
