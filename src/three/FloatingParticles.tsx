import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollState';

interface BubbleItem {
  pos: THREE.Vector3;
  scale: number;
  speed: number;
  phase: number;
  sway: number;
}

interface PetalItem {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
  speed: number;
  phase: number;
  isLeaf: boolean;
}

/**
 * Floating iridescent soap bubbles, water mist particles, and delicate
 * botanical leaves & flower petals (automatically scaled for mobile performance).
 */
export function FloatingParticles() {
  const { viewport } = useThree();
  const isMobile = viewport.width < 5.2;
  const bubbleCount = isMobile ? 22 : 44;
  const petalCount = isMobile ? 8 : 16;
  const mistCount = isMobile ? 40 : 85;

  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  const petalsRef = useRef<THREE.InstancedMesh>(null);
  const mistRef = useRef<THREE.Points>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const bubbles = useMemo<BubbleItem[]>(() => {
    const items: BubbleItem[] = [];
    let seed = 3141;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 44; i++) {
      items.push({
        pos: new THREE.Vector3(
          (rand() - 0.5) * 7.8,
          (rand() - 0.5) * 5.0,
          (rand() - 0.5) * 3.5 - 0.3
        ),
        scale: 0.032 + rand() * 0.1,
        speed: 0.18 + rand() * 0.36,
        phase: rand() * Math.PI * 2,
        sway: 0.14 + rand() * 0.25,
      });
    }
    return items;
  }, []);

  const petals = useMemo<PetalItem[]>(() => {
    const items: PetalItem[] = [];
    let seed = 8888;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 16; i++) {
      items.push({
        pos: new THREE.Vector3(
          (rand() - 0.5) * 7.2,
          (rand() - 0.5) * 4.6,
          (rand() - 0.5) * 2.8 - 0.4
        ),
        rot: new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI),
        scale: 0.08 + rand() * 0.08,
        speed: 0.08 + rand() * 0.14,
        phase: rand() * Math.PI * 2,
        isLeaf: i % 2 === 0,
      });
    }
    return items;
  }, []);

  const petalGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.45, 0.35, 0, 1.0);
    shape.quadraticCurveTo(-0.45, 0.35, 0, 0);
    return new THREE.ShapeGeometry(shape, 10);
  }, []);

  const mistGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(85 * 3);
    let seed = 2718;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 85; i++) {
      positions[i * 3] = (rand() - 0.5) * 9;
      positions[i * 3 + 1] = (rand() - 0.5) * 6;
      positions[i * 3 + 2] = (rand() - 0.5) * 4;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = scrollState.progress;

    const heroWeight = 1 - THREE.MathUtils.smoothstep(p, 0.09, 0.16);
    const foamWeight =
      THREE.MathUtils.smoothstep(p, 0.21, 0.28) *
      (1 - THREE.MathUtils.smoothstep(p, 0.31, 0.36));
    const splashWeight =
      THREE.MathUtils.smoothstep(p, 0.38, 0.44) *
      (1 - THREE.MathUtils.smoothstep(p, 0.49, 0.54));
    const finalWeight = THREE.MathUtils.smoothstep(p, 0.90, 0.97);
    const bubblePresence = Math.max(0.3, heroWeight, foamWeight * 1.25, splashWeight * 1.2, finalWeight * 1.15);

    const bMesh = bubblesRef.current;
    if (bMesh) {
      for (let i = 0; i < bubbleCount; i++) {
        const b = bubbles[i];
        const yOffset = ((b.pos.y + t * b.speed + 2.6) % 5.2) - 2.6;
        const xOffset = b.pos.x + Math.sin(t * 0.8 + b.phase) * b.sway;
        dummy.position.set(xOffset, yOffset, b.pos.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(b.scale * bubblePresence);
        dummy.updateMatrix();
        bMesh.setMatrixAt(i, dummy.matrix);
      }
      bMesh.instanceMatrix.needsUpdate = true;
    }

    const pMesh = petalsRef.current;
    if (pMesh) {
      const petalPresence = Math.max(
        0.2,
        heroWeight,
        THREE.MathUtils.smoothstep(p, 0.12, 0.22) * (1 - THREE.MathUtils.smoothstep(p, 0.32, 0.38)),
        finalWeight * 1.1
      );
      for (let i = 0; i < petalCount; i++) {
        const pt = petals[i];
        const yOffset = ((pt.pos.y - t * pt.speed + 2.5) % 5.0) - 2.5;
        const xOffset = pt.pos.x + Math.sin(t * 0.5 + pt.phase) * 0.28;
        dummy.position.set(xOffset, yOffset, pt.pos.z);
        dummy.rotation.set(
          pt.rot.x + t * 0.25,
          pt.rot.y + t * 0.3,
          pt.rot.z + Math.sin(t + pt.phase) * 0.2
        );
        dummy.scale.setScalar(pt.scale * petalPresence);
        dummy.updateMatrix();
        pMesh.setMatrixAt(i, dummy.matrix);
      }
      pMesh.instanceMatrix.needsUpdate = true;
    }

    if (mistRef.current) {
      mistRef.current.rotation.y = t * 0.03;
      mistRef.current.position.y = Math.sin(t * 0.4) * 0.1;
      mistRef.current.geometry.setDrawRange(0, mistCount);
    }
  });

  return (
    <group>
      <instancedMesh ref={bubblesRef} args={[undefined, undefined, bubbleCount]}>
        <sphereGeometry args={[1, 18, 18]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          roughness={0.02}
          transmission={0.92}
          ior={1.33}
          thickness={0.08}
          iridescence={1.0}
          iridescenceIOR={1.35}
          clearcoat={1.0}
          transparent
          opacity={0.78}
        />
      </instancedMesh>

      <instancedMesh ref={petalsRef} args={[petalGeometry, undefined, petalCount]}>
        <meshStandardMaterial
          color="#A7B49A"
          roughness={0.65}
          side={THREE.DoubleSide}
          transparent
          opacity={0.72}
        />
      </instancedMesh>

      <points ref={mistRef} geometry={mistGeometry}>
        <pointsMaterial
          color="#FFFFFF"
          size={0.032}
          transparent
          opacity={0.52}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
