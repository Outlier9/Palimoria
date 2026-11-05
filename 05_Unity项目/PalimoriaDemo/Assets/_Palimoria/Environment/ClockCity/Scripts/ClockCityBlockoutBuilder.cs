using System.Collections.Generic;
using UnityEngine;

namespace Palimoria.ClockCity
{
    [ExecuteAlways]
    [AddComponentMenu("Palimoria/Clock City Blockout Builder")]
    public sealed class ClockCityBlockoutBuilder : MonoBehaviour
    {
        public static readonly Vector3[] MainPathControlPoints =
        {
            new(0f, 0f, -180f),
            new(0f, 0f, -155f),
            new(-16f, 4f, -125f),
            new(-22f, 6f, -96f),
            new(4f, 8f, -72f),
            new(18f, 12f, -28f),
            new(8f, 16f, 8f),
            new(-12f, 20f, 38f),
            new(4f, 26f, 70f),
            new(22f, 32f, 108f),
            new(0f, 36f, 146f),
            new(0f, 36f, 170f)
        };

        // Traversal adds a stair-foot alignment point without changing the approved P00-P11 design coordinates.
        public static readonly Vector3[] TraversalPathPoints =
        {
            MainPathControlPoints[0], MainPathControlPoints[1], MainPathControlPoints[2],
            MainPathControlPoints[3], MainPathControlPoints[4], MainPathControlPoints[5],
            new(8f, 12f, -8f),
            MainPathControlPoints[6], MainPathControlPoints[7], MainPathControlPoints[8],
            MainPathControlPoints[9],
            new(12f, 36f, 121f),
            MainPathControlPoints[10], MainPathControlPoints[11]
        };

        public static readonly string[] TraversalPathLabels =
        {
            "P00", "P01", "P02", "P03", "P04", "P05", "P05A_StairFoot",
            "P06", "P07", "P08", "P09", "P09A_ForecourtRampTop", "P10", "P11"
        };

        public enum LightingProfile
        {
            Day,
            StormDusk
        }

        [SerializeField] private bool buildOnEnable;
        [SerializeField] private LightingProfile lightingProfile = LightingProfile.Day;

        private readonly Dictionary<string, Material> materials = new();
        private Transform generatedRoot;

        private static readonly Color Limestone = Hex("C9C0AA");
        private static readonly Color ShadowStone = Hex("596572");
        private static readonly Color WetStone = Hex("48545A");
        private static readonly Color Brass = Hex("9B7A3F");
        private static readonly Color Oxblood = Hex("713A3D");
        private static readonly Color Moss = Hex("52655F");
        private static readonly Color Water = Hex("8FAEAE");
        private static readonly Color ClockDial = Hex("E1D9C9");
        private static readonly Color SlateBlue = Hex("60727C");
        private static readonly Color Copper = Hex("B2744C");
        private static readonly Color WarmLight = Hex("F2B96B");
        private static readonly Color RainBlue = Hex("789599");

        private void OnEnable()
        {
            if (buildOnEnable && transform.Find("GENERATED_CLOCK_CITY") == null)
            {
                BuildWorld();
            }
        }

        [ContextMenu("Build Clock City Blockout")]
        public void BuildWorld()
        {
            ClearWorld();
            generatedRoot = new GameObject("GENERATED_CLOCK_CITY").transform;
            generatedRoot.SetParent(transform, false);

            BuildGlobal();
            BuildZ01();
            BuildZ02();
            BuildZ03();
            BuildZ04();
            BuildZ05();
            BuildReviewViewpoints();
            ApplyLighting(lightingProfile);
        }

        [ContextMenu("Clear Clock City Blockout")]
        public void ClearWorld()
        {
            Transform existing = transform.Find("GENERATED_CLOCK_CITY");
            if (existing == null)
            {
                return;
            }

            if (Application.isPlaying)
            {
                Destroy(existing.gameObject);
            }
            else
            {
                DestroyImmediate(existing.gameObject);
            }

            generatedRoot = null;
        }

        [ContextMenu("Use Day Lighting")]
        public void UseDayLighting()
        {
            lightingProfile = LightingProfile.Day;
            ApplyLighting(lightingProfile);
        }

        [ContextMenu("Use Storm Dusk Lighting")]
        public void UseStormDuskLighting()
        {
            lightingProfile = LightingProfile.StormDusk;
            ApplyLighting(lightingProfile);
        }

        private void BuildGlobal()
        {
            Transform global = Group("ClockCity_Global", generatedRoot);
            Transform distant = Group("DistantEnvironment", global);

            for (int i = 0; i < 18; i++)
            {
                float side = i % 2 == 0 ? -1f : 1f;
                float z = -120f + i * 20f;
                float x = side * (75f + (i % 3) * 16f);
                float height = 24f + (i % 5) * 9f;
                Block($"DistantTower_{i:00}", distant, new Vector3(x, height * 0.5f, z), new Vector3(12f, height, 12f), ShadowStone, false);
            }

            Block("DeepValleyFloor", distant, new Vector3(0f, -18f, 25f), new Vector3(260f, 6f, 420f), Moss, false);

            for (int i = 0; i < 8; i++)
            {
                float z = -95f + i * 42f;
                Block($"BackdropSpire_{i:00}", distant, new Vector3(-110f + (i % 2) * 220f, 24f + (i % 3) * 8f, z), new Vector3(9f, 48f + (i % 3) * 16f, 9f), SlateBlue, false);
            }
        }

