
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import civilianData from './civilianData';

const NPC_APPEARANCES = {
  Maya: { clothes: '#8e55c7', hair: '#29202a', skin: '#d69b78' },
  Arun: { clothes: '#368caa', hair: '#252525', skin: '#b87955' },
  Nina: { clothes: '#c65b73', hair: '#38251e', skin: '#d49b78' },
  Dev: { clothes: '#d39a3e', hair: '#252525', skin: '#b87955' },
  Sara: { clothes: '#4c83b6', hair: '#30251f', skin: '#d69b78' },
  Ravi: { clothes: '#a84c42', hair: '#252525', skin: '#b87955' },
  Aisha: { clothes: '#bd70a8', hair: '#29202a', skin: '#c98b6b' },
  Kabir: { clothes: '#647b91', hair: '#252525', skin: '#b87955' },
  Meera: { clothes: '#db8c62', hair: '#38251e', skin: '#d49b78' },
  Ishaan: { clothes: '#718c55', hair: '#252525', skin: '#b87955' },
  Tara: { clothes: '#b85b68', hair: '#29202a', skin: '#d69b78' },
  Vikram: { clothes: '#8b7652', hair: '#252525', skin: '#b87955' },
};

const BEHAVIOUR_SETTINGS = {
  helper: { speed: 0.65, radius: 1.8 },
  searcher: { speed: 1.0, radius: 2.8 },
  cautious: { speed: 0.4, radius: 1.2 },
  guide: { speed: 0.8, radius: 2.0 },
  observer: { speed: 0.35, radius: 1.3 },
  protector: { speed: 0.5, radius: 1.5 },
  explorer: { speed: 1.1, radius: 3.0 },
  watcher: { speed: 0.3, radius: 1.0 },
  comforter: { speed: 0.45, radius: 1.5 },
  seeker: { speed: 0.7, radius: 2.2 },
  rescuer: { speed: 0.85, radius: 2.0 },
  organiser: { speed: 0.5, radius: 1.5 },
};

const NPC_RADIUS = 0.45;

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
    const closestX = Math.max(
      building.x - building.halfWidth,
      Math.min(x, building.x + building.halfWidth)
    );

    const closestZ = Math.max(
      building.z - building.halfDepth,
      Math.min(z, building.z + building.halfDepth)
    );

    const dx = x - closestX;
    const dz = z - closestZ;

    return dx * dx + dz * dz < NPC_RADIUS * NPC_RADIUS;
  });
}

function collidesWithCar(x, z, player) {
  const cars = player?.userData?.trafficCars || [];

  return cars.some((car) => {
    if (!car) return false;

    const halfX = car.axis === 'x' ? 1.4 : 0.7;
    const halfZ = car.axis === 'x' ? 0.7 : 1.4;

    const dx = Math.max(0, Math.abs(x - car.x) - halfX);
    const dz = Math.max(0, Math.abs(z - car.z) - halfZ);

    return (
      dx * dx + dz * dz <
      (NPC_RADIUS + 0.25) * (NPC_RADIUS + 0.25)
    );
  });
}

