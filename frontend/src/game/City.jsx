
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

const ROAD_SPACING = 32;
const ROAD_WIDTH = 10;
const CITY_SIZE = 240;

const buildingColors = [
  '#596879',
  '#777b80',
  '#536b70',
  '#82776b',
  '#626477',
];

const roads = Array.from(
  { length: 7 },
  (_, i) => (i - 3) * ROAD_SPACING
);

// ------------------------------------
// Generate building data once
// ------------------------------------

const buildingData = [];

for (let x = -3; x < 3; x++) {
  for (let z = -3; z < 3; z++) {
    const blockX = (x + 0.5) * ROAD_SPACING;
    const blockZ = (z + 0.5) * ROAD_SPACING;

    const placements = [
      [-5.5, -5.5],
      [5.5, -5.5],
      [-5.5, 5.5],
      [5.5, 5.5],
    ];

    placements.forEach(([offsetX, offsetZ], i) => {
      const height =
        7 + ((x * 3 + z * 2 + i + 30) % 4) * 3;

      buildingData.push({
        position: [blockX + offsetX, 0, blockZ + offsetZ],
        height,
        color:
          buildingColors[
            Math.abs(x + z + i) % buildingColors.length
          ],
      });
    });
  }
}

const bodyInstances = buildingColors.map((color) => ({
  color,
  items: buildingData
    .filter((building) => building.color === color)
    .map((building) => ({
      position: [
        building.position[0],
        building.height / 2,
        building.position[2],
      ],
      scale: [8, building.height, 8],
    })),
}));

const roofInstances = buildingData.map((building) => ({
  position: [
    building.position[0],
    building.height + 0.08,
    building.position[2],
  ],
  scale: [8.3, 0.16, 8.3],
}));

const windowInstances = [];

buildingData.forEach((building) => {
  const floors = Math.max(1, Math.floor(building.height / 3));

  for (let i = 0; i < floors; i++) {
    for (const x of [-2, 2]) {
      windowInstances.push({
        position: [
          building.position[0] + x,
          2 + i * 3,
          building.position[2] + 4.01,
        ],
        scale: [1.3, 1.3, 0.08],
      });
    }
  }
});

// ------------------------------------
// Reusable instanced box renderer
// ------------------------------------

function InstancedBoxes({
  items,
  color,
  emissive,
  emissiveIntensity = 0,
  roughness = 0.85,
}) {
  const meshRef = useRef();

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();

    items.forEach((item, index) => {
      dummy.position.set(...item.position);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(...item.scale);
      dummy.updateMatrix();

      mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[null, null, items.length]}
      castShadow={false}
      receiveShadow={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive || '#000000'}
        emissiveIntensity={emissiveIntensity}
        roughness={roughness}
      />
    </instancedMesh>
  );
}

// ------------------------------------
// Instanced road markings
// ------------------------------------

const markingInstances = [];

roads.forEach((x) => {
  for (let i = 0; i < 18; i++) {
    markingInstances.push({
      position: [x, 0.035, -96 + i * 11],
      size: [0.18, 4],
    });
  }
});

roads.forEach((z) => {
  for (let i = 0; i < 18; i++) {
    markingInstances.push({
      position: [-96 + i * 11, 0.035, z],
      size: [4, 0.18],
    });
  }
});