        private void BuildZ01()
        {
            Transform zone = Zone("Z01_EastGate");
            BuildRoad("ExteriorApproach", zone, MainPathControlPoints[0], MainPathControlPoints[1], 8f, WetStone);
            Block("Courtyard", zone, new Vector3(0f, -0.3f, -155f), new Vector3(44f, 0.6f, 34f), Limestone);
            Block("WestGatehouse", zone, new Vector3(-14f, 8f, -173f), new Vector3(12f, 16f, 10f), ShadowStone);
            Block("EastGatehouse", zone, new Vector3(14f, 8f, -173f), new Vector3(12f, 16f, 10f), ShadowStone);
            BuildArch("EastGateArch", zone, new Vector3(0f, 0f, -173f), 8f, 10f, 6f, ShadowStone);
            BuildRoadWithParapets("Z01_to_Z02", zone, MainPathControlPoints[1], MainPathControlPoints[2], 5f, Limestone);
            Block("ClosedWallWalkGate", zone, new Vector3(-23f, 2.5f, -154f), new Vector3(1f, 5f, 5f), Oxblood);
            Flag("EastGateBanner", zone, new Vector3(10f, 10f, -168f), new Vector3(2.5f, 5f, 0.15f));

            Building("GateCourt_WestWing", zone, new Vector3(-28f, 0f, -151f), new Vector3(12f, 12f, 26f));
            Building("GateCourt_EastWing", zone, new Vector3(28f, 0f, -151f), new Vector3(12f, 15f, 26f));
            Block("GateClockRelief", zone, new Vector3(0f, 13f, -169.8f), new Vector3(5f, 5f, 0.35f), Brass, false);
            WarmWindow("GateLantern_W", zone, new Vector3(-5f, 3.2f, -169.8f), new Vector3(1.1f, 1.8f, 0.25f));
            WarmWindow("GateLantern_E", zone, new Vector3(5f, 3.2f, -169.8f), new Vector3(1.1f, 1.8f, 0.25f));
            BuildArcade("WestCourtArcade", zone, new Vector3(-18f, 0f, -152f), 3, Vector3.forward, 4.2f, 5.5f, 3.5f);
            BuildArcade("EastCourtArcade", zone, new Vector3(18f, 0f, -152f), 3, Vector3.forward, 4.2f, 5.5f, 3.5f);
            Block("GateCourtClockBand", zone, new Vector3(0f, 8.5f, -145f), new Vector3(8f, 0.7f, 1.2f), Brass, false);

            Block("CourtyardBoundary_W", zone, new Vector3(-21.4f, 0.6f, -154f), new Vector3(1.2f, 1.2f, 30f), ShadowStone);
            Block("CourtyardBoundary_E", zone, new Vector3(21.4f, 0.6f, -154f), new Vector3(1.2f, 1.2f, 30f), ShadowStone);
        }

