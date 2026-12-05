import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';

interface IngredientPreviewProps {
  type: 'aloe' | 'lavender' | 'coconut' | 'shea' | 'oil';
}

function IngredientMesh({ type }: IngredientPreviewProps) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.55;
    }
  });

  return (
    <Float speed={2.2} rotationIntensity={0.35} floatIntensity={0.55}>
      <group ref={ref}>
        {type === 'aloe' && (
          <group rotation={[0.2, 0, -0.25]}>
            <mesh castShadow>
              <coneGeometry args={[0.42, 1.55, 16]} />
              <meshPhysicalMaterial color="#68765A" roughness={0.32} clearcoat={0.45} />
            </mesh>
            <mesh position={[0.24, -0.22, 0.08]} rotation={[0, 0, -0.4]}>
              <coneGeometry args={[0.26, 1.05, 14]} />
              <meshPhysicalMaterial color="#839472" roughness={0.35} clearcoat={0.4} />
            </mesh>
          </group>
        )}

        {type === 'lavender' && (
          <group rotation={[0.15, 0, 0.2]}>
            <mesh position={[0, -0.35, 0]}>
              <cylinderGeometry args={[0.035, 0.045, 1.2, 10]} />
              <meshStandardMaterial color="#68765A" roughness={0.7} />
            </mesh>
            {[0, 0.18, 0.34, 0.48, 0.62].map((y, idx) => (
              <mesh
                key={y}
                position={[idx % 2 === 0 ? 0.09 : -0.09, y, 0]}
                scale={[0.14, 0.2, 0.14]}
              >
                <dodecahedronGeometry args={[1, 0]} />
                <meshPhysicalMaterial color="#9E8FB2" roughness={0.45} sheen={0.6} />
              </mesh>
            ))}
          </group>
        )}

        {type === 'coconut' && (
          <group>
            <mesh>
              <sphereGeometry args={[0.62, 24, 24]} />
              <meshPhysicalMaterial color="#7C5E48" roughness={0.82} />
            </mesh>
            <mesh position={[0.18, 0.12, 0.28]} scale={0.82}>
              <sphereGeometry args={[0.52, 24, 24]} />
              <meshPhysicalMaterial color="#FAF7F2" roughness={0.28} clearcoat={0.3} />
            </mesh>
          </group>
        )}

        {type === 'shea' && (
          <group>
            <mesh scale={[1.05, 0.86, 1.05]}>
              <sphereGeometry args={[0.64, 28, 28]} />
              <meshPhysicalMaterial
                color="#F5EBD8"
                roughness={0.26}
                sheen={0.8}
                sheenColor="#FFFFFF"
                clearcoat={0.25}
              />
            </mesh>
            <mesh position={[0.35, 0.32, 0.25]} scale={0.42}>
              <sphereGeometry args={[0.5, 20, 20]} />
              <meshPhysicalMaterial color="#E8DCC8" roughness={0.32} />
            </mesh>
          </group>
        )}

        {type === 'oil' && (
          <group>
            <mesh position={[0, -0.15, 0]}>
              <sphereGeometry args={[0.52, 28, 28]} />
              <meshPhysicalMaterial
                color="#D4AF6A"
                roughness={0.04}
                transmission={0.82}
                ior={1.47}
                thickness={0.7}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0, 0.35, 0]}>
              <coneGeometry args={[0.42, 0.72, 24]} />
              <meshPhysicalMaterial
                color="#D4AF6A"
                roughness={0.04}
                transmission={0.82}
                ior={1.47}
                thickness={0.5}
                clearcoat={1}
              />
            </mesh>
          </group>
        )}
      </group>
    </Float>
  );
}

export function Ingredient3DIcon({ type }: IngredientPreviewProps) {
  return (
    <div style={{ width: '100%', height: '150px', pointerEvents: 'none' }}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.1, 3.2], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.85} color="#FFFDF8" />
        <directionalLight position={[3, 4, 4]} intensity={1.35} color="#FFF6E6" />
        <directionalLight position={[-3, -2, 2]} intensity={0.55} color="#B8DDE0" />
        <Suspense fallback={null}>
          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2}
              color="#FFF9EE"
              scale={[6, 4, 1]}
              position={[0, 4, 2]}
              target={[0, 0, 0]}
            />
          </Environment>
          <IngredientMesh type={type} />
        </Suspense>
      </Canvas>
    </div>
  );
}