function RoadMarkings() {
  const meshRef = useRef();

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();

    markingInstances.forEach((item, index) => {
      dummy.position.set(...item.position);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(item.size[0], item.size[1], 1);
      dummy.updateMatrix();

      mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  return (
    <instancedMesh
      ref={meshRef}
      args={[null, null, markingInstances.length]}
      frustumCulled={false}
    >
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial
        color="#e8dfc1"
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

// ------------------------------------
// Sidewalks
// ------------------------------------

function Sidewalks() {
  return (
    <>
      {roads.map((x) =>
        [-1, 1].map((side) => (
          <mesh
            key={`vertical-${x}-${side}`}
            position={[x + side * 5.9, 0.035, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[1.8, CITY_SIZE]} />
            <meshStandardMaterial
              color="#92938c"
              roughness={1}
            />
          </mesh>
        ))
      )}

      {roads.map((z) =>
        [-1, 1].map((side) => (
          <mesh
            key={`horizontal-${z}-${side}`}
            position={[0, 0.04, z + side * 5.9]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[CITY_SIZE, 1.8]} />
            <meshStandardMaterial
              color="#92938c"
              roughness={1}
            />
          </mesh>
        ))
      )}
    </>
  );
}

// ------------------------------------
// City buildings
// ------------------------------------

function CityBuildings() {
  return (
    <>
      {bodyInstances.map((group) => (
        <InstancedBoxes
          key={group.color}
          items={group.items}
          color={group.color}
        />
      ))}

      <InstancedBoxes
        items={roofInstances}
        color="#343b42"
      />

      <InstancedBoxes
        items={windowInstances}
        color="#f4d99b"
        emissive="#d49b43"
        emissiveIntensity={0.18}
        roughness={0.7}
      />
    </>
  );
}

// ------------------------------------
// City perimeter
// ------------------------------------

function BoundaryBuildings() {
  const boundary = 116;
  const height = 18;
  const thickness = 8;
  const length = boundary * 2;

  const walls = [
    {
      key: 'north-wall',
      position: [0, height / 2, -boundary],
      size: [length, height, thickness],
    },
    {
      key: 'south-wall',
      position: [0, height / 2, boundary],
      size: [length, height, thickness],
    },
    {
      key: 'east-wall',
      position: [boundary, height / 2, 0],
      size: [thickness, height, length],
    },
    {
      key: 'west-wall',
      position: [-boundary, height / 2, 0],
      size: [thickness, height, length],
    },
  ];

  return (
    <group>
      {walls.map((wall) => (
        <mesh
          key={wall.key}
          position={wall.position}
        >
          <boxGeometry args={wall.size} />
          <meshStandardMaterial
            color="#46535d"
            roughness={0.9}
          />
        </mesh>
      ))}

      {walls.map((wall) => (
        <mesh
          key={`${wall.key}-roof`}
          position={[
            wall.position[0],
            height + 0.2,
            wall.position[2],
          ]}
        >
          <boxGeometry
            args={[
              wall.size[0] + (wall.size[0] > wall.size[2] ? 0 : 1),
              0.4,
              wall.size[2] + (wall.size[2] > wall.size[0] ? 0 : 1),
            ]}
          />
          <meshStandardMaterial color="#303a42" />
        </mesh>
      ))}

      {[-108, 108].flatMap((x) =>
        [-108, 108].map((z) => (
          <group
            key={`corner-${x}-${z}`}
            position={[x, 0, z]}
          >
            <mesh position={[0, 11, 0]}>
              <boxGeometry args={[12, 22, 12]} />
              <meshStandardMaterial color="#303c46" />
            </mesh>

            {[-3, 3].map((windowX) => (
              <mesh
                key={windowX}
                position={[windowX, 12, 6.06]}
              >
                <boxGeometry args={[1.5, 2, 0.1]} />
                <meshStandardMaterial
                  color="#f2d89a"
                  emissive="#c99d4b"
                  emissiveIntensity={0.25}
                />
              </mesh>
            ))}
          </group>
        ))
      )}
    </group>
  );
}

// ------------------------------------
// Main city
// ------------------------------------

export default function City() {
  return (
    <>
      {/* Ground */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.12, 0]}
      >
        <planeGeometry args={[CITY_SIZE, CITY_SIZE]} />
        <meshStandardMaterial color="#344b3e" />
      </mesh>

      {/* North-south roads */}
      {roads.map((x, i) => (
        <mesh
          key={`road-v-${i}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[x, 0, 0]}
        >
          <planeGeometry args={[ROAD_WIDTH, CITY_SIZE]} />
          <meshStandardMaterial
            color="#292d31"
            roughness={1}
          />
        </mesh>
      ))}

      {/* East-west roads */}
      {roads.map((z, i) => (
        <mesh
          key={`road-h-${i}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.005, z]}
        >
          <planeGeometry args={[CITY_SIZE, ROAD_WIDTH]} />
          <meshStandardMaterial
            color="#292d31"
            roughness={1}
          />
        </mesh>
      ))}

      <Sidewalks />
      <RoadMarkings />
      <CityBuildings />
      <BoundaryBuildings />
    </>
  );
}
