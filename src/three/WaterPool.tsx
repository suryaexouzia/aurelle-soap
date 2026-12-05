import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { scrollState } from '../state/scrollState';

const DROPLET_COUNT = 110;

interface DropletData {
  origin: THREE.Vector3;
  velocity: THREE.Vector3;
  scale: number;
  delay: number;
}

const waterVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uImpact;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWaveHeight;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float dist = length(pos.xz);

    float ambientWave = sin(pos.x * 2.2 + uTime * 1.4) * 0.018
                      + cos(pos.z * 2.6 - uTime * 1.1) * 0.018;

    float rippleRadius = uImpact * 7.0;
    float ringDist = dist - rippleRadius;
    float ripple1 = exp(-ringDist * ringDist * 2.8) * sin(ringDist * 11.0) * 0.16 * (1.0 - smoothstep(0.55, 1.0, uImpact));

    float rippleRadius2 = max(0.0, uImpact - 0.14) * 5.6;
    float ringDist2 = dist - rippleRadius2;
    float ripple2 = exp(-ringDist2 * ringDist2 * 3.6) * sin(ringDist2 * 13.0) * 0.09 * (1.0 - smoothstep(0.6, 1.0, uImpact));

    float totalHeight = ambientWave + (uImpact > 0.001 ? (ripple1 + ripple2) : 0.0);
    pos.y += totalHeight;
    vWaveHeight = totalHeight;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const waterFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWaveHeight;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float radial = length(centered);

    vec3 dx = dFdx(vWorldPos);
    vec3 dy = dFdy(vWorldPos);
    vec3 normal = normalize(cross(dy, dx));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);

    vec3 deepAqua = vec3(0.46, 0.78, 0.86);
    vec3 shallowAqua = vec3(0.80, 0.94, 0.97);
    vec3 highlight = vec3(1.0, 1.0, 1.0);

    vec3 lightDir = normalize(vec3(0.35, 0.88, 0.4));
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 52.0);

    float caustic = sin(vWorldPos.x * 3.6 + uTime * 1.6) * cos(vWorldPos.z * 3.6 - uTime * 1.3);
    vec3 baseColor = mix(shallowAqua, deepAqua, smoothstep(0.0, 0.9, radial));
    baseColor += caustic * 0.035;
    baseColor = mix(baseColor, highlight, fresnel * 0.65 + spec * 0.9);
    baseColor += smoothstep(0.03, 0.13, vWaveHeight) * 0.25;

    float alpha = (1.0 - smoothstep(0.55, 0.98, radial)) * uOpacity * 0.88;
    gl_FragColor = vec4(baseColor, alpha);
  }
`;

/**
 * Crystal-clear animated water pool with expanding concentric ripples,
 * 3D parabolic splash droplets, and underwater light rays during Stage 4.
 */
export function WaterPool() {
  const poolRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);
  const raysRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const initialUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uImpact: { value: 0 },
    }),
    []
  );

  const droplets = useMemo<DropletData[]>(() => {
    const list: DropletData[] = [];
    let seed = 777;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < DROPLET_COUNT; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 0.12 + rand() * 0.78;
      const speedOut = 1.5 + rand() * 2.8;
      const speedUp = 2.8 + rand() * 3.6;

      list.push({
        origin: new THREE.Vector3(Math.cos(angle) * radius, -0.78, Math.sin(angle) * radius),
        velocity: new THREE.Vector3(
          Math.cos(angle) * speedOut,
          speedUp,
          Math.sin(angle) * speedOut
        ),
        scale: 0.025 + rand() * 0.055,
        delay: rand() * 0.022,
      });
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    const p = scrollState.progress;
    const t = clock.getElapsedTime();

    // Water pool visible across Stage 2 -> Stage 5 (0.20 .. 0.56)
    const poolIn = THREE.MathUtils.smoothstep(p, 0.20, 0.26);
    const poolOut = 1 - THREE.MathUtils.smoothstep(p, 0.51, 0.57);
    const poolOpacity = poolIn * poolOut;

    // Pool rises slightly during Stage 4 Underwater (0.35 -> 0.45) so soap is submerged beneath it
    const underwaterShift =
      THREE.MathUtils.smoothstep(p, 0.34, 0.40) *
      (1 - THREE.MathUtils.smoothstep(p, 0.45, 0.51));
    const poolY = THREE.MathUtils.lerp(-0.85, 0.35, underwaterShift);

    // Impact happens at p = 0.285
    const impactProgress = THREE.MathUtils.clamp((p - 0.28) / 0.10, 0, 1);

    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = t;
      materialRef.current.uniforms.uOpacity.value = poolOpacity;
      materialRef.current.uniforms.uImpact.value = impactProgress;
    }

    if (poolRef.current) {
      poolRef.current.visible = poolOpacity > 0.005;
      poolRef.current.position.y = poolY;
    }

    // Underwater volumetric light rays in Stage 4
    if (raysRef.current) {
      raysRef.current.visible = underwaterShift > 0.05;
      raysRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = underwaterShift * (0.14 + Math.sin(t * 1.2 + idx) * 0.04);
      });
    }

    // Update splash droplets
    const dMesh = dropletsRef.current;
    if (dMesh) {
      if (impactProgress <= 0.001 || impactProgress >= 0.99 || poolOpacity <= 0.01) {
        dMesh.visible = false;
      } else {
        dMesh.visible = true;
        const gravity = 8.4;

        for (let i = 0; i < DROPLET_COUNT; i++) {
          const d = droplets[i];
          const localT = Math.max(0, impactProgress - d.delay) * 1.12;
          const x = d.origin.x + d.velocity.x * localT;
          const y = d.origin.y + d.velocity.y * localT - 0.5 * gravity * localT * localT;
          const z = d.origin.z + d.velocity.z * localT;

          const aboveWater = y > -0.88 ? 1 : 0;
          const fade = (1 - THREE.MathUtils.smoothstep(impactProgress, 0.65, 0.98)) * aboveWater;

          dummy.position.set(x, y, z);
          const s = d.scale * fade;
          dummy.scale.set(s, s * 1.35, s);
          dummy.updateMatrix();
          dMesh.setMatrixAt(i, dummy.matrix);
        }
        dMesh.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      <mesh
        ref={poolRef}
        position={[0, -0.85, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <planeGeometry args={[15, 15, 128, 128]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={waterVertexShader}
          fragmentShader={waterFragmentShader}
          uniforms={initialUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Underwater Light Rays (Stage 4) */}
      <group ref={raysRef} visible={false}>
        {[-1.4, -0.45, 0.5, 1.45].map((xPos, idx) => (
          <mesh
            key={xPos}
            position={[xPos, -0.15, -0.8]}
            rotation={[0, 0, -0.18 + idx * 0.06]}
          >
            <planeGeometry args={[0.55, 4.8]} />
            <meshBasicMaterial
              color="#E6FAFC"
              transparent
              opacity={0.14}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      <instancedMesh ref={dropletsRef} args={[undefined, undefined, DROPLET_COUNT]} visible={false}>
        <sphereGeometry args={[1, 14, 14]} />
        <meshPhysicalMaterial
          color="#ECFAFD"
          roughness={0.04}
          metalness={0.0}
          transmission={0.88}
          ior={1.333}
          thickness={0.4}
          clearcoat={1}
        />
      </instancedMesh>
    </group>
  );
}