        private void BuildZ02()
        {
            Transform zone = Zone("Z02_RepairQuarter");
            Vector3[] road =
            {
                new(-16f, 4f, -125f),
                new(-22f, 6f, -96f),
                new(4f, 8f, -72f)
            };
            BuildUrbanStreet(zone, "MainStreet", road, 6f, Limestone);

            Building("Workshop_A", zone, new Vector3(-39f, 4f, -108f), new Vector3(12f, 8f, 16f));
            Building("Workshop_B", zone, new Vector3(2f, 6f, -111f), new Vector3(11f, 11f, 12f));
            Building("House_C", zone, new Vector3(-35f, 8f, -76f), new Vector3(12f, 16f, 12f));
            Building("House_D", zone, new Vector3(20f, 6f, -91f), new Vector3(12f, 12f, 16f));
            Building("House_E", zone, new Vector3(18f, 4f, -60f), new Vector3(8f, 8f, 12f));

            // Keep the repair quarter readable as a lived-in street rather than an exposed bridge.
            Building("Workshop_Front_W", zone, new Vector3(-29f, 4f, -119f), new Vector3(10f, 10f, 13f));
            Building("Workshop_Front_E", zone, new Vector3(-5f, 4f, -119f), new Vector3(10f, 12f, 13f));
            Building("Workshop_Mid_W", zone, new Vector3(-34f, 6f, -91f), new Vector3(11f, 13f, 15f));
            Building("Workshop_Mid_E", zone, new Vector3(4f, 6f, -91f), new Vector3(10f, 11f, 14f));
            Building("Workshop_Upper_W", zone, new Vector3(-17f, 8f, -69f), new Vector3(11f, 12f, 12f));
            Building("Workshop_Upper_E", zone, new Vector3(24f, 8f, -69f), new Vector3(10f, 14f, 12f));

            Vector3[] sideLoop =
            {
                new(-22f, 6f, -96f),
                new(-48f, 6f, -90f),
                new(-44f, 6f, -65f),
                new(-15f, 7f, -68f),
                new(4f, 8f, -72f)
            };
            BuildPathWithParapets(zone, "RepairLoop", sideLoop, 2.5f, WetStone);
            BuildArch("ExitArch", zone, new Vector3(6f, 8f, -68f), 10f, 5f, 2f, ShadowStone);
            Block("PublicTimeStand", zone, new Vector3(-18f, 7f, -84f), new Vector3(2f, 2f, 2f), Brass);
            Vector3[] waterCourtEntry =
            {
                MainPathControlPoints[4],
                new(12.8f, 12f, -51f),
                MainPathControlPoints[5]
            };
            // The angled parapets pinched the P04 turn and visibly crossed the player's route.
            // Keep this short urban transition broad and unobstructed; the adjacent shells provide its enclosure.
            BuildPath(zone, "Z02_to_Z03", waterCourtEntry, 8f, Limestone);

            WarmWindow("Workshop_A_Light", zone, new Vector3(-32.9f, 7f, -108f), new Vector3(0.25f, 2.2f, 2.6f));
            WarmWindow("House_D_Light", zone, new Vector3(13.9f, 8f, -91f), new Vector3(0.25f, 2.4f, 2.2f));
            Block("RepairPipe_A", zone, new Vector3(-28f, 9f, -91f), new Vector3(0.8f, 10f, 0.8f), Copper, false);
            Block("RepairPipe_B", zone, new Vector3(13f, 11f, -76f), new Vector3(0.8f, 14f, 0.8f), Copper, false);
            BuildArcade("WorkshopArcade_W", zone, new Vector3(-31f, 6f, -99f), 4, Vector3.forward, 3.6f, 4.5f, 3f);
            BuildArcade("WorkshopArcade_E", zone, new Vector3(11f, 7f, -89f), 3, Vector3.forward, 3.6f, 4.5f, 3f);
            BuildArcade("StreetfrontArcade_W", zone, new Vector3(-26f, 4f, -116f), 3, Vector3.forward, 4f, 4.8f, 2.6f);
            BuildArcade("StreetfrontArcade_E", zone, new Vector3(-8f, 4f, -114f), 3, Vector3.forward, 4f, 4.8f, 2.6f);
            Block("WorkshopCanopy_A", zone, new Vector3(-17f, 10f, -100f), new Vector3(22f, 0.5f, 5f), SlateBlue, false, Quaternion.Euler(0f, 0f, -8f));
            Block("WorkshopCanopy_B", zone, new Vector3(9f, 11f, -78f), new Vector3(16f, 0.5f, 4f), SlateBlue, false, Quaternion.Euler(0f, 0f, 7f));
            Block("StreetCanopy_W", zone, new Vector3(-24f, 8.5f, -110f), new Vector3(9f, 0.45f, 4f), Oxblood, false, Quaternion.Euler(0f, 0f, -7f));
            Block("StreetCanopy_E", zone, new Vector3(-9f, 9f, -103f), new Vector3(8f, 0.45f, 4f), Oxblood, false, Quaternion.Euler(0f, 0f, 7f));
            WarmWindow("StreetShopLight_W", zone, new Vector3(-23.8f, 7f, -108f), new Vector3(0.25f, 2.8f, 3.2f));
            WarmWindow("StreetShopLight_E", zone, new Vector3(-8.8f, 7.5f, -101f), new Vector3(0.25f, 3f, 3f));
            Block("RepairBench_W", zone, new Vector3(-22f, 5f, -105f), new Vector3(3f, 1.2f, 1.2f), Copper, false);
            Block("PartsCrate_E", zone, new Vector3(-8f, 5.2f, -98f), new Vector3(1.8f, 1.8f, 1.8f), WetStone, false);
            for (int i = 0; i < 5; i++)
            {
                Block($"StreetClockPlate_{i:00}", zone, new Vector3(-34f + i * 12f, 11f + (i % 2) * 2f, -92f + i * 4f), new Vector3(2.2f, 2.2f, 0.25f), i % 2 == 0 ? Brass : Oxblood, false);
            }
        }

