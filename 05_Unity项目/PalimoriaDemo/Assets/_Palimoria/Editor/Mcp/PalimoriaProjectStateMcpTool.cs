using System.IO;
using Unity.AI.MCP.Editor.Helpers;
using Unity.AI.MCP.Editor.ToolRegistry;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Palimoria.Editor.Mcp
{
    /// <summary>
    /// Provides a read-only snapshot of the Unity project for external development agents.
    /// Keep this tool side-effect free so it is safe to call during diagnosis.
    /// </summary>
    public static class PalimoriaProjectStateMcpTool
    {
        private const string ToolName = "palimoria_get_project_state";
        private const string ClockCityScenePath =
            "Assets/_Palimoria/Environment/ClockCity/Scenes/ClockCity_Blockout.unity";

        [McpTool(
            ToolName,
            "Returns a read-only snapshot of the Palimoria Unity project, editor, active scene, build target, and Clock City blockout scene.",
            "Get Palimoria project state",
            EnabledByDefault = true,
            Groups = new[] { "palimoria", "diagnostics" })]
        public static object HandleCommand(ProjectStateParameters parameters)
        {
            Scene activeScene = SceneManager.GetActiveScene();
            string projectRoot = Directory.GetParent(Application.dataPath)?.FullName ?? string.Empty;
            string clockCityAbsolutePath = Path.Combine(projectRoot, ClockCityScenePath);

            return Response.Success("Retrieved Palimoria project state.", new
            {
                project = new
                {
                    name = Application.productName,
                    root = projectRoot,
                    unityVersion = Application.unityVersion,
                    activeBuildTarget = EditorUserBuildSettings.activeBuildTarget.ToString()
                },
                editor = new
                {
                    isCompiling = EditorApplication.isCompiling,
                    isUpdating = EditorApplication.isUpdating,
                    isPlaying = EditorApplication.isPlaying,
                    isPaused = EditorApplication.isPaused
                },
                activeScene = new
                {
                    name = activeScene.IsValid() ? activeScene.name : string.Empty,
                    path = activeScene.IsValid() ? activeScene.path : string.Empty,
                    isLoaded = activeScene.IsValid() && activeScene.isLoaded,
                    isDirty = activeScene.IsValid() && activeScene.isDirty,
                    rootObjectCount = activeScene.IsValid() && activeScene.isLoaded
                        ? activeScene.rootCount
                        : 0
                },
                clockCity = new
                {
                    scenePath = ClockCityScenePath,
                    sceneExists = File.Exists(clockCityAbsolutePath),
                    isOpen = EditorSceneManager.GetSceneByPath(ClockCityScenePath).isLoaded
                }
            });
        }

        public sealed class ProjectStateParameters
        {
        }
    }
}
