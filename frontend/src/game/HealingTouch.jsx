import { useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';

function HealingTouch({ playerRef, onHeal }) {
  const [active, setActive] = useState(false);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    let cooldown = false;
    let activeTimeout;
    let cooldownTimeout;

    const handleKeyDown = (event) => {
      if (
        event.key.toLowerCase() !== 'h' ||
        event.repeat ||
        cooldown
      ) {
        return;
      }

      cooldown = true;
      setActive(true);
      onHeal?.();

      activeTimeout = setTimeout(() => {
        setActive(false);
      }, 1800);

      cooldownTimeout = setTimeout(() => {
        cooldown = false;
      }, 5000);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(activeTimeout);
      clearTimeout(cooldownTimeout);
    };
  }, [onHeal]);

  useFrame((_, delta) => {
    if (active) {
      setPulse((previous) => previous + delta * 4);
    }
  });

  if (!active || !playerRef?.current) return null;

  return (
    <group position={playerRef.current.position}>
      <mesh
        position={[0, 0.15, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry
          args={[1.2, 1.5 + Math.sin(pulse) * 0.2, 48]}
        />
        <meshBasicMaterial
          color="#75f0bd"
          transparent
          opacity={0.7}
          side={2}
        />
      </mesh>

      <pointLight
        position={[0, 1.5, 0]}
        color="#75f0bd"
        intensity={3}
        distance={5}
      />
    </group>
  );
}

export default HealingTouch;