        private void BuildZ03()
        {
            Transform zone = Zone("Z03_WaterCourt");
            Block("CourtFloor", zone, new Vector3(18f, 11.7f, -28f), new Vector3(48f, 0.6f, 42f), Limestone);
            Block("ShallowWater", zone, new Vector3(23f, 12.04f, -25f), new Vector3(22f, 0.08f, 15f), RainBlue, false);
            Block("DrainTower", zone, new Vector3(-1f, 21f, -35f), new Vector3(8f, 18f, 8f), ShadowStone);
            BuildArch("SouthEntry", zone, new Vector3(13.5f, 12f, -49f), 6f, 5f, 2f, ShadowStone);
            BuildRoad("Z03_StairProxy", zone, new Vector3(8f, 12f, -8f), new Vector3(8f, 16f, 8f), 8f, Limestone);
            BuildArch("ClosedFutureDistrict", zone, new Vector3(43f, 12f, -28f), 4f, 5f, 2f, ShadowStone);
            Block("FutureDistrictClosure", zone, new Vector3(43f, 14.5f, -27.2f), new Vector3(4f, 5f, 0.5f), Oxblood);

            Block("CourtBoundary_W", zone, new Vector3(-5.4f, 12.6f, -28f), new Vector3(1.2f, 1.2f, 42f), ShadowStone);
            Block("CourtBoundary_E", zone, new Vector3(41.4f, 12.6f, -28f), new Vector3(1.2f, 1.2f, 42f), ShadowStone);
            Block("CourtBoundary_S_W", zone, new Vector3(1f, 12.6f, -48.4f), new Vector3(14f, 1.2f, 1.2f), ShadowStone);
            Block("CourtBoundary_S_E", zone, new Vector3(31f, 12.6f, -48.4f), new Vector3(18f, 1.2f, 1.2f), ShadowStone);
            Block("CourtBoundary_N_W", zone, new Vector3(0f, 12.6f, -7.6f), new Vector3(12f, 1.2f, 1.2f), ShadowStone);
            Block("CourtBoundary_N_E", zone, new Vector3(29f, 12.6f, -7.6f), new Vector3(24f, 1.2f, 1.2f), ShadowStone);

            Building("WaterCourt_Wing_W", zone, new Vector3(-11f, 12f, -27f), new Vector3(10f, 14f, 32f));
            Building("WaterCourt_Wing_E", zone, new Vector3(49f, 12f, -20f), new Vector3(12f, 18f, 28f));
            for (int i = 0; i < 5; i++)
            {
                Vector3 stepStart = new(5.5f + i * 0.5f, 12f + i * 0.8f, -8f + i * 3.2f);
                Block($"AscentStep_{i:00}", zone, stepStart, new Vector3(9f, 0.8f, 3.5f), i % 2 == 0 ? Limestone : WetStone, false);
            }
            WarmWindow("DrainTowerLight", zone, new Vector3(3.1f, 20f, -35f), new Vector3(0.2f, 3f, 1.8f));
        }

        private void BuildZ04()
        {
            Transform zone = Zone("Z04_CrossedBridges");
            BuildRoadWithParapets("BridgeApproach", zone, MainPathControlPoints[6], MainPathControlPoints[7], 6f, ShadowStone);
            Vector3[] mainBridgeA =
            {
                MainPathControlPoints[7],
                new(1f, 26f, 62.5f),
                MainPathControlPoints[8]
            };
            BuildPathWithParapets(zone, "MainBridge_A", mainBridgeA, 7.2f, Limestone);
            Block("MidPlatform", zone, new Vector3(4f, 25.7f, 70f), new Vector3(12f, 0.6f, 12f), Limestone);
            Vector3[] mainBridgeB =
            {
                MainPathControlPoints[8],
                new(18.5f, 32f, 99.5f),
                MainPathControlPoints[9]
            };
            BuildPathWithParapets(zone, "MainBridge_B", mainBridgeB, 7.2f, Limestone);
            Block("ReviewPlatform", zone, new Vector3(22f, 31.7f, 108f), new Vector3(16f, 0.6f, 14f), Limestone);
            AddPlatformBoundary(zone, "MidPlatform", new Vector3(4f, 26f, 70f), new Vector2(12f, 12f));
            AddPlatformBoundary(zone, "ReviewPlatform", new Vector3(22f, 32f, 108f), new Vector2(16f, 14f));

            Transform paradox = Group("ParadoxStructure", zone);
            Block("ParadoxTower", paradox, new Vector3(8f, 42f, 88f), new Vector3(12f, 28f, 12f), ShadowStone, false);
            BuildRoad("DistantBridge_A_Y44", paradox, new Vector3(-25f, 44f, 84f), new Vector3(4f, 44f, 88f), 5.2f, Brass, false);
            BuildRoad("DistantBridge_B_Y52", paradox, new Vector3(12f, 52f, 90f), new Vector3(46f, 52f, 99f), 5.2f, Brass, false);
            BuildRoad("ClosedCrossBridge", zone, new Vector3(4f, 27f, 70f), new Vector3(38f, 27f, 68f), 5.2f, ShadowStone, false);
            Block("CrossBridgeClosure", zone, new Vector3(34f, 29.5f, 68f), new Vector3(0.7f, 5f, 5.2f), Oxblood);

            for (int i = 0; i < 4; i++)
            {
                float z = 62f + i * 16f;
                Block($"BridgeSupport_W_{i:00}", zone, new Vector3(-17f, 10f + i * 3f, z), new Vector3(4f, 28f, 4f), SlateBlue, false);
                Block($"BridgeSupport_E_{i:00}", zone, new Vector3(34f, 12f + i * 3f, z), new Vector3(4f, 32f, 4f), SlateBlue, false);
            }
            WarmWindow("BridgeBeacon", zone, new Vector3(22f, 34f, 105f), new Vector3(1.5f, 3f, 1.5f));
        }

