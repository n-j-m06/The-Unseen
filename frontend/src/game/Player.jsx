
import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const CITY_LIMIT = 110;
const PLAYER_RADIUS = 0.65;
const MOVE_SPEED = 7;
const RUN_MULTIPLIER = 1.7;
const DOUBLE_TAP_WINDOW = 300;

const BUILDINGS = [];

for (let x = -3; x < 3; x++) {
  for (let z = -3; z < 3; z++) {
    const centerX = (x + 0.5) * 32;
    const centerZ = (z + 0.5) * 32;

    [
      [-5.5, -5.5],
      [5.5, -5.5],
      [-5.5, 5.5],
      [5.5, 5.5],
    ].forEach(([offsetX, offsetZ]) => {
      BUILDINGS.push({
        x: centerX + offsetX,
        z: centerZ + offsetZ,
        halfWidth: 4,
        halfDepth: 4,
      });
    });
  }
}

function collidesWithBuilding(x, z) {
  return BUILDINGS.some((building) => {
    const closestX = THREE.MathUtils.clamp(
      x,
      building.x - building.halfWidth,
      building.x + building.halfWidth
    );

    const closestZ = THREE.MathUtils.clamp(
      z,
      building.z - building.halfDepth,
      building.z + building.halfDepth
    );

    const dx = x - closestX;
    const dz = z - closestZ;

    return (
      dx * dx + dz * dz <
      PLAYER_RADIUS * PLAYER_RADIUS
    );
  });
}

function collidesWithCar(x, z, player) {
  const cars = player.userData.trafficCars || [];

  return cars.some((car) => {
    if (!car) return false;

    const halfX = car.axis === 'x' ? 1.4 : 0.7;
    const halfZ = car.axis === 'x' ? 0.7 : 1.4;

    const dx = Math.max(0, Math.abs(x - car.x) - halfX);
    const dz = Math.max(0, Math.abs(z - car.z) - halfZ);

    return (
      dx * dx + dz * dz <
      PLAYER_RADIUS * PLAYER_RADIUS
    );
  });
}

