
import { useCallback, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense } from 'react';

import Traffic from './Traffic';
import Player from './Player';
import City from './City';
import NPC from './NPC';
import HealingTouch from './HealingTouch';
import Coins from './Coin';

const CIVILIAN_NAMES = [
  'Maya',
  'Arun',
  'Nina',
  'Dev',
  'Sara',
  'Ravi',
  'Aisha',
  'Kabir',
  'Meera',
  'Ishaan',
  'Tara',
  'Vikram',
];

const ROUND_SPAWN_POSITIONS = {
  1: [
    [0, 0, -8],
    [7, 0, 2],
    [-7, 0, 2],
    [0, 0, 9],
    [0, 0, -15],
    [15, 0, 2],
    [-15, 0, 2],
    [0, 0, 17],
    [24, 0, 0],
    [-24, 0, 0],
    [0, 0, 24],
    [0, 0, -24],
  ],

  2: [
    [0, 0, -32],
    [32, 0, 0],
    [-32, 0, 0],
    [0, 0, 32],
    [32, 0, 32],
    [-32, 0, 32],
    [32, 0, -32],
    [-32, 0, -32],
    [64, 0, 0],
    [-64, 0, 0],
    [0, 0, 64],
    [0, 0, -64],
  ],

  3: [
    [64, 0, 0],
    [-64, 0, 0],
    [0, 0, 64],
    [0, 0, -64],
    [64, 0, 32],
    [-64, 0, -32],
    [32, 0, 64],
    [-32, 0, -64],
    [64, 0, 64],
    [-64, 0, -64],
    [32, 0, -32],
    [-32, 0, 32],
  ],

  4: [
    [96, 0, 0],
    [-96, 0, 0],
    [0, 0, 96],
    [0, 0, -96],
    [96, 0, 32],
    [-96, 0, -32],
    [32, 0, 96],
    [-32, 0, -96],
    [64, 0, 64],
    [-64, 0, -64],
    [96, 0, 64],
    [-96, 0, 64],
  ],

  5: [
    [96, 0, 96],
    [-96, 0, -96],
    [96, 0, -64],
    [-96, 0, 64],
    [64, 0, 96],
    [-64, 0, -96],
    [96, 0, 32],
    [-96, 0, -32],
    [32, 0, 96],
    [-32, 0, -96],
    [64, 0, -64],
    [-64, 0, 64],
  ],
};

function GameWorld({
  onHelp,
  onCashCollect,
  round,
  canHelp,
  controlsEnabled,
  onMapUpdate,
}) {
  const playerRef = useRef(null);
  const playerMapTimerRef = useRef(0);
  const [healingActive, setHealingActive] = useState(false);
  const [civilianMapData, setCivilianMapData] = useState([]);

const updateCivilianMap = useCallback((civilian) => {
  setCivilianMapData((current) => {
    const existing = current.findIndex(
      (item) => item.name === civilian.name
    );

    if (existing === -1) {
      return [...current, civilian];
    }

    const updated = [...current];
    updated[existing] = civilian;
    return updated;
  });
}, []);

  const activateHealing = () => {
    if (!canHelp) return;

    setHealingActive(true);

    setTimeout(() => {
      setHealingActive(false);
    }, 1800);
  };

  const positions = ROUND_SPAWN_POSITIONS[Math.min(round, 5)];
  useFrame((_, delta) => {
  playerMapTimerRef.current -= delta;

  if (playerMapTimerRef.current <= 0) {
    const player = playerRef.current;

    if (player) {
      onMapUpdate?.({
        player: {
          x: player.position.x,
          z: player.position.z,
          rotation: player.rotation.y,
        },
        civilians: civilianMapData,
      });
    }

    playerMapTimerRef.current = 0.12;
  }
});

  return (
    <>
      <hemisphereLight
        skyColor="#8eafff"
        groundColor="#253044"
        intensity={0.55}
      />

      <ambientLight intensity={0.35} />

      <City />

      <Coins
        playerRef={playerRef}
        onCollect={onCashCollect}
      />

      <Player
        externalRef={playerRef}
        controlsEnabled={controlsEnabled}
      />

      <Traffic playerRef={playerRef} />

      <HealingTouch
        playerRef={playerRef}
        onHeal={activateHealing}
      />

      {CIVILIAN_NAMES.map((name, index) => (
        <NPC
          key={`${round}-${name}`}
          name={name}
          position={positions[index]}
          onHelp={onHelp}
          onPositionUpdate={updateCivilianMap}
          healingActive={healingActive}
          playerRef={playerRef}
          canHelp={canHelp}
        />
      ))}
    </>
  );
}

export default function GameScene({
  onHelp,
  onCashCollect,
  round = 1,
  canHelp = true,
  controlsEnabled = true,
  onMapUpdate,
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{
        position: [0, 7, 11],
        fov: 60,
      }}
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
      }}
    >
      <Suspense fallback={null}>
        <GameWorld
          onHelp={onHelp}
          onCashCollect={onCashCollect}
          round={round}
          canHelp={canHelp}
          controlsEnabled={controlsEnabled}
          onMapUpdate={onMapUpdate}
        />
      </Suspense>
    </Canvas>
  );
}
