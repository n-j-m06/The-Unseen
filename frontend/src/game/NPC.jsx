
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import civilianData from './civilianData';

const NPC_APPEARANCES = {
  Maya: {
    clothes: '#8e55c7',
    hair: '#29202a',
    skin: '#d69b78',
  },
  Arun: {
    clothes: '#368caa',
    hair: '#252525',
    skin: '#b87955',
  },
  Nina: {
    clothes: '#c65b73',
    hair: '#38251e',
    skin: '#d49b78',
  },
  Dev: {
    clothes: '#d39a3e',
    hair: '#252525',
    skin: '#b87955',
  },
};

function NPC({
  position = [3, 0, -2],
  name = 'Civilian',
  onHelp,
  healingActive = false,
  playerRef,
}) {
  const groupRef = useRef();
  const helpedRef = useRef(false);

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
  };

  const helpCivilian = () => {
    if (helpedRef.current) return;

    helpedRef.current = true;
    setHelped(true);
    setSelected(false);
    onHelp?.(name);
  };

  // Detect Healing Touch near this civilian.
  useFrame(() => {
    if (
      !healingActive ||
      helpedRef.current ||
      !playerRef?.current ||
      !groupRef.current
    ) {
      return;
    }

    const distance = groupRef.current.position.distanceTo(
      playerRef.current.position
    );

    if (distance <= 3) {
      helpCivilian();
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(event) => {
        event.stopPropagation();
        if (!helpedRef.current) setSelected(true);
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* NPC body - distinct clothing colour */}
      <mesh castShadow position={[0, 1.1, 0]}>
        <capsuleGeometry args={[0.35, 0.75, 6, 12]} />
        <meshStandardMaterial
          color={helped ? '#4b9b78' : appearance.clothes}
        />
      </mesh>

      {/* Head */}
      <mesh castShadow position={[0, 1.85, 0]}>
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

      {/* Always-visible name label */}
      {!helped && (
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
              onClick={(event) => {
                event.stopPropagation();
                helpCivilian();
              }}
            >
              HELP {name.toUpperCase()}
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