        private void BuildZ05()
        {
            Transform zone = Zone("Z05_ClockForecourt");
            Vector3 forecourtRampTop = new(12f, 36f, 121f);
            BuildRoadWithParapets("Z04_to_Z05_01", zone, MainPathControlPoints[9], forecourtRampTop, 6f, Limestone);
            BuildRoad("Z04_to_Z05_02", zone, forecourtRampTop, MainPathControlPoints[10], 6f, Limestone);
            Block("Forecourt", zone, new Vector3(0f, 35.7f, 146f), new Vector3(60f, 0.6f, 46f), Limestone);
            BuildArch("ForecourtGate", zone, new Vector3(0f, 36f, 123f), 8f, 10f, 5f, ShadowStone);
            Block("ReviewTerrace", zone, new Vector3(-20f, 35.7f, 133f), new Vector3(14f, 0.6f, 10f), WetStone);
            BuildRoad("TowerThreshold", zone, MainPathControlPoints[10], MainPathControlPoints[11], 8f, Limestone);
            Block("ForecourtBoundary_W", zone, new Vector3(-29.4f, 36.6f, 146f), new Vector3(1.2f, 1.2f, 46f), ShadowStone);
            Block("ForecourtBoundary_E", zone, new Vector3(29.4f, 36.6f, 146f), new Vector3(1.2f, 1.2f, 46f), ShadowStone);
            Block("ForecourtBoundary_S_W", zone, new Vector3(-19f, 36.6f, 123.6f), new Vector3(22f, 1.2f, 1.2f), ShadowStone);
            // Preserve the reviewed x=25 placement so the P09 ramp enters through a full-width opening.
            Block("ForecourtBoundary_S_E", zone, new Vector3(25f, 36.6f, 123.6f), new Vector3(22f, 1.2f, 1.2f), ShadowStone);
            Building("ForecourtHall_W", zone, new Vector3(-40f, 36f, 147f), new Vector3(18f, 20f, 44f));
            Building("ForecourtHall_E", zone, new Vector3(40f, 36f, 147f), new Vector3(18f, 24f, 44f));
            for (int i = -2; i <= 2; i++)
            {
                if (i == 0)
                {
                    continue;
                }
                WarmWindow($"ForecourtLamp_{i + 2:00}", zone, new Vector3(i * 10f, 39f, 132f), new Vector3(1.1f, 2.2f, 1.1f));
            }
            BuildClockTower(zone);
        }

        private void BuildClockTower(Transform zone)
        {
            Transform tower = Group("ClockTowerProxy", zone);
            Block("Base", tower, new Vector3(0f, 46f, 194f), new Vector3(44f, 20f, 36f), ShadowStone);
            BuildArch("ClosedTowerDoor", tower, new Vector3(0f, 36f, 175.8f), 6f, 9f, 2f, WetStone);
            Block("Shaft", tower, new Vector3(0f, 65f, 194f), new Vector3(32f, 18f, 28f), ShadowStone);
            Block("ClockFrame", tower, new Vector3(0f, 86f, 194f), new Vector3(38f, 38f, 12f), ShadowStone, false);

            GameObject dial = Cylinder("ClockDial", tower, new Vector3(0f, 86f, 187.8f), new Vector3(32f, 2.5f, 32f), ClockDial, false);
            dial.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
            Block("HourHand", tower, new Vector3(-3.8f, 88f, 186.2f), new Vector3(9f, 0.5f, 0.5f), ShadowStone, false, Quaternion.Euler(0f, 0f, -28f));
            Block("MinuteHand", tower, new Vector3(0f, 92f, 186.1f), new Vector3(0.5f, 12f, 0.5f), ShadowStone, false);

            for (int i = 0; i < 12; i++)
            {
                float angle = i * Mathf.PI * 2f / 12f;
                Vector3 marker = new(Mathf.Sin(angle) * 13f, 86f + Mathf.Cos(angle) * 13f, 186f);
                Block($"DialMarker_{i:00}", tower, marker, new Vector3(i % 3 == 0 ? 1.2f : 0.7f, i % 3 == 0 ? 3f : 1.8f, 0.35f), Brass, false, Quaternion.Euler(0f, 0f, -i * 30f));
            }

            Block("CrownCore", tower, new Vector3(0f, 113f, 194f), new Vector3(12f, 20f, 12f), ShadowStone, false);
            Block("CrownWest", tower, new Vector3(-12f, 108f, 194f), new Vector3(7f, 12f, 7f), ShadowStone, false);
            Block("CrownEast", tower, new Vector3(12f, 110f, 194f), new Vector3(7f, 16f, 7f), ShadowStone, false);
        }

