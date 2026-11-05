using UnityEngine;

namespace Palimoria.ClockCity
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class ClockCityReviewController : MonoBehaviour
    {
        [SerializeField] private Camera viewCamera;
        [SerializeField] private float moveSpeed = 7f;
        [SerializeField] private float sprintSpeed = 11f;
        [SerializeField] private float gravity = -24f;
        [SerializeField] private float cameraDistance = 7f;
        [SerializeField] private float cameraFocusHeight = 1.2f;
        [SerializeField] private float cameraCollisionRadius = 0.25f;
        [SerializeField] private float cameraCollisionPadding = 0.15f;
        [SerializeField] private float minimumCameraDistance = 0.25f;
        [SerializeField] private float yaw;
        [SerializeField] private float pitch = 18f;

        private CharacterController controller;
        private float verticalVelocity;
        private bool movementInputEnabled = true;

        public void SetViewCamera(Camera camera)
        {
            viewCamera = camera;
        }

        public void SetMovementInputEnabled(bool value)
        {
            movementInputEnabled = value;
        }

        private void Awake()
        {
            controller = GetComponent<CharacterController>();
            if (viewCamera == null)
            {
                viewCamera = Camera.main;
            }
        }

        private void Start()
        {
            Cursor.lockState = CursorLockMode.Locked;
            Cursor.visible = false;
        }

        private void Update()
        {
            if (!movementInputEnabled)
            {
                return;
            }

            if (Input.GetKeyDown(KeyCode.Escape))
            {
                Cursor.lockState = CursorLockMode.None;
                Cursor.visible = true;
            }
            else if (Input.GetMouseButtonDown(0))
            {
                Cursor.lockState = CursorLockMode.Locked;
                Cursor.visible = false;
            }

            if (Cursor.lockState == CursorLockMode.Locked)
            {
                yaw += Input.GetAxis("Mouse X") * 3f;
                pitch = Mathf.Clamp(pitch - Input.GetAxis("Mouse Y") * 2.2f, -10f, 55f);
            }

            Vector3 forward = viewCamera != null ? viewCamera.transform.forward : Vector3.forward;
            Vector3 right = viewCamera != null ? viewCamera.transform.right : Vector3.right;
            forward.y = 0f;
            right.y = 0f;
            forward.Normalize();
            right.Normalize();

            Vector3 input = forward * Input.GetAxisRaw("Vertical") + right * Input.GetAxisRaw("Horizontal");
            input = Vector3.ClampMagnitude(input, 1f);
            float speed = Input.GetKey(KeyCode.LeftShift) ? sprintSpeed : moveSpeed;

            if (controller.isGrounded && verticalVelocity < 0f)
            {
                verticalVelocity = -2f;
            }
            verticalVelocity += gravity * Time.deltaTime;

            Vector3 motion = input * speed;
            motion.y = verticalVelocity;
            controller.Move(motion * Time.deltaTime);

            if (input.sqrMagnitude > 0.01f)
            {
                transform.forward = Vector3.Slerp(transform.forward, input, Time.deltaTime * 12f);
            }
        }

        private void LateUpdate()
        {
            if (viewCamera == null)
            {
                return;
            }

            Quaternion rotation = Quaternion.Euler(pitch, yaw, 0f);
            Vector3 focus = transform.position + Vector3.up * cameraFocusHeight;
            Vector3 backward = -(rotation * Vector3.forward);
            float resolvedDistance = ResolveCameraDistance(focus, backward);
            viewCamera.transform.position = focus + backward * resolvedDistance;
            viewCamera.transform.rotation = rotation;
        }

        private float ResolveCameraDistance(Vector3 focus, Vector3 backward)
        {
            float resolved = cameraDistance;
            RaycastHit[] hits = Physics.SphereCastAll(
                focus,
                cameraCollisionRadius,
                backward,
                cameraDistance,
                Physics.DefaultRaycastLayers,
                QueryTriggerInteraction.Ignore);

            foreach (RaycastHit hit in hits)
            {
                if (hit.collider == controller || hit.transform.IsChildOf(transform))
                {
                    continue;
                }

                resolved = Mathf.Min(resolved, hit.distance - cameraCollisionPadding);
            }

            resolved = Mathf.Clamp(resolved, minimumCameraDistance, cameraDistance);

            // A sweep can start or finish inside thin parapets at sharp bridge turns.
            // Pull the camera inward until its final volume is clear instead of
            // allowing a one-frame wall penetration at the clamped distance.
            while (resolved > minimumCameraDistance && !IsCameraVolumeClear(focus + backward * resolved))
            {
                resolved = Mathf.Max(minimumCameraDistance, resolved - 0.1f);
            }

            return resolved;
        }

        private bool IsCameraVolumeClear(Vector3 position)
        {
            Collider[] overlaps = Physics.OverlapSphere(
                position,
                cameraCollisionRadius,
                Physics.DefaultRaycastLayers,
                QueryTriggerInteraction.Ignore);

            foreach (Collider overlap in overlaps)
            {
                if (overlap == controller || overlap.transform.IsChildOf(transform))
                {
                    continue;
                }

                return false;
            }

            return true;
        }
    }
}
