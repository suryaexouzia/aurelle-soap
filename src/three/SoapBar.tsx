import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createSoapBumpTexture, createSoapColorTexture } from './textures';
import { scrollState } from '../state/scrollState';

/**
 * Creates a sculpted luxury soap bar geometry with smooth rounded edges
 * and planar-mapped UVs so the engraved AURELLE logo sits cleanly in the center.
 */
function createLuxurySoapGeometry(): THREE.BufferGeometry {
  const width = 2.15;
  const height = 1.3;
  const radius = 0.38;

  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.22,
    bevelSegments: 18,
    curveSegments: 28,
  });

  geo.center();
  geo.computeBoundingBox();
  const bbox = geo.boundingBox!;
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;

  const maxZ = bbox.max.z;
  const sizeX = bbox.max.x - bbox.min.x;
  const sizeY = bbox.max.y - bbox.min.y;

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const nz = norm.getZ(i);

    if (nz > 0.65 && pz > maxZ - 0.14) {
      const u = (px - bbox.min.x) / sizeX;
      const v = (py - bbox.min.y) / sizeY;
      uv.setXY(i, u, v);
    } else {
      const u = 0.03 + ((px - bbox.min.x) / sizeX) * 0.14;
      const v = 0.03 + ((py - bbox.min.y) / sizeY) * 0.14;
      uv.setXY(i, u, v);
    }
  }

  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

const SURFACE_DROPLET_COUNT = 30;

interface SurfaceDroplet {
  pos: THREE.Vector3;
  scale: number;
  slideSpeed: number;
  phase: number;
}

interface SoapBarProps {
  tintColor?: string;
  showWetnessFromScroll?: boolean;
}

export function SoapBar({
  tintColor = '#FFFDF8',
  showWetnessFromScroll = true,
}: SoapBarProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geometry = useMemo(() => createLuxurySoapGeometry(), []);
  const colorMap = useMemo(() => createSoapColorTexture(), []);
  const bumpMap = useMemo(() => createSoapBumpTexture(), []);

  const surfaceDroplets = useMemo<SurfaceDroplet[]>(() => {
    const list: SurfaceDroplet[] = [];
    let seed = 5150;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < SURFACE_DROPLET_COUNT; i++) {
      const front = i % 2 === 0 ? 1 : -1;
      list.push({
        pos: new THREE.Vector3(
          (rand() - 0.5) * 1.7,
          (rand() - 0.25) * 0.95,
          front * (0.45 + rand() * 0.02)
        ),
        scale: 0.018 + rand() * 0.028,
        slideSpeed: 0.06 + rand() * 0.09,
        phase: rand() * 10,
      });
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    if (!materialRef.current) return;
    if (!showWetnessFromScroll) return;

    const p = scrollState.progress;
    const t = clock.getElapsedTime();
    // Wetness ramps up at water impact (p ~ 0.27) and stays fresh & glossy through reveal
    const wetness = THREE.MathUtils.smoothstep(p, 0.26, 0.34);
    materialRef.current.clearcoat = THREE.MathUtils.lerp(0.28, 0.95, wetness);
    materialRef.current.clearcoatRoughness = THREE.MathUtils.lerp(0.22, 0.05, wetness);
    materialRef.current.roughness = THREE.MathUtils.lerp(0.26, 0.12, wetness);

    // Water droplets slide gently down the soap surface during & after the WOW reveal
    if (dropletsRef.current) {
      const dropVis =
        THREE.MathUtils.smoothstep(p, 0.53, 0.59) *
        (1 - THREE.MathUtils.smoothstep(p, 0.72, 0.78));
      dropletsRef.current.visible = dropVis > 0.02;
      if (dropletsRef.current.visible) {
        for (let i = 0; i < SURFACE_DROPLET_COUNT; i++) {
          const d = surfaceDroplets[i];
          const slideY = d.pos.y - ((t * d.slideSpeed + d.phase) % 0.65);
          dummy.position.set(d.pos.x, slideY, d.pos.z);
          dummy.scale.set(
            d.scale * dropVis,
            d.scale * 1.35 * dropVis,
            d.scale * 0.65 * dropVis
          );
          dummy.updateMatrix();
          dropletsRef.current.setMatrixAt(i, dummy.matrix);
        }
        dropletsRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          ref={materialRef}
          map={colorMap}
          bumpMap={bumpMap}
          bumpScale={0.058}
          color={tintColor}
          roughness={0.26}
          metalness={0.0}
          sheen={0.75}
          sheenRoughness={0.35}
          sheenColor="#FCE8E9"
          clearcoat={0.28}
          clearcoatRoughness={0.22}
          ior={1.46}
          reflectivity={0.55}
        />
      </mesh>

      {showWetnessFromScroll && (
        <instancedMesh
          ref={dropletsRef}
          args={[undefined, undefined, SURFACE_DROPLET_COUNT]}
          visible={false}
        >
          <sphereGeometry args={[1, 12, 12]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.02}
            transmission={0.94}
            ior={1.333}
            thickness={0.14}
            clearcoat={1}
          />
        </instancedMesh>
      )}
    </group>
  );
}
