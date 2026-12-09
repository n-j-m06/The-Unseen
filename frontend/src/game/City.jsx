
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

// ------------------------------------
// Individual city building
// ------------------------------------

function Building({
  position,
  height,
  color,
  width = 8,
  depth = 8,
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>

      {/* Roof */}
      <mesh position={[0, height + 0.08, 0]}>
        <boxGeometry args={[width + 0.3, 0.16, depth + 0.3]} />
        <meshStandardMaterial color="#343b42" />
      </mesh>

      {/* Windows */}
      {Array.from(
        { length: Math.max(1, Math.floor(height / 3)) },
        (_, i) => (
          <group key={i}>
            {[-2, 2].map((x) => (
              <mesh
                key={x}
                position={[x, 2 + i * 3, depth / 2 + 0.01]}
              >
                <boxGeometry args={[1.3, 1.3, 0.08]} />
                <meshStandardMaterial
                  color="#f4d99b"
                  emissive="#d49b43"
                  emissiveIntensity={0.18}
                />
              </mesh>
            ))}
          </group>
        )
      )}
    </group>
  );
}

// ------------------------------------
// Road markings
// ------------------------------------

function RoadMarkings() {
  const roads = Array.from(
    { length: 7 },
    (_, i) => (i - 3) * ROAD_SPACING
  );

  return (
    <>
      {/* North-south road markings */}
      {roads.map((x) =>
        Array.from({ length: 18 }, (_, i) => (
          <mesh
            key={`v-${x}-${i}`}
            position={[x, 0.035, -96 + i * 11]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.18, 4]} />
            <meshStandardMaterial color="#e8dfc1" />
          </mesh>
        ))
      )}

      {/* East-west road markings */}
      {roads.map((z) =>
        Array.from({ length: 18 }, (_, i) => (
          <mesh
            key={`h-${z}-${i}`}
            position={[-96 + i * 11, 0.035, z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[4, 0.18]} />
            <meshStandardMaterial color="#e8dfc1" />
          </mesh>
        ))
      )}
    </>
  );
}

// ------------------------------------
// Sidewalks
// ------------------------------------

function Sidewalks() {
  const roads = Array.from(
    { length: 7 },
    (_, i) => (i - 3) * ROAD_SPACING
  );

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
            <meshStandardMaterial color="#92938c" roughness={1} />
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
            <meshStandardMaterial color="#92938c" roughness={1} />
          </mesh>
        ))
      )}
    </>
  );
}

// ------------------------------------
// Buildings inside the city
// ------------------------------------

function CityBuildings() {
  const buildings = [];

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

        buildings.push({
          key: `${x}-${z}-${i}`,
          position: [
            blockX + offsetX,
            0,
            blockZ + offsetZ,
          ],
          height,
          color:
            buildingColors[
              Math.abs(x + z + i) % buildingColors.length
            ],
        });
      });
    }
  }

  return buildings.map(({ key, ...buildingProps }) => (
    <Building key={key} {...buildingProps} />
  ));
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
      {/* Four continuous perimeter walls */}
      {walls.map((wall) => (
        <mesh
          key={wall.key}
          position={wall.position}
          castShadow
          receiveShadow
        >
          <boxGeometry args={wall.size} />
          <meshStandardMaterial
            color="#46535d"
            roughness={0.9}
          />
        </mesh>
      ))}

      {/* Rooftop ledges */}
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

      {/* Four large corner buildings */}
      {[-108, 108].flatMap((x) =>
        [-108, 108].map((z) => (
          <group
            key={`corner-${x}-${z}`}
            position={[x, 0, z]}
          >
            <mesh position={[0, 11, 0]} castShadow>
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
  const roads = Array.from(
    { length: 7 },
    (_, i) => (i - 3) * ROAD_SPACING
  );

  return (
    <>
      {/* Ground */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.12, 0]}
        receiveShadow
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
          receiveShadow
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
          receiveShadow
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