        private void BuildReviewViewpoints()
        {
            Transform views = Group("ReviewViewpoints", generatedRoot);
            ViewpointLookAt("VP_CC_V01_EastGateReveal", views, new Vector3(0f, 3f, -184f), new Vector3(0f, 8f, -140f));
            ViewpointLookAt("VP_CC_V02_StreetOcclusion", views, new Vector3(-18f, 6.5f, -121f), new Vector3(-16f, 9f, -84f));
            ViewpointLookAt("VP_CC_V03_ClockReacquired", views, new Vector3(-15f, 8f, -78f), new Vector3(0f, 73f, 188f));
            ViewpointLookAt("VP_CC_V04_WaterCourt", views, new Vector3(28f, 15f, -44f), new Vector3(8f, 17f, 4f));
            ViewpointLookAt("VP_CC_V05_ParadoxBridge", views, new Vector3(28f, 30f, 55f), new Vector3(22f, 33f, 108f));
            ViewpointLookAt("VP_CC_V06_ClockForecourt", views, new Vector3(0f, 40f, 121f), new Vector3(0f, 57f, 188f));
        }

        private void ApplyLighting(LightingProfile profile)
        {
            Transform root = transform.Find("GENERATED_CLOCK_CITY");
            if (root == null)
            {
                return;
            }

            Transform lighting = root.Find("ClockCity_Global/Lighting");
            if (lighting == null)
            {
                lighting = Group("Lighting", root.Find("ClockCity_Global"));
            }

            Light sun = lighting.GetComponentInChildren<Light>();
            if (sun == null)
            {
                GameObject lightObject = new("ClockCity_KeyLight");
                lightObject.transform.SetParent(lighting, false);
                sun = lightObject.AddComponent<Light>();
                sun.type = LightType.Directional;
                sun.shadows = LightShadows.Soft;
            }

            sun.transform.rotation = Quaternion.Euler(42f, -38f, 0f);
            bool day = profile == LightingProfile.Day;
            sun.color = day ? Hex("FFF0D2") : Hex("AABDD2");
            sun.intensity = day ? 1.15f : 0.48f;
            RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Flat;
            RenderSettings.ambientLight = day ? Hex("93A2AA") : Hex("445363");
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.Linear;
            RenderSettings.fogColor = day ? Hex("B6C1C4") : Hex("52655F");
            RenderSettings.fogStartDistance = day ? 80f : 48f;
            RenderSettings.fogEndDistance = day ? 310f : 220f;
            Camera reviewCamera = Object.FindFirstObjectByType<Camera>();
            if (reviewCamera != null)
            {
                reviewCamera.clearFlags = CameraClearFlags.SolidColor;
                reviewCamera.backgroundColor = day ? Hex("8298A6") : Hex("283846");
            }
        }

        private Transform Zone(string name)
        {
            Transform zone = Group(name, generatedRoot);
            Group("GEO_Blockout", zone);
            Group("COL", zone);
            Group("DEBUG", zone);
            Group("SOCKETS", zone);
            return zone.Find("GEO_Blockout");
        }

        private static Transform Group(string name, Transform parent)
        {
            GameObject group = new(name);
            group.transform.SetParent(parent, false);
            return group.transform;
        }

        private void Building(string name, Transform parent, Vector3 groundPosition, Vector3 size)
        {
            Vector3 center = groundPosition + Vector3.up * (size.y * 0.5f);
            Block(name, parent, center, size, ShadowStone);
            Block($"{name}_Base", parent, groundPosition + Vector3.up * 0.8f, new Vector3(size.x + 0.8f, 1.6f, size.z + 0.8f), WetStone);
            Block($"{name}_Cornice", parent, groundPosition + Vector3.up * (size.y - 0.5f), new Vector3(size.x + 1.2f, 1f, size.z + 1.2f), Limestone, false);
            Block($"{name}_Roof", parent, groundPosition + Vector3.up * (size.y + 0.45f), new Vector3(size.x + 0.5f, 0.9f, size.z + 0.5f), SlateBlue, false);
        }

        private void BuildPath(Transform parent, string prefix, IReadOnlyList<Vector3> points, float width, Color color)
        {
            for (int i = 0; i < points.Count - 1; i++)
            {
                BuildRoad($"{prefix}_{i + 1:00}", parent, points[i], points[i + 1], width, color);
            }
        }

        private void BuildPathWithParapets(Transform parent, string prefix, IReadOnlyList<Vector3> points, float width, Color color)
        {
            for (int i = 0; i < points.Count - 1; i++)
            {
                BuildRoadWithParapets($"{prefix}_{i + 1:00}", parent, points[i], points[i + 1], width, color);
            }
        }

