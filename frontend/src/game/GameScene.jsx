
import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';

import Traffic from './Traffic';
import Player from './Player';
import City from './City';
import NPC from './NPC';
import HealingTouch from './HealingTouch';

const CIVILIANS = [
  { name: 'Maya', position: [3, 0, -2] },
  { name: 'Arun', position: [-28, 0, 18] },
  { name: 'Nina', position: [45, 0, -35] },
  { name: 'Dev', position: [-55, 0, -42] },
  { name: 'Sara', position: [72, 0, 55] },
  { name: 'Ravi', position: [-78, 0, 65] },
  { name: 'Aisha', position: [18, 0, 78] },
  { name: 'Kabir', position: [-15, 0, -75] },
  { name: 'Meera', position: [88, 0, -12] },
  { name: 'Ishaan', position: [-92, 0, -5] },
  { name: 'Tara', position: [58, 0, 88] },
  { name: 'Vikram', position: [-62, 0, -88] },
];

function GameWorld({ onHelp }) {
  const playerRef = useRef(null);
  const [healingActive, setHealingActive] = useState(false);

  const activateHealing = () => {
    setHealingActive(true);

    setTimeout(() => {
      setHealingActive(false);
    }, 1800);
  };

  return (
    <>
      <hemisphereLight
        skyColor="#8eafff"
        groundColor="#253044"
        intensity={0.55}
      />

      <ambientLight intensity={0.35} />

      <City />

      <Player externalRef={playerRef} />

      <Traffic playerRef={playerRef} />

      <HealingTouch
        playerRef={playerRef}
        onHeal={activateHealing}
      />

      {CIVILIANS.map((civilian) => (
        <NPC
          key={civilian.name}
          name={civilian.name}
          position={civilian.position}
          onHelp={onHelp}
          healingActive={healingActive}
          playerRef={playerRef}
        />
      ))}
    </>
  );
}

export default function GameScene({ onHelp }) {
  return (
    <Canvas
      shadows
      camera={{
        position: [0, 7, 11],
        fov: 60,
      }}
      gl={{ antialias: true }}
    >
      <Suspense fallback={null}>
        <GameWorld onHelp={onHelp} />
      </Suspense>
    </Canvas>
  );
}
