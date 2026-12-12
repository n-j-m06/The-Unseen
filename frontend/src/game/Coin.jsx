
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';

const CITY_LIMIT = 100;
const COLLECTION_DISTANCE = 1.8;
const REARM_DISTANCE = 3.5;

// Shared lock prevents multiple bundles from being collected
// during the same pass through a group of nearby bundles.
let activeCollectionPosition = null;

function createCashPositions() {
  const positions = [];
  const roadLanes = [-96, -64, -32, 0, 32, 64, 96];

  // Two bundles on each vertical road.
  roadLanes.forEach((x, index) => {
    const offset = index % 2 === 0 ? -2 : 2;

    positions.push([x + offset, 0.85, -48]);
    positions.push([x + offset, 0.85, 48]);
  });

  // Two bundles on each horizontal road.
  roadLanes.forEach((z, index) => {
    const offset = index % 2 === 0 ? 2 : -2;

    positions.push([-48, 0.85, z + offset]);
    positions.push([48, 0.85, z + offset]);
  });

  return positions.filter(
    ([x, , z]) =>
      Math.abs(x) <= CITY_LIMIT &&
      Math.abs(z) <= CITY_LIMIT
  );
}

function CashBundle({ position, playerRef, onCollect }) {
  const bundleRef = useRef(null);
  const [collected, setCollected] = useState(false);

  useFrame((state, delta) => {
    if (collected || !bundleRef.current) return;

    bundleRef.current.rotation.y += delta * 1.1;

    bundleRef.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.06;

    const player = playerRef?.current;

    if (!player?.position) return;

    const playerX = player.position.x;
    const playerZ = player.position.z;

    // Release the lock after the player moves away
    // from the previously collected bundle.
    if (activeCollectionPosition) {
      const lockDx = playerX - activeCollectionPosition[0];
      const lockDz = playerZ - activeCollectionPosition[1];

      if (
        lockDx * lockDx + lockDz * lockDz >
        REARM_DISTANCE * REARM_DISTANCE
      ) {
        activeCollectionPosition = null;
      }
    }

    // Only one bundle can be collected before the player
    // moves away from the previous collection position.
    if (activeCollectionPosition) return;

    const dx = playerX - position[0];
    const dz = playerZ - position[2];

    if (
      dx * dx + dz * dz <
      COLLECTION_DISTANCE * COLLECTION_DISTANCE
    ) {
      // Set the lock immediately, before other bundle
      // frame callbacks can trigger.
      activeCollectionPosition = [position[0], position[2]];

      setCollected(true);
      onCollect?.(5);
    }
  });

  if (collected) return null;

  return (
    <group ref={bundleRef} position={position}>
      {/* Stack of green banknotes */}
      <mesh castShadow>
        <boxGeometry args={[0.9, 0.22, 0.48]} />
        <meshStandardMaterial
          color="#168447"
          roughness={0.75}
        />
      </mesh>

      {/* Top banknote */}
      <mesh position={[0, 0.13, 0]}>
        <boxGeometry args={[0.86, 0.035, 0.44]} />
        <meshStandardMaterial color="#78d69a" />
      </mesh>

      {/* Paper band around the bundle */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.2, 0.045, 0.5]} />
        <meshStandardMaterial
          color="#f5e6a5"
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

export default function Coins({ playerRef, onCollect }) {
  const positions = useMemo(() => createCashPositions(), []);

  // Reset the collection lock whenever the cash system
  // is mounted again, such as after a round restart.
  useEffect(() => {
    activeCollectionPosition = null;

    return () => {
      activeCollectionPosition = null;
    };
  }, []);

  return (
    <group>
      {positions.map((position, index) => (
        <CashBundle
          key={index}
          position={position}
          playerRef={playerRef}
          onCollect={onCollect}
        />
      ))}
    </group>
  );
}
