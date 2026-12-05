import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollState';

interface FoamNode {
  basePos: THREE.Vector3;
  maxScale: number;
  appearThreshold: number;
  wobbleSpeed: number;
  wobblePhase: number;
  spreadDir: THREE.Vector3;
}

const MAX_FOAM_COUNT = 220;

/**
 * Rich, silky white foam explosion that blooms around the soap and expands
 * naturally across the water surface during Stage 5 (0.45 -> 0.57),
 * before clearing for the WOW product reveal.
 */
export function FoamCluster() {
  const { viewport } = useThree();
  const isMobile = viewport.width < 5.2;
  const activeCount = isMobile ? 125 : MAX_FOAM_COUNT;

  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const nodes = useMemo<FoamNode[]>(() => {
    const items: FoamNode[] = [];
    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < MAX_FOAM_COUNT; i++) {
      const angle = rand() * Math.PI * 2;
      const isWideSpread = i > MAX_FOAM_COUNT * 0.55;
      const ringBias = isWideSpread ? 0.9 + rand() * 1.6 : 0.35 + rand() * 0.7;
      const bx = Math.cos(angle) * 1.2 * ringBias + (rand() - 0.5) * 0.35;
      const by = isWideSpread
        ? -0.35 + (rand() - 0.5) * 0.55
        : Math.sin(angle) * 0.72 * ringBias + (rand() - 0.5) * 0.35;
      const bz = (rand() - 0.5) * (isWideSpread ? 1.4 : 0.75);

      items.push({
        basePos: new THREE.Vector3(bx, by, bz),
        maxScale: isWideSpread ? 0.14 + rand() * 0.28 : 0.1 + rand() * 0.24,
        appearThreshold: rand() * 0.5,
        wobbleSpeed: 1.0 + rand() * 1.6,
        wobblePhase: rand() * Math.PI * 2,
        spreadDir: new THREE.Vector3(
          Math.cos(angle) * (0.2 + rand() * 0.4),
          0.12 + rand() * 0.25,
          Math.sin(angle) * (0.2 + rand() * 0.4)
        ),
      });
    }
    return items;
  }, []);

  useFrame(({ clock }) => {
    const mesh = instancedRef.current;
    if (!mesh) return;

    const p = scrollState.progress;
    // Stage 5: Foam explosion ramps up 0.44 -> 0.51, expands & clears 0.53 -> 0.58
    const fadeIn = THREE.MathUtils.smoothstep(p, 0.43, 0.50);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.53, 0.585);
    const foamIntensity = fadeIn * fadeOut;

    if (foamIntensity <= 0.002) {
      mesh.visible = false;
      return;
    }

    mesh.visible = true;
    mesh.count = activeCount;
    const t = clock.getElapsedTime();

    for (let i = 0; i < activeCount; i++) {
      const node = nodes[i];
      const localGrowth = THREE.MathUtils.clamp(
        (foamIntensity - node.appearThreshold * 0.4) / 0.6,
        0,
        1
      );
      const easedScale =
        node.maxScale *
        (localGrowth * localGrowth * (3 - 2 * localGrowth)) *
        (0.92 + Math.sin(t * node.wobbleSpeed + node.wobblePhase) * 0.08);

      const expand = (1 - fadeOut) * 0.65;
      dummy.position.set(
        node.basePos.x + Math.sin(t * 0.8 + node.wobblePhase) * 0.05 + node.spreadDir.x * expand,
        node.basePos.y + Math.cos(t * 1.0 + node.wobblePhase) * 0.05 + node.spreadDir.y * expand,
        node.basePos.z + Math.sin(t * 0.7 + node.wobblePhase) * 0.04 + node.spreadDir.z * expand
      );
      dummy.scale.setScalar(Math.max(0.0001, easedScale));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={instancedRef} args={[undefined, undefined, MAX_FOAM_COUNT]} visible={false}>
      <sphereGeometry args={[1, 20, 20]} />
      <meshPhysicalMaterial
        color="#FFFFFF"
        roughness={0.22}
        metalness={0.0}
        sheen={0.9}
        sheenRoughness={0.25}
        sheenColor="#FFFDF8"
        clearcoat={0.55}
        clearcoatRoughness={0.14}
      />
    </instancedMesh>
  );
}