        private void BuildUrbanStreet(Transform parent, string prefix, IReadOnlyList<Vector3> points, float width, Color color)
        {
            for (int i = 0; i < points.Count - 1; i++)
            {
                Vector3 start = points[i];
                Vector3 end = points[i + 1];
                BuildRoad($"{prefix}_{i + 1:00}", parent, start, end, width, color);

                Vector3 delta = end - start;
                Vector3 midpoint = (start + end) * 0.5f;
                float horizontalLength = new Vector2(delta.x, delta.z).magnitude;
                float pitch = -Mathf.Atan2(delta.y, horizontalLength) * Mathf.Rad2Deg;
                float yaw = Mathf.Atan2(delta.x, delta.z) * Mathf.Rad2Deg;
                Vector3 side = new Vector3(delta.z, 0f, -delta.x).normalized;
                Quaternion rotation = Quaternion.Euler(pitch, yaw, 0f);
                float sideOffset = width * 0.5f - 0.2f;

                // A low curb keeps the collision edge legible without turning the street into a bridge.
                Block($"{prefix}_{i + 1:00}_Curb_L", parent, midpoint + side * sideOffset + Vector3.up * 0.05f,
                    new Vector3(0.4f, 0.5f, delta.magnitude), WetStone, true, rotation);
                Block($"{prefix}_{i + 1:00}_Curb_R", parent, midpoint - side * sideOffset + Vector3.up * 0.05f,
                    new Vector3(0.4f, 0.5f, delta.magnitude), WetStone, true, rotation);
            }
        }

        private void BuildRoad(string name, Transform parent, Vector3 start, Vector3 end, float width, Color color, bool collider = true)
        {
            Vector3 delta = end - start;
            Vector3 midpoint = (start + end) * 0.5f;
            float horizontalLength = new Vector2(delta.x, delta.z).magnitude;
            float pitch = -Mathf.Atan2(delta.y, horizontalLength) * Mathf.Rad2Deg;
            float yaw = Mathf.Atan2(delta.x, delta.z) * Mathf.Rad2Deg;
            float length = delta.magnitude;
            Block(name, parent, midpoint - Vector3.up * 0.3f, new Vector3(width, 0.6f, length), color, collider, Quaternion.Euler(pitch, yaw, 0f));
        }

        private void BuildRoadWithParapets(string name, Transform parent, Vector3 start, Vector3 end, float width, Color color)
        {
            BuildRoad(name, parent, start, end, width, color);

            Vector3 delta = end - start;
            float fullLength = delta.magnitude;
            float endInset = Mathf.Min(1.5f, fullLength * 0.15f);
            Vector3 direction3D = delta.normalized;
            Vector3 parapetStart = start + direction3D * endInset;
            Vector3 parapetEnd = end - direction3D * endInset;
            Vector3 midpoint = (parapetStart + parapetEnd) * 0.5f;
            float horizontalLength = new Vector2(delta.x, delta.z).magnitude;
            float pitch = -Mathf.Atan2(delta.y, horizontalLength) * Mathf.Rad2Deg;
            float yaw = Mathf.Atan2(delta.x, delta.z) * Mathf.Rad2Deg;
            float length = Vector3.Distance(parapetStart, parapetEnd);
            Vector3 side = new Vector3(delta.z, 0f, -delta.x).normalized;
            Quaternion rotation = Quaternion.Euler(pitch, yaw, 0f);
            float sideOffset = width * 0.5f - 0.25f;
            Vector3 parapetCenter = midpoint + Vector3.up * 0.3f;

            Block($"{name}_Parapet_L", parent, parapetCenter + side * sideOffset, new Vector3(0.5f, 1.2f, length), ShadowStone, true, rotation);
            Block($"{name}_Parapet_R", parent, parapetCenter - side * sideOffset, new Vector3(0.5f, 1.2f, length), ShadowStone, true, rotation);
        }

        private void AddPlatformBoundary(Transform parent, string prefix, Vector3 center, Vector2 size)
        {
            float halfX = size.x * 0.5f;
            float halfZ = size.y * 0.5f;
            Block($"{prefix}_Boundary_W", parent, center + new Vector3(-halfX + 0.3f, 0.6f, 0f), new Vector3(0.6f, 1.2f, size.y), ShadowStone);
            Block($"{prefix}_Boundary_E", parent, center + new Vector3(halfX - 0.3f, 0.6f, 0f), new Vector3(0.6f, 1.2f, size.y), ShadowStone);
        }

