
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const ROAD_SPACING = 32;
const ROAD_LIMIT = 106;

const CAR_LENGTH = 2.8;
const CAR_WIDTH = 1.4;
const SAFE_GAP = 5;
const INTERSECTION_GAP = 5.5;

const ROADS = Array.from(
  { length: 7 },
  (_, i) => (i - 3) * ROAD_SPACING
);

function createTraffic() {
  const cars = [];
  let id = 0;

  ROADS.forEach((road) => {
    [1, -1].forEach((direction) => {
      const lane = road + (direction === 1 ? -2.2 : 2.2);

      cars.push({
        id: id++,
        axis: 'x',
        lane,
        coordinate: direction === 1 ? -55 : 55,
        direction,
        speed: 5.5,
        color: direction === 1 ? '#c94c45' : '#477ca8',
      });

      cars.push({
        id: id++,
        axis: 'z',
        lane,
        coordinate: direction === 1 ? -55 : 55,
        direction,
        speed: 5.5,
        color: direction === 1 ? '#4d936b' : '#e0c15b',
      });
    });
  });

  return cars;
}

const CAR_DATA = createTraffic();

function CarModel({ color }) {
  return (
    <group>
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[CAR_LENGTH, 0.8, CAR_WIDTH]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[-0.1, 1.2, 0]}>
        <boxGeometry args={[1.5, 0.55, 1.15]} />
        <meshStandardMaterial color="#303c48" />
      </mesh>

      {[-0.45, 0.45].map((z) => (
        <mesh key={z} position={[1.42, 0.65, z]}>
          <boxGeometry args={[0.08, 0.2, 0.22]} />
          <meshStandardMaterial
            color="#fff4bd"
            emissive="#ffe18a"
            emissiveIntensity={0.6}
          />
        </mesh>
      ))}

      {[-0.85, 0.85].map((x) =>
        [-0.78, 0.78].map((z) => (
          <mesh
            key={`${x}-${z}`}
            position={[x, 0.3, z]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.3, 0.3, 0.16, 12]} />
            <meshStandardMaterial color="#17191c" />
          </mesh>
        ))
      )}
    </group>
  );
}

function getCoordinate(position, axis) {
  return axis === 'x' ? position.x : position.z;
}

function getLateral(position, axis) {
  return axis === 'x' ? position.z : position.x;
}

// Find the distance at which a car must stop
// to avoid a collision at an intersection.
function getIntersectionStopDistance(data, coordinate, positions) {
  let nearestStopDistance = Infinity;

  if (data.axis === 'z') {
    // Vertical cars yield to horizontal traffic.
    CAR_DATA.forEach((other, index) => {
      if (other.axis !== 'x') return;

      const otherPosition = positions[index];
      if (!otherPosition) return;

      const distanceToIntersection =
        (other.lane - coordinate) * data.direction;

      if (
        distanceToIntersection <= 0 ||
        distanceToIntersection > 16
      ) {
        return;
      }

      // Is the horizontal car approaching or occupying
      // the crossing point?
      const horizontalDistance =
        (data.lane - otherPosition.x) * other.direction;

      const horizontalConflict =
        horizontalDistance >= -5 &&
        horizontalDistance <= 16;

      if (horizontalConflict) {
        nearestStopDistance = Math.min(
          nearestStopDistance,
          distanceToIntersection - INTERSECTION_GAP
        );
      }
    });
  } else {
    // Horizontal cars yield only if a vertical car
    // is already occupying the intersection.
    CAR_DATA.forEach((other, index) => {
      if (other.axis !== 'z') return;

      const otherPosition = positions[index];
      if (!otherPosition) return;

      const distanceToIntersection =
        (other.lane - coordinate) * data.direction;

      if (
        distanceToIntersection <= 0 ||
        distanceToIntersection > 12
      ) {
        return;
      }

      const verticalCarInside =
        Math.abs(otherPosition.z - data.lane) < 5 &&
        Math.abs(otherPosition.x - other.lane) < 5;

      if (verticalCarInside) {
        nearestStopDistance = Math.min(
          nearestStopDistance,
          distanceToIntersection - INTERSECTION_GAP
        );
      }
    });
  }

  return nearestStopDistance;
}

export default function Traffic({ playerRef }) {
  const carRefs = useRef([]);
  const speeds = useRef(CAR_DATA.map(() => 0));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.035);

    const positions = CAR_DATA.map((data, index) => {
      const car = carRefs.current[index];

      return car
        ? {
            x: car.position.x,
            z: car.position.z,
          }
        : null;
    });