function NPC({
  position = [3, 0, -2],
  name = 'Civilian',
  onHelp,
  onPositionUpdate,
  healingActive = false,
  playerRef,
  canHelp = true,
}) {
  const groupRef = useRef();
  const bodyRef = useRef();
  const headRef = useRef();

  const helpedRef = useRef(false);
  const mapUpdateTimerRef = useRef(0);
  const homeRef = useRef({ x: position[0], z: position[2] });
  const targetRef = useRef({ x: position[0], z: position[2] });
  const wanderTimerRef = useRef(Math.random() * 3);

  const [helped, setHelped] = useState(false);
  const [selected, setSelected] = useState(false);
  const [hovered, setHovered] = useState(false);

  const appearance = NPC_APPEARANCES[name] || {
    clothes: '#3b9b78',
    hair: '#29232a',
    skin: '#c18c70',
  };

  const details = civilianData[name] || {
    personality: 'Unknown',
    need: 'Needs assistance.',
    dialogue: 'Can someone help me?',
    reward: 'Your kindness inspires someone nearby.',
    behaviour: 'cautious',
  };

  const movement =
    BEHAVIOUR_SETTINGS[details.behaviour] ||
    BEHAVIOUR_SETTINGS.cautious;

  const helpCivilian = () => {
  // Never allow a rescue after the round has ended.
  if (!canHelp || helpedRef.current) return;

  helpedRef.current = true;
  setHelped(true);
  setSelected(false);
  onHelp?.(name);
};

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const npc = groupRef.current;
    mapUpdateTimerRef.current -= delta;

if (mapUpdateTimerRef.current <= 0) {
  onPositionUpdate?.({
    name,
    x: npc.position.x,
    z: npc.position.z,
    helped: helpedRef.current,
  });

  mapUpdateTimerRef.current = 0.12;
}
    const player = playerRef?.current;

    // Gentle idle animation.
    const time = state.clock.elapsedTime;

    if (bodyRef.current) {
      bodyRef.current.position.y =
        1.1 + Math.sin(time * 2 + position[0]) * 0.035;
    }

    if (headRef.current) {
      headRef.current.rotation.x =
        Math.sin(time * 1.5 + position[2]) * 0.025;
    }

    // Detect player proximity.
    let playerDistance = Infinity;

    if (player) {
      playerDistance = npc.position.distanceTo(player.position);
    }

    // Healing Touch detection.
    if (
  canHelp &&
  healingActive &&
  !helpedRef.current &&
  player &&
  playerDistance <= 3
) {
      helpCivilian();
    }

    if (helpedRef.current || selected) return;

    // When the player approaches, pause and face them.
    if (player && playerDistance <= 4) {
      const dx = player.position.x - npc.position.x;
      const dz = player.position.z - npc.position.z;

      npc.rotation.y = Math.atan2(dx, dz);
      return;
    }

    // Independent wandering.
    wanderTimerRef.current -= delta;

    const dx = targetRef.current.x - npc.position.x;
    const dz = targetRef.current.z - npc.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (wanderTimerRef.current <= 0 || distance < 0.2) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * movement.radius;

      targetRef.current = {
        x: homeRef.current.x + Math.cos(angle) * radius,
        z: homeRef.current.z + Math.sin(angle) * radius,
      };

      // Give every civilian a different pause.
      wanderTimerRef.current = 2 + Math.random() * 4;
    }

    // Move towards the selected destination.
   if (distance > 0.2) {
  const directionX = dx / distance;
  const directionZ = dz / distance;

  const step = Math.min(
    movement.speed * delta,
    distance
  );

  const nextX = npc.position.x + directionX * step;
  const nextZ = npc.position.z + directionZ * step;

  // Only move if the next position is outside buildings.
  if (
  !collidesWithBuilding(nextX, nextZ) &&
  !collidesWithCar(nextX, nextZ, player)
) {
    npc.position.x = nextX;
    npc.position.z = nextZ;

    npc.rotation.y = Math.atan2(directionX, directionZ);
  } else {
    // Choose another wandering destination.
    targetRef.current = {
      x: homeRef.current.x,
      z: homeRef.current.z,
    };

    wanderTimerRef.current = 0;
  }
}
});

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(event) => {
        event.stopPropagation();
        if (canHelp && !helpedRef.current) setSelected(true);
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* NPC body */}
      <mesh
        ref={bodyRef}
        castShadow
        position={[0, 1.1, 0]}
      >
        <capsuleGeometry args={[0.35, 0.75, 6, 12]} />
        <meshStandardMaterial
          color={helped ? '#4b9b78' : appearance.clothes}
        />
      </mesh>

      {/* Head */}
      <mesh
        ref={headRef}
        castShadow
        position={[0, 1.85, 0]}
      >
        <sphereGeometry args={[0.25, 20, 20]} />
        <meshStandardMaterial color={appearance.skin} />
      </mesh>

      {/* Hair */}
      <mesh position={[0, 2.02, 0]}>
        <sphereGeometry
          args={[0.25, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
        <meshStandardMaterial color={appearance.hair} />
      </mesh>

      {/* Recognition marker */}
      <mesh position={[0, 2.4, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshBasicMaterial
          color={helped ? '#4b9b78' : '#f4d35e'}
        />
      </mesh>

      {/* Ground indicator */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.15, 16]} />
        <meshBasicMaterial
          color={
            helped
              ? '#4b9b78'
              : hovered
                ? '#ffffff'
                : appearance.clothes
          }
          transparent
          opacity={0.3}
        />
      </mesh>

      {/* Name label */}
{!helped && canHelp && (
        <Html
          position={[0, 2.9, 0]}
          center
          distanceFactor={10}
          occlude
        >
          <div
            style={{
              background: 'rgba(10, 18, 25, 0.85)',
              color: '#ffffff',
              padding: '5px 12px',
              borderRadius: '6px',
              border: `2px solid ${appearance.clothes}`,
              fontSize: '12px',
              fontWeight: 'bold',
              letterSpacing: '1px',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {name}
          </div>
        </Html>
      )}

      {/* Dialogue */}
      {selected && !helped && (
        <Html position={[0, 3.5, 0]} center distanceFactor={10}>
          <div className="npc-dialogue">
            <strong>{name}</strong>
            <p><b>Personality:</b> {details.personality}</p>
            <p>{details.dialogue}</p>
            <p><b>Needs:</b> {details.need}</p>

            <button
  disabled={!canHelp}
  onClick={(event) => {
    event.stopPropagation();
    helpCivilian();
  }}
>
  {canHelp ? `HELP ${name.toUpperCase()}` : 'ROUND ENDED'}
</button>

            <button
              onClick={(event) => {
                event.stopPropagation();
                setSelected(false);
              }}
            >
              CLOSE
            </button>
          </div>
        </Html>
      )}

      {/* Helped indicator */}
      {helped && (
        <Html position={[0, 2.8, 0]} center distanceFactor={10}>
          <div className="npc-helped">HELPED</div>
        </Html>
      )}
    </group>
  );
}

export default NPC;
