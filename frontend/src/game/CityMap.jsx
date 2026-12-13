
import { useState } from 'react';

const MAP_SIZE = 300;
const WORLD_SIZE = 240;
const SCALE = MAP_SIZE / WORLD_SIZE;

const roads = [-96, -64, -32, 0, 32, 64, 96];

const buildingPositions = [];

for (let x = -3; x <= 2; x++) {
  for (let z = -3; z <= 2; z++) {
    const blockX = (x + 0.5) * 32;
    const blockZ = (z + 0.5) * 32;

    [
      [-5.5, -5.5],
      [5.5, -5.5],
      [-5.5, 5.5],
      [5.5, 5.5],
    ].forEach(([offsetX, offsetZ]) => {
      buildingPositions.push({
        x: blockX + offsetX,
        z: blockZ + offsetZ,
      });
    });
  }
}

function toMapX(x) {
  return (x + WORLD_SIZE / 2) * SCALE;
}

function toMapY(z) {
  return (z + WORLD_SIZE / 2) * SCALE;
}

export default function CityMap({ mapData }) {
  const [expanded, setExpanded] = useState(false);
  const [minimized, setMinimized] = useState(false);

  const player = mapData?.player;
  const civilians = mapData?.civilians || [];

  if (minimized) {
  return (
    <button
      onClick={() => setMinimized(false)}
      style={{
        position: 'absolute',
        top: 85,
        right: 16,
        zIndex: 35,
        padding: '10px 15px',
        borderRadius: 10,
        border: '1px solid rgba(100, 190, 220, 0.5)',
        background: 'rgba(5, 13, 24, 0.94)',
        color: '#bcefff',
        fontWeight: 700,
        cursor: 'pointer',
      }}
    >
      🗺 OPEN MAP
    </button>
  );
}

  return (
    <div
      style={{
        position: 'absolute',
        top: 85,
        right: 16,
        zIndex: 35,
        width: expanded ? 'min(65vw, 430px)' : 190,
        background: 'rgba(5, 13, 24, 0.94)',
        border: '1px solid rgba(100, 190, 220, 0.5)',
        borderRadius: 14,
        padding: 10,
        boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
          color: '#dff8ff',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 1,
        }}
      >
        <span>CITY MAP</span>

        <button
  onClick={() => {
    setMinimized(true);
    setExpanded(false);
  }}
  style={{
    background: 'rgba(255, 80, 90, 0.15)',
    color: '#ff9ba3',
    border: '1px solid rgba(255, 100, 110, 0.4)',
    borderRadius: 6,
    padding: '4px 8px',
    cursor: 'pointer',
  }}
  title="Minimize map"
>
  −
</button>

        <button
          onClick={() => setExpanded((value) => !value)}
          
          style={{
            background: 'rgba(70, 160, 190, 0.2)',
            color: '#bcefff',
            border: '1px solid rgba(100, 190, 220, 0.4)',
            borderRadius: 6,
            padding: '4px 8px',
            cursor: 'pointer',
          }}
        >
          {expanded ? '−' : 'EXPAND'}
        </button>
      </div>

      <svg
        viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
        style={{
          display: 'block',
          width: '100%',
          height: 'auto',
          borderRadius: 8,
          background: '#172a32',
        }}
      >
        {/* City ground */}
        <rect
          width={MAP_SIZE}
          height={MAP_SIZE}
          fill="#263d40"
        />

        {/* Roads */}
        {roads.map((road) => (
          <g key={road}>
            <rect
              x={toMapX(road - 5)}
              y={0}
              width={10 * SCALE}
              height={MAP_SIZE}
              fill="#53636a"
            />
            <rect
              x={0}
              y={toMapY(road - 5)}
              width={MAP_SIZE}
              height={10 * SCALE}
              fill="#53636a"
            />
          </g>
        ))}

        {/* Buildings */}
        {buildingPositions.map((building, index) => (
          <rect
            key={index}
            x={toMapX(building.x - 4)}
            y={toMapY(building.z - 4)}
            width={8 * SCALE}
            height={8 * SCALE}
            rx={1}
            fill="#9aa6a3"
            stroke="#d0d9d4"
            strokeWidth="0.5"
          />
        ))}

        {/* Civilian markers */}
        {civilians.map((civilian) => (
          <circle
            key={civilian.name}
            cx={toMapX(civilian.x)}
            cy={toMapY(civilian.z)}
            r={expanded ? 3.5 : 3}
            fill={civilian.helped ? '#35e58b' : '#ff4d5e'}
            stroke="#ffffff"
            strokeWidth="0.8"
          />
        ))}

        {/* Player direction arrow */}
        {player && (
          <g
            transform={`translate(${toMapX(player.x)}, ${toMapY(player.z)}) rotate(${player.rotation * 180 / Math.PI})`}
          >
            <path
              d="M 0 7 L -5 -5 L 0 -2 L 5 -5 Z"
              fill="#35eaff"
              stroke="#ffffff"
              strokeWidth="1"
            />
          </g>
        )}
      </svg>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          gap: 8,
          marginTop: 8,
          color: '#d6e5ec',
          fontSize: 10,
        }}
      >
        <span>🔵 Player</span>
        <span>🔴 Unrescued</span>
        <span>🟢 Rescued</span>
      </div>
    </div>
  );
}
