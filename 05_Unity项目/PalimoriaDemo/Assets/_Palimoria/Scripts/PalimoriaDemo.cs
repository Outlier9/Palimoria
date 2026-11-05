using System.Collections.Generic;
using UnityEngine;

namespace Palimoria.Demo
{
    public static class DemoBootstrap
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        private static void CreateDemo()
        {
            if (Object.FindFirstObjectByType<DemoGame>() != null ||
                Object.FindFirstObjectByType<Palimoria.ClockCity.ClockCityBlockoutBuilder>() != null)
            {
                return;
            }

            var root = new GameObject("Palimoria Demo");
            root.AddComponent<DemoGame>();
        }
    }

    public sealed class DemoGame : MonoBehaviour
    {
        private const string TargetWord = "guardian";
        private readonly List<DemoEnemy> enemies = new();
        private GUIStyle titleStyle;
        private GUIStyle bodyStyle;
        private GUIStyle centerStyle;
        private GUIStyle damageStyle;
        private DemoPlayer player;
        private Camera gameCamera;
        private float briefingUntil;
        private float messageUntil;
        private string message = string.Empty;
        private bool battleWon;
        private bool showMeaning;

        public bool BattleWon => battleWon;
        public DemoPlayer Player => player;

        private void Awake()
        {
            Application.targetFrameRate = 60;
            BuildWorld();
            briefingUntil = Time.time + 6f;
            ShowMessage("Find the enemy whose name means 守卫者", 4f);
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.B))
            {
                briefingUntil = Time.time + 6f;
            }

            if (Input.GetKeyDown(KeyCode.H))
            {
                showMeaning = !showMeaning;
            }

            if (Input.GetKeyDown(KeyCode.R))
            {
                RestartBattle();
            }
        }

        public bool IsCorrectTarget(DemoEnemy enemy)
        {
            return enemy != null && enemy.Word == TargetWord;
        }

        public void RegisterEnemy(DemoEnemy enemy)
        {
            enemies.Add(enemy);
        }

        public void ReportHit(DemoEnemy enemy, int damage, bool correct)
        {
            message = correct ? $"{enemy.Word}: {damage} damage  x2 CORRECT!" : $"{enemy.Word}: {damage} damage";
            messageUntil = Time.time + 1.1f;
        }

        public void ReportPlayerHit(int damage)
        {
            message = $"You received {damage} damage";
            messageUntil = Time.time + 0.8f;
        }

        public void EnemyDefeated(DemoEnemy enemy)
        {
            enemies.Remove(enemy);
            if (!IsCorrectTarget(enemy))
            {
                ShowMessage("That was not the target. Keep searching.", 2.5f);
                return;
            }

            battleWon = true;
            foreach (DemoEnemy remaining in enemies)
            {
                if (remaining != null)
                {
                    remaining.Dissolve();
                }
            }

            enemies.Clear();
            Cursor.lockState = CursorLockMode.None;
            Cursor.visible = true;
            ShowMessage("Narrative anomaly resolved — guardian identified!", 10f);
        }

        public void ShowMessage(string text, float duration)
        {
            message = text;
            messageUntil = Time.time + duration;
        }

        private void BuildWorld()
        {
            Color sky = new Color(0.055f, 0.075f, 0.12f);
            RenderSettings.ambientLight = new Color(0.35f, 0.38f, 0.5f);

            CreateBlock("Ground", new Vector3(0f, -0.5f, 0f), new Vector3(28f, 1f, 28f), new Color(0.15f, 0.18f, 0.23f));
            CreateBlock("North Wall", new Vector3(0f, 1.5f, 14f), new Vector3(28f, 4f, 0.5f), new Color(0.22f, 0.2f, 0.28f));
            CreateBlock("West Wall", new Vector3(-14f, 1.5f, 0f), new Vector3(0.5f, 4f, 28f), new Color(0.22f, 0.2f, 0.28f));
            CreateBlock("East Wall", new Vector3(14f, 1.5f, 0f), new Vector3(0.5f, 4f, 28f), new Color(0.22f, 0.2f, 0.28f));

            for (int i = -2; i <= 2; i++)
            {
                CreateBlock($"Archive Pillar {i}", new Vector3(i * 4.5f, 1.25f, 8f), new Vector3(0.8f, 3.5f, 0.8f), new Color(0.3f, 0.28f, 0.38f));
            }

            var lightObject = new GameObject("Moon Light");
            var light = lightObject.AddComponent<Light>();
            light.type = LightType.Directional;
            light.color = new Color(0.72f, 0.8f, 1f);
            light.intensity = 1.25f;
            light.shadows = LightShadows.Soft;
            lightObject.transform.rotation = Quaternion.Euler(48f, -32f, 0f);

            var playerObject = new GameObject("Player");
            playerObject.transform.position = new Vector3(0f, 0f, -7f);
            var controller = playerObject.AddComponent<CharacterController>();
            controller.height = 2f;
            controller.radius = 0.48f;
            controller.center = new Vector3(0f, 1f, 0f);
            player = playerObject.AddComponent<DemoPlayer>();
            player.Game = this;
            CreateVisual(playerObject.transform, PrimitiveType.Capsule, "Player Visual", new Vector3(0f, 1f, 0f), new Vector3(1f, 1f, 1f), new Color(0.3f, 0.75f, 0.95f), false);
            CreateVisual(playerObject.transform, PrimitiveType.Cube, "Memory Blade", new Vector3(0.65f, 1f, 0.15f), new Vector3(0.12f, 0.12f, 1.4f), new Color(0.75f, 0.9f, 1f), false);

            gameCamera = Camera.main;
            if (gameCamera == null)
            {
                var cameraObject = new GameObject("Main Camera");
                cameraObject.tag = "MainCamera";
                gameCamera = cameraObject.AddComponent<Camera>();
            }

            gameCamera.backgroundColor = sky;
            gameCamera.clearFlags = CameraClearFlags.SolidColor;
            var orbit = gameCamera.gameObject.GetComponent<DemoCamera>();
            if (orbit == null)
            {
                orbit = gameCamera.gameObject.AddComponent<DemoCamera>();
            }
            orbit.Target = playerObject.transform;
            player.ViewCamera = gameCamera;

            SpawnEnemy("guardian", new Vector3(-4f, 0f, 4f), new Color(0.18f, 0.48f, 0.95f));
            SpawnEnemy("wanderer", new Vector3(4f, 0f, 4f), new Color(0.85f, 0.28f, 0.32f));
        }

        private void SpawnEnemy(string word, Vector3 position, Color color)
        {
            GameObject enemyObject = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            enemyObject.name = $"Enemy — {word}";
            enemyObject.transform.position = position + Vector3.up;
            enemyObject.GetComponent<Renderer>().material.color = color;
            var enemy = enemyObject.AddComponent<DemoEnemy>();
            enemy.Initialize(this, word, color);
            RegisterEnemy(enemy);

            CreateVisual(enemyObject.transform, PrimitiveType.Cube, "Name Plate", new Vector3(0f, 1.55f, 0f), new Vector3(1.45f, 0.12f, 0.12f), color * 1.25f, false);
        }

        private void RestartBattle()
        {
            for (int i = enemies.Count - 1; i >= 0; i--)
            {
                if (enemies[i] != null)
                {
                    Destroy(enemies[i].gameObject);
                }
            }

            enemies.Clear();
            battleWon = false;
            player.ResetPlayer(new Vector3(0f, 0f, -7f));
            SpawnEnemy("guardian", new Vector3(-4f, 0f, 4f), new Color(0.18f, 0.48f, 0.95f));
            SpawnEnemy("wanderer", new Vector3(4f, 0f, 4f), new Color(0.85f, 0.28f, 0.32f));
            briefingUntil = Time.time + 6f;
            ShowMessage("Battle restarted", 1.5f);
        }

        private static GameObject CreateBlock(string name, Vector3 position, Vector3 scale, Color color)
        {
            GameObject block = GameObject.CreatePrimitive(PrimitiveType.Cube);
            block.name = name;
            block.transform.position = position;
            block.transform.localScale = scale;
            block.GetComponent<Renderer>().material.color = color;
            return block;
        }

        private static GameObject CreateVisual(Transform parent, PrimitiveType type, string name, Vector3 localPosition, Vector3 localScale, Color color, bool keepCollider)
        {
            GameObject visual = GameObject.CreatePrimitive(type);
            visual.name = name;
            visual.transform.SetParent(parent, false);
            visual.transform.localPosition = localPosition;
            visual.transform.localScale = localScale;
            visual.GetComponent<Renderer>().material.color = color;
            if (!keepCollider)
            {
                Destroy(visual.GetComponent<Collider>());
            }
            return visual;
        }

        private void OnGUI()
        {
            EnsureStyles();
            DrawHud();
            DrawEnemyLabels();

            if (Time.time < briefingUntil && !battleWon)
            {
                DrawBriefing();
            }

            if (Time.time < messageUntil)
            {
                GUI.Label(new Rect(0f, Screen.height * 0.72f, Screen.width, 48f), message, centerStyle);
            }

            if (battleWon)
            {
                GUI.Box(new Rect(Screen.width * 0.5f - 250f, Screen.height * 0.5f - 100f, 500f, 200f), string.Empty);
                GUI.Label(new Rect(Screen.width * 0.5f - 230f, Screen.height * 0.5f - 72f, 460f, 50f), "ANOMALY RESOLVED", titleStyle);
                GUI.Label(new Rect(Screen.width * 0.5f - 220f, Screen.height * 0.5f - 12f, 440f, 100f), "guardian = 守卫者\nCorrect target defeated. Remaining anomalies dispersed.\n\nPress R to replay.", centerStyle);
            }
        }

        private void DrawHud()
        {
            GUI.Box(new Rect(18f, 18f, 365f, 132f), string.Empty);
            GUI.Label(new Rect(34f, 28f, 330f, 34f), "PALIMORIA — COMBAT PROTOTYPE", titleStyle);
            GUI.Label(new Rect(34f, 66f, 330f, 76f), $"Objective: defeat the enemy meaning 守卫者\nPlayer HP: {player.Health}/100\nWASD move · Mouse look · Click/Space attack", bodyStyle);

            GUI.Box(new Rect(Screen.width - 275f, 18f, 255f, 108f), string.Empty);
            GUI.Label(new Rect(Screen.width - 260f, 30f, 225f, 86f), "B  briefing\nH  reveal/hide meaning\nR  restart · Esc release mouse", bodyStyle);

            GUI.Label(new Rect(Screen.width * 0.5f - 15f, Screen.height * 0.5f - 20f, 30f, 40f), "+", titleStyle);
            if (showMeaning)
            {
                GUI.Box(new Rect(Screen.width * 0.5f - 150f, Screen.height - 90f, 300f, 52f), "guardian = 守卫者");
            }
        }

        private void DrawBriefing()
        {
            GUI.Box(new Rect(Screen.width * 0.5f - 310f, 58f, 620f, 205f), string.Empty);
            GUI.Label(new Rect(Screen.width * 0.5f - 285f, 75f, 570f, 38f), "ENEMY BRIEFING", titleStyle);
            GUI.Label(new Rect(Screen.width * 0.5f - 275f, 118f, 550f, 130f),
                "Location: Archive Training Courtyard\nTarget meaning: 守卫者\nEnemies detected:  guardian (blue)  ·  wanderer (red)\n\nMatch the English name to the target meaning.\nCorrect target receives 2× damage; other enemies receive normal damage.", centerStyle);
        }

        private void DrawEnemyLabels()
        {
            if (gameCamera == null)
            {
                return;
            }

            foreach (DemoEnemy enemy in enemies)
            {
                if (enemy == null || enemy.IsDead)
                {
                    continue;
                }

                Vector3 point = gameCamera.WorldToScreenPoint(enemy.transform.position + Vector3.up * 1.5f);
                if (point.z <= 0f)
                {
                    continue;
                }

                float x = point.x - 75f;
                float y = Screen.height - point.y;
                GUI.Box(new Rect(x, y, 150f, 42f), $"{enemy.Word}\nHP {enemy.Health}/100");
            }
        }

        private void EnsureStyles()
        {
            if (titleStyle != null)
            {
                return;
            }

            titleStyle = new GUIStyle(GUI.skin.label)
            {
                alignment = TextAnchor.MiddleCenter,
                fontSize = 18,
                fontStyle = FontStyle.Bold,
                normal = { textColor = new Color(0.72f, 0.9f, 1f) }
            };
            bodyStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 15,
                normal = { textColor = Color.white }
            };
            centerStyle = new GUIStyle(bodyStyle)
            {
                alignment = TextAnchor.MiddleCenter,
                wordWrap = true
            };
            damageStyle = new GUIStyle(titleStyle)
            {
                fontSize = 22
            };
        }
    }

    public sealed class DemoPlayer : MonoBehaviour
    {
        private CharacterController controller;
        private float verticalVelocity;
        private float attackCooldown;
        private Transform blade;
        private Quaternion bladeRestRotation;
        private float bladeAnimation;

        public DemoGame Game { get; set; }
        public Camera ViewCamera { get; set; }
        public int Health { get; private set; } = 100;

        private void Awake()
        {
            controller = GetComponent<CharacterController>();
        }

        private void Start()
        {
            blade = transform.Find("Memory Blade");
            if (blade != null)
            {
                bladeRestRotation = blade.localRotation;
            }
        }

        private void Update()
        {
            Move();
            AnimateBlade();
            attackCooldown -= Time.deltaTime;
            if (!Game.BattleWon && attackCooldown <= 0f && (Input.GetMouseButtonDown(0) || Input.GetKeyDown(KeyCode.Space)))
            {
                Attack();
            }
        }

        public void TakeDamage(int damage)
        {
            if (Game.BattleWon)
            {
                return;
            }

            Health = Mathf.Max(0, Health - damage);
            Game.ReportPlayerHit(damage);
            if (Health == 0)
            {
                ResetPlayer(new Vector3(0f, 0f, -7f));
                Game.ShowMessage("Memory fractured — returned to the courtyard", 2.5f);
            }
        }

        public void ResetPlayer(Vector3 position)
        {
            controller.enabled = false;
            transform.position = position;
            controller.enabled = true;
            Health = 100;
            verticalVelocity = 0f;
        }

        private void Move()
        {
            float horizontal = Input.GetAxisRaw("Horizontal");
            float vertical = Input.GetAxisRaw("Vertical");
            Vector3 input = Vector3.ClampMagnitude(new Vector3(horizontal, 0f, vertical), 1f);

            Vector3 forward = ViewCamera != null ? ViewCamera.transform.forward : Vector3.forward;
            Vector3 right = ViewCamera != null ? ViewCamera.transform.right : Vector3.right;
            forward.y = 0f;
            right.y = 0f;
            forward.Normalize();
            right.Normalize();
            Vector3 movement = forward * input.z + right * input.x;

            if (movement.sqrMagnitude > 0.01f)
            {
                transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(movement), 14f * Time.deltaTime);
            }

            if (controller.isGrounded && verticalVelocity < 0f)
            {
                verticalVelocity = -2f;
            }
            verticalVelocity += Physics.gravity.y * Time.deltaTime;
            movement = movement * 6f + Vector3.up * verticalVelocity;
            controller.Move(movement * Time.deltaTime);
        }

        private void Attack()
        {
            attackCooldown = 0.42f;
            bladeAnimation = 1f;
            DemoEnemy bestTarget = null;
            float bestDistance = float.MaxValue;
            Collider[] hits = Physics.OverlapSphere(transform.position + transform.forward * 1.2f + Vector3.up, 2.2f);
            foreach (Collider hit in hits)
            {
                DemoEnemy enemy = hit.GetComponentInParent<DemoEnemy>();
                if (enemy == null || enemy.IsDead)
                {
                    continue;
                }

                Vector3 direction = (enemy.transform.position - transform.position).normalized;
                if (Vector3.Dot(transform.forward, direction) < 0.15f)
                {
                    continue;
                }

                float distance = Vector3.Distance(transform.position, enemy.transform.position);
                if (distance < bestDistance)
                {
                    bestDistance = distance;
                    bestTarget = enemy;
                }
            }

            if (bestTarget == null)
            {
                Game.ShowMessage("Attack missed", 0.45f);
                return;
            }

            bool correct = Game.IsCorrectTarget(bestTarget);
            int damage = correct ? 34 : 17;
            bestTarget.TakeDamage(damage, correct);
            Game.ReportHit(bestTarget, damage, correct);
        }

        private void AnimateBlade()
        {
            if (blade == null)
            {
                return;
            }

            bladeAnimation = Mathf.MoveTowards(bladeAnimation, 0f, Time.deltaTime * 4.8f);
            float angle = Mathf.Sin((1f - bladeAnimation) * Mathf.PI) * 105f;
            blade.localRotation = bladeRestRotation * Quaternion.Euler(angle, 0f, 0f);
        }
    }

    public sealed class DemoCamera : MonoBehaviour
    {
        private float yaw;
        private float pitch = 18f;
        public Transform Target { get; set; }

        private void Start()
        {
            Cursor.lockState = CursorLockMode.Locked;
            Cursor.visible = false;
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.Escape))
            {
                Cursor.lockState = CursorLockMode.None;
                Cursor.visible = true;
            }
            else if (Input.GetMouseButtonDown(0) && Cursor.lockState != CursorLockMode.Locked)
            {
                Cursor.lockState = CursorLockMode.Locked;
                Cursor.visible = false;
            }

            if (Cursor.lockState == CursorLockMode.Locked)
            {
                yaw += Input.GetAxis("Mouse X") * 3f;
                pitch = Mathf.Clamp(pitch - Input.GetAxis("Mouse Y") * 2.2f, -10f, 55f);
            }
        }

        private void LateUpdate()
        {
            if (Target == null)
            {
                return;
            }

            Quaternion rotation = Quaternion.Euler(pitch, yaw, 0f);
            Vector3 focus = Target.position + Vector3.up * 1.2f;
            transform.position = focus - rotation * Vector3.forward * 7f;
            transform.rotation = rotation;
        }
    }

    public sealed class DemoEnemy : MonoBehaviour
    {
        private DemoGame game;
        private DemoPlayer player;
        private Renderer bodyRenderer;
        private Color baseColor;
        private float attackCooldown;
        private float flashUntil;
        private float dissolveTimer;
        private bool dissolving;

        public string Word { get; private set; }
        public int Health { get; private set; } = 100;
        public bool IsDead { get; private set; }

        public void Initialize(DemoGame owner, string word, Color color)
        {
            game = owner;
            player = owner.Player;
            Word = word;
            baseColor = color;
            bodyRenderer = GetComponent<Renderer>();
        }

        private void Update()
        {
            if (IsDead)
            {
                return;
            }

            if (dissolving)
            {
                dissolveTimer += Time.deltaTime * 2.5f;
                transform.localScale = Vector3.one * Mathf.Max(0f, 1f - dissolveTimer);
                transform.Rotate(Vector3.up, 240f * Time.deltaTime);
                if (dissolveTimer >= 1f)
                {
                    Destroy(gameObject);
                }
                return;
            }

            if (bodyRenderer != null)
            {
                bodyRenderer.material.color = Time.time < flashUntil ? Color.white : baseColor;
            }

            attackCooldown -= Time.deltaTime;
            if (player == null || game.BattleWon)
            {
                return;
            }

            Vector3 offset = player.transform.position - transform.position;
            offset.y = 0f;
            float distance = offset.magnitude;
            if (distance < 8f && distance > 1.55f)
            {
                transform.position += offset.normalized * (1.8f * Time.deltaTime);
                transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(offset), 7f * Time.deltaTime);
            }
            else if (distance <= 1.55f && attackCooldown <= 0f)
            {
                attackCooldown = 1.35f;
                player.TakeDamage(8);
            }
        }

        public void TakeDamage(int damage, bool correct)
        {
            if (IsDead || dissolving)
            {
                return;
            }

            Health = Mathf.Max(0, Health - damage);
            flashUntil = Time.time + (correct ? 0.22f : 0.1f);
            Vector3 away = (transform.position - player.transform.position).normalized;
            transform.position += new Vector3(away.x, 0f, away.z) * (correct ? 0.55f : 0.2f);
            if (Health == 0)
            {
                IsDead = true;
                game.EnemyDefeated(this);
                Destroy(gameObject, 0.05f);
            }
        }

        public void Dissolve()
        {
            dissolving = true;
            Collider enemyCollider = GetComponent<Collider>();
            if (enemyCollider != null)
            {
                enemyCollider.enabled = false;
            }
        }
    }
}