function Player({ externalRef, controlsEnabled = true }) {
  const internalRef = useRef(null);
  const playerRef = externalRef || internalRef;

  const keys = useRef({});
  const sprintKeys = useRef({});
  const lastTapTimes = useRef({});

  const controlsEnabledRef = useRef(controlsEnabled);

  const cameraAngle = useRef(0);
  const cameraPitch = useRef(0.35);
  const cameraDistance = useRef(9);
  const cameraTarget = useRef(new THREE.Vector3());

  const { camera, gl } = useThree();

  // Keep the latest control state available to the game loop.
  controlsEnabledRef.current = controlsEnabled;

  // Reset sprint timing when awareness is completed,
  // but preserve the key input received during the graphic.
  useLayoutEffect(() => {
    lastTapTimes.current = {};
    sprintKeys.current = {};
  }, [controlsEnabled]);

  // Register movement and camera controls.
  useLayoutEffect(() => {
    const canvas = gl.domElement;

    const movementKeys = [
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
    ];

    const arrowKeys = [
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
    ];

    const handleKeyDown = (event) => {
      if (!movementKeys.includes(event.code)) return;

      event.preventDefault();

      if (event.repeat) return;

      // Always record key presses, including awareness presses.
      // Movement itself remains locked until all four arrows
      // have been registered by the awareness graphic.
      const now = performance.now();

      if (arrowKeys.includes(event.code)) {
        const previousTap = lastTapTimes.current[event.code];

        if (
          previousTap !== undefined &&
          now - previousTap <= DOUBLE_TAP_WINDOW
        ) {
          sprintKeys.current[event.code] = true;
        }

        lastTapTimes.current[event.code] = now;
      }

      keys.current[event.code] = true;
    };

    const handleKeyUp = (event) => {
      if (!movementKeys.includes(event.code)) return;

      keys.current[event.code] = false;
      sprintKeys.current[event.code] = false;
    };

    const handleMouseMove = (event) => {
      if (document.pointerLockElement !== canvas) return;

      cameraAngle.current -= event.movementX * 0.003;

      cameraPitch.current = THREE.MathUtils.clamp(
        cameraPitch.current + event.movementY * 0.002,
        -0.15,
        0.9
      );
    };

    const handleClick = () => {
      if (document.pointerLockElement !== canvas) {
        canvas.requestPointerLock?.();
      }
    };

    const handleWheel = (event) => {
      cameraDistance.current = THREE.MathUtils.clamp(
        cameraDistance.current + event.deltaY * 0.01,
        4,
        15
      );
    };

    const clearKeys = () => {
      keys.current = {};
      sprintKeys.current = {};
      lastTapTimes.current = {};
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    window.addEventListener('blur', clearKeys);

    document.addEventListener('visibilitychange', clearKeys);

    canvas.addEventListener('click', handleClick);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('wheel', handleWheel, {
      passive: true,
    });

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
      window.removeEventListener('blur', clearKeys);

      document.removeEventListener('visibilitychange', clearKeys);

      canvas.removeEventListener('click', handleClick);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const player = playerRef.current;
    if (!player) return;

    // Movement remains locked until all four arrow keys
    // have been pressed once.
    if (controlsEnabledRef.current) {
      const forward =
        Number(keys.current.KeyW || keys.current.ArrowUp) -
        Number(keys.current.KeyS || keys.current.ArrowDown);

      const sideways =
        Number(keys.current.KeyD || keys.current.ArrowRight) -
        Number(keys.current.KeyA || keys.current.ArrowLeft);

      const direction = new THREE.Vector3(
        -Math.sin(cameraAngle.current),
        0,
        -Math.cos(cameraAngle.current)
      );

      const right = new THREE.Vector3(
        Math.cos(cameraAngle.current),
        0,
        -Math.sin(cameraAngle.current)
      );

      const movement = new THREE.Vector3()
        .addScaledVector(direction, forward)
        .addScaledVector(right, sideways);

      if (movement.lengthSq() > 0) {
        movement.normalize();

        const isSprinting =
          (forward > 0 && sprintKeys.current.ArrowUp && keys.current.ArrowUp) ||
          (forward < 0 && sprintKeys.current.ArrowDown && keys.current.ArrowDown) ||
          (sideways < 0 && sprintKeys.current.ArrowLeft && keys.current.ArrowLeft) ||
          (sideways > 0 && sprintKeys.current.ArrowRight && keys.current.ArrowRight);

        const currentSpeed = isSprinting
          ? MOVE_SPEED * RUN_MULTIPLIER
          : MOVE_SPEED;

        const distance = currentSpeed * Math.min(delta, 0.05);

        const nextX = player.position.x + movement.x * distance;
        const nextZ = player.position.z + movement.z * distance;

        if (
          nextX >= -CITY_LIMIT &&
          nextX <= CITY_LIMIT &&
          !collidesWithBuilding(nextX, player.position.z) &&
          !collidesWithCar(nextX, player.position.z, player)
        ) {
          player.position.x = nextX;
        }

        if (
          nextZ >= -CITY_LIMIT &&
          nextZ <= CITY_LIMIT &&
          !collidesWithBuilding(player.position.x, nextZ) &&
          !collidesWithCar(player.position.x, nextZ, player)
        ) {
          player.position.z = nextZ;
        }

        const targetRotation = Math.atan2(
          movement.x,
          movement.z
        );

        player.rotation.y = THREE.MathUtils.lerp(
          player.rotation.y,
          targetRotation,
          1 - Math.exp(-10 * delta)
        );
      }
    }

    // Smooth third-person camera.
    const distance = cameraDistance.current;
    const pitch = cameraPitch.current;
    const angle = cameraAngle.current;

    const horizontalDistance = distance * Math.cos(pitch);

    cameraTarget.current.set(
      player.position.x +
        Math.sin(angle) * horizontalDistance,
      player.position.y +
        2 +
        distance * Math.sin(pitch),
      player.position.z +
        Math.cos(angle) * horizontalDistance
    );

    camera.position.lerp(
      cameraTarget.current,
      1 - Math.exp(-6 * delta)
    );

    camera.lookAt(
      player.position.x,
      player.position.y + 1.5,
      player.position.z
    );
  });

  return (
    <group ref={playerRef} position={[0, 0, 2]}>
      <mesh position={[0, 1, 0]} castShadow>
        <capsuleGeometry args={[0.55, 1.1, 4, 8]} />
        <meshStandardMaterial color="#101923" />
      </mesh>

      <mesh position={[0, 2, 0]} castShadow>
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshStandardMaterial color="#d69a75" />
      </mesh>

      <mesh position={[0, 2.22, 0]}>
        <sphereGeometry
          args={[0.39, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
        <meshStandardMaterial color="#171717" />
      </mesh>
    </group>
  );
}

export default Player;