// Share current traffic positions with the player and NPCs.
if (playerRef?.current) {
  playerRef.current.userData.trafficCars = CAR_DATA.map(
    (data, index) => {
      const position = positions[index];

      return position
        ? {
            axis: data.axis,
            x: position.x,
            z: position.z,
          }
        : null;
    }
  );
}

    const nextSpeeds = [...speeds.current];
    const desiredSpeeds = [];

    // Calculate desired speed for every car.
    CAR_DATA.forEach((data, index) => {
      const position = positions[index];

      if (!position) {
        desiredSpeeds[index] = 0;
        return;
      }

      const coordinate = getCoordinate(position, data.axis);
      let targetSpeed = data.speed;

      // Avoid the player if they are directly ahead.
      if (playerRef?.current) {
        const playerPosition = playerRef.current.position;

        const playerCoordinate = getCoordinate(
          playerPosition,
          data.axis
        );

        const playerLateral = getLateral(
          playerPosition,
          data.axis
        );

        const lateralDistance = Math.abs(
          playerLateral - data.lane
        );

        const distanceAhead =
          (playerCoordinate - coordinate) * data.direction;

        if (
          lateralDistance < 2.3 &&
          distanceAhead > 0 &&
          distanceAhead < 18
        ) {
          const stoppingDistance = 5.5 + CAR_LENGTH / 2;

          targetSpeed = Math.min(
            targetSpeed,
            data.speed * Math.max(
              0,
              (distanceAhead - stoppingDistance) / 12
            )
          );
        }
      }

      // Same-lane car following.
      let nearestDistance = Infinity;

      CAR_DATA.forEach((other, otherIndex) => {
        if (otherIndex === index) return;

        if (
          other.axis !== data.axis ||
          other.direction !== data.direction ||
          Math.abs(other.lane - data.lane) > 0.01
        ) {
          return;
        }

        const otherPosition = positions[otherIndex];
        if (!otherPosition) return;

        const otherCoordinate = getCoordinate(
          otherPosition,
          data.axis
        );

        const distance =
          (otherCoordinate - coordinate) * data.direction;

        if (distance > 0 && distance < nearestDistance) {
          nearestDistance = distance;
        }
      });

      if (nearestDistance !== Infinity) {
        const safeDistance = CAR_LENGTH + SAFE_GAP;

        targetSpeed = Math.min(
          targetSpeed,
          data.speed * Math.max(
            0,
            (nearestDistance - safeDistance) / 12
          )
        );
      }

      // Intersection safety.
      const intersectionDistance =
        getIntersectionStopDistance(
          data,
          coordinate,
          positions
        );

      if (intersectionDistance !== Infinity) {
        targetSpeed = Math.min(
          targetSpeed,
          data.speed * Math.max(
            0,
            intersectionDistance / 10
          )
        );
      }

      desiredSpeeds[index] = targetSpeed;
    });

    // Smooth acceleration and braking.
    CAR_DATA.forEach((data, index) => {
      const target = desiredSpeeds[index] ?? 0;
      const rate = target < speeds.current[index] ? 14 : 2;

      nextSpeeds[index] +=
        (target - speeds.current[index]) *
        Math.min(1, rate * dt);
    });

    // Apply movement with hard collision checks.
    CAR_DATA.forEach((data, index) => {
      const car = carRefs.current[index];
      const position = positions[index];

      if (!car || !position) return;

      const coordinate = getCoordinate(position, data.axis);

      let movement =
        nextSpeeds[index] * data.direction * dt;

      // Prevent same-lane collisions.
      let nearestDistance = Infinity;

      CAR_DATA.forEach((other, otherIndex) => {
        if (index === otherIndex) return;

        if (
          other.axis !== data.axis ||
          other.direction !== data.direction ||
          Math.abs(other.lane - data.lane) > 0.01
        ) {
          return;
        }

        const otherPosition = positions[otherIndex];
        if (!otherPosition) return;

        const otherCoordinate = getCoordinate(
          otherPosition,
          data.axis
        );

        const distance =
          (otherCoordinate - coordinate) * data.direction;

        if (distance > 0 && distance < nearestDistance) {
          nearestDistance = distance;
        }
      });

      if (nearestDistance !== Infinity) {
        const maximumTravel = Math.max(
          0,
          nearestDistance - CAR_LENGTH - SAFE_GAP
        );

        if (Math.abs(movement) > maximumTravel) {
          movement = maximumTravel * data.direction;
          nextSpeeds[index] = 0;
        }
      }

      // Hard intersection stop: do not allow a car
      // to cross the stop line while another car conflicts.
      const intersectionDistance =
        getIntersectionStopDistance(
          data,
          coordinate,
          positions
        );

      if (intersectionDistance !== Infinity) {
        const maximumTravel = Math.max(
          0,
          intersectionDistance - INTERSECTION_GAP
        );

        if (Math.abs(movement) > maximumTravel) {
          movement = maximumTravel * data.direction;
          nextSpeeds[index] = 0;
        }
      }

      let nextCoordinate = coordinate + movement;

      // Recycle cars at the road boundary.
      if (nextCoordinate > ROAD_LIMIT) {
        nextCoordinate = -ROAD_LIMIT;
      } else if (nextCoordinate < -ROAD_LIMIT) {
        nextCoordinate = ROAD_LIMIT;
      }

      if (data.axis === 'x') {
        car.position.x = nextCoordinate;
      } else {
        car.position.z = nextCoordinate;
      }
    });

    speeds.current = nextSpeeds;
  });

  return (
    <>
      {CAR_DATA.map((data, index) => (
        <group
          key={data.id}
          ref={(node) => {
            carRefs.current[index] = node;
          }}
          position={[
            data.axis === 'x' ? data.coordinate : data.lane,
            0,
            data.axis === 'x' ? data.lane : data.coordinate,
          ]}
          rotation={[
            0,
            data.axis === 'z'
              ? data.direction === 1
                ? -Math.PI / 2
                : Math.PI / 2
              : data.direction === 1
                ? 0
                : Math.PI,
            0,
          ]}
        >
          <CarModel color={data.color} />
        </group>
      ))}
    </>
  );
}