        private void BuildArch(string name, Transform parent, Vector3 groundCenter, float openingWidth, float openingHeight, float depth, Color color)
        {
            Transform arch = Group(name, parent);
            float pierWidth = Mathf.Max(2f, openingWidth * 0.35f);
            Block("Pier_L", arch, groundCenter + new Vector3(-(openingWidth + pierWidth) * 0.5f, openingHeight * 0.5f, 0f), new Vector3(pierWidth, openingHeight, depth), color);
            Block("Pier_R", arch, groundCenter + new Vector3((openingWidth + pierWidth) * 0.5f, openingHeight * 0.5f, 0f), new Vector3(pierWidth, openingHeight, depth), color);
            Block("Lintel", arch, groundCenter + new Vector3(0f, openingHeight + pierWidth * 0.5f, 0f), new Vector3(openingWidth + pierWidth * 2f, pierWidth, depth), color);
        }

        private void BuildArcade(string name, Transform parent, Vector3 start, int count, Vector3 direction, float spacing, float openingHeight, float depth)
        {
            Transform arcade = Group(name, parent);
            Vector3 axis = direction.normalized;
            Vector3 lateral = Vector3.Cross(Vector3.up, axis).normalized;
            for (int i = 0; i < count; i++)
            {
                Vector3 center = start + axis * (i * spacing);
                Transform bay = Group($"Bay_{i:00}", arcade);
                float pierWidth = 0.8f;
                Block("Pier_L", bay, center - lateral * 2f + Vector3.up * openingHeight * 0.5f, new Vector3(pierWidth, openingHeight, depth), WetStone);
                Block("Pier_R", bay, center + lateral * 2f + Vector3.up * openingHeight * 0.5f, new Vector3(pierWidth, openingHeight, depth), WetStone);
                Block("Lintel", bay, center + Vector3.up * (openingHeight + 0.5f), new Vector3(4.8f, 1f, depth), Limestone);
                Block("BrassKey", bay, center + Vector3.up * (openingHeight + 0.6f), new Vector3(0.6f, 1.2f, depth + 0.15f), Brass, false);
            }
        }

        private void Flag(string name, Transform parent, Vector3 position, Vector3 scale)
        {
            Block(name, parent, position, scale, Oxblood, false);
        }

        private static void Viewpoint(string name, Transform parent, Vector3 position, Vector3 euler)
        {
            Transform view = Group(name, parent);
            view.position = position;
            view.rotation = Quaternion.Euler(euler);
        }

        private static void ViewpointLookAt(string name, Transform parent, Vector3 position, Vector3 target)
        {
            Transform view = Group(name, parent);
            view.position = position;
            view.rotation = Quaternion.LookRotation((target - position).normalized, Vector3.up);
        }

        private void WarmWindow(string name, Transform parent, Vector3 position, Vector3 scale)
        {
            Block(name, parent, position, scale, WarmLight, false);
        }

        private GameObject Block(string name, Transform parent, Vector3 position, Vector3 scale, Color color, bool collider = true, Quaternion? rotation = null)
        {
            GameObject block = GameObject.CreatePrimitive(PrimitiveType.Cube);
            block.name = name;
            block.transform.SetParent(parent, true);
            block.transform.position = position;
            block.transform.rotation = rotation ?? Quaternion.identity;
            block.transform.localScale = scale;
            block.GetComponent<Renderer>().sharedMaterial = MaterialFor(color);
            if (!collider)
            {
                RemoveCollider(block);
            }
            return block;
        }

        private GameObject Cylinder(string name, Transform parent, Vector3 position, Vector3 scale, Color color, bool collider)
        {
            GameObject cylinder = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            cylinder.name = name;
            cylinder.transform.SetParent(parent, true);
            cylinder.transform.position = position;
            cylinder.transform.localScale = new Vector3(scale.x * 0.5f, scale.y * 0.5f, scale.z * 0.5f);
            cylinder.GetComponent<Renderer>().sharedMaterial = MaterialFor(color);
            if (!collider)
            {
                RemoveCollider(cylinder);
            }
            return cylinder;
        }

        private Material MaterialFor(Color color)
        {
            string key = ColorUtility.ToHtmlStringRGB(color);
            if (materials.TryGetValue(key, out Material cached))
            {
                return cached;
            }

            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null)
            {
                shader = Shader.Find("Standard");
            }

            Material material = new(shader) { name = $"Blockout_{key}", color = color };
            if (material.HasProperty("_Glossiness"))
            {
                material.SetFloat("_Glossiness", color == RainBlue || color == WetStone ? 0.72f : 0.22f);
            }
            if (color == WarmLight && material.HasProperty("_EmissionColor"))
            {
                material.EnableKeyword("_EMISSION");
                material.SetColor("_EmissionColor", WarmLight * 1.8f);
            }
            materials.Add(key, material);
            return material;
        }

        private static void RemoveCollider(GameObject target)
        {
            Collider targetCollider = target.GetComponent<Collider>();
            if (targetCollider == null)
            {
                return;
            }

            if (Application.isPlaying)
            {
                Object.Destroy(targetCollider);
            }
            else
            {
                Object.DestroyImmediate(targetCollider);
            }
        }

        private static Color Hex(string hex)
        {
            ColorUtility.TryParseHtmlString($"#{hex}", out Color color);
            return color;
        }
    }
}
