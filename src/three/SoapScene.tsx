import { Component, type ReactNode, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { SoapBar } from './SoapBar';
import { FoamCluster } from './FoamCluster';
import { WaterPool } from './WaterPool';
import { FloatingParticles } from './FloatingParticles';
import { scrollState } from '../state/scrollState';

function smoothStepRange(p: number, start: number, end: number): number {
  return THREE.MathUtils.smoothstep(p, start, end);
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <div className="webgl-fallback-bar">AURELLE</div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SoapChoreography() {
  const groupRef = useRef<THREE.Group>(null);
  const goldenBacklightRef = useRef<THREE.PointLight>(null);
  const introScale = useRef(0.68);
  const { viewport, camera } = useThree();

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const p = scrollState.progress;
    const t = clock.getElapsedTime();
    const isMobile = viewport.width < 5.2;
    const baseScale = isMobile ? 0.68 : 1.04;
    const motionMult = scrollState.reducedMotion ? 0.15 : 1.0;

    // Smooth initial fade/scale-up entrance
    introScale.current = THREE.MathUtils.lerp(
      introScale.current,
      1.0,
      1 - Math.exp(-3.2 * delta)
    );

    // Stage weights
    const wZoomClose = smoothStepRange(p, 0.08, 0.16);
    const wFall = smoothStepRange(p, 0.18, 0.285);
    const wUnderwater = smoothStepRange(p, 0.34, 0.42);
    const wFoamSurface = smoothStepRange(p, 0.44, 0.51);
    const wWowReveal = smoothStepRange(p, 0.54, 0.61);
    const wIngredients = smoothStepRange(p, 0.66, 0.72);
    const wStory = smoothStepRange(p, 0.75, 0.80);
    const wCollectionHide = smoothStepRange(p, 0.83, 0.87);
    const wFinal = smoothStepRange(p, 0.94, 0.98);

    // X Position
    let targetX = 0;
    targetX = THREE.MathUtils.lerp(targetX, isMobile ? 0 : -1.65, wIngredients);
    targetX = THREE.MathUtils.lerp(targetX, isMobile ? 0 : 1.65, wStory);
    targetX = THREE.MathUtils.lerp(targetX, 0, wFinal);

    // Y Position
    const floatY = Math.sin(t * 1.15) * 0.075 * motionMult;
    let targetY = -0.02 + floatY;
    // Stage 1 close-up
    targetY = THREE.MathUtils.lerp(targetY, 0.02 + floatY * 0.6, wZoomClose);
    // Stage 2 -> 3 falling into water surface (y = -0.78)
    const fallCurve = wFall * wFall;
    targetY = THREE.MathUtils.lerp(targetY, -0.76, fallCurve);
    // Stage 4 underwater sway
    targetY = THREE.MathUtils.lerp(targetY, -0.82 + Math.sin(t * 0.9) * 0.06, wUnderwater);
    // Stage 5 foam surface
    targetY = THREE.MathUtils.lerp(targetY, -0.15 + floatY * 0.6, wFoamSurface);
    // WOW Reveal: rises proudly above the water in close-up
    targetY = THREE.MathUtils.lerp(targetY, 0.04 + floatY * 0.5, wWowReveal);
    // Ingredients & Story
    targetY = THREE.MathUtils.lerp(targetY, (isMobile ? 0.72 : 0.06) + floatY, wIngredients);
    targetY = THREE.MathUtils.lerp(targetY, (isMobile ? 0.72 : 0.04) + floatY, wStory);
    // Lift aside during Collection & Interactive Showcase
    targetY = THREE.MathUtils.lerp(targetY, 3.6, wCollectionHide * (1 - wFinal));
    // Final centered float
    targetY = THREE.MathUtils.lerp(targetY, 0.06 + floatY, wFinal);

    // Scale
    let targetScale = 1.08;
    targetScale = THREE.MathUtils.lerp(targetScale, 1.28, wZoomClose);
    targetScale = THREE.MathUtils.lerp(targetScale, 1.0, wFall);
    targetScale = THREE.MathUtils.lerp(targetScale, 0.95, wUnderwater);
    targetScale = THREE.MathUtils.lerp(targetScale, 1.06, wFoamSurface);
    targetScale = THREE.MathUtils.lerp(targetScale, 1.24, wWowReveal);
    targetScale = THREE.MathUtils.lerp(targetScale, 0.84, wIngredients);
    targetScale = THREE.MathUtils.lerp(targetScale, 0.96, wStory);
    targetScale = THREE.MathUtils.lerp(targetScale, 0.4, wCollectionHide * (1 - wFinal));
    targetScale = THREE.MathUtils.lerp(targetScale, 1.08, wFinal);

    // Camera subtle follow & zoom
    const camZ = THREE.MathUtils.lerp(5.5, 4.75, wZoomClose * (1 - wFall));
    const camY = THREE.MathUtils.lerp(0.18, -0.22, wFall * (1 - wWowReveal));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, 1 - Math.exp(-4 * delta));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, 1 - Math.exp(-4 * delta));

    // Rotations + Mouse 3D Parallax
    const parallaxX = scrollState.mouseY * 0.16 * motionMult;
    const parallaxY = scrollState.mouseX * 0.22 * motionMult;

    let targetRotX = -0.18 + Math.cos(t * 0.7) * 0.05 * motionMult + parallaxX;
    let targetRotY = Math.sin(t * 0.5) * 0.22 * motionMult + parallaxY;
    let targetRotZ = Math.sin(t * 0.4) * 0.03 * motionMult;

    // Stage 1: face embossed AURELLE logo clearly toward viewer
    targetRotX = THREE.MathUtils.lerp(targetRotX, -0.1 + parallaxX, wZoomClose);
    targetRotY = THREE.MathUtils.lerp(targetRotY, 0.08 + Math.sin(t * 0.4) * 0.12 + parallaxY, wZoomClose);

    // Stage 2: tilt & rotate naturally while falling
    targetRotX = THREE.MathUtils.lerp(targetRotX, 0.48, wFall);
    targetRotZ = THREE.MathUtils.lerp(targetRotZ, -0.32, wFall);
    targetRotY = THREE.MathUtils.lerp(targetRotY, 0.85, wFall);

    // Stage 4: graceful underwater drift
    targetRotX = THREE.MathUtils.lerp(targetRotX, -0.22 + Math.sin(t * 0.6) * 0.08, wUnderwater);
    targetRotY = THREE.MathUtils.lerp(targetRotY, -0.25 + Math.cos(t * 0.5) * 0.12, wUnderwater);
    targetRotZ = THREE.MathUtils.lerp(targetRotZ, 0.08, wUnderwater);

    // WOW Reveal: crisp close-up showing embossed logo
    targetRotX = THREE.MathUtils.lerp(targetRotX, -0.12 + parallaxX, wWowReveal);
    targetRotY = THREE.MathUtils.lerp(targetRotY, Math.sin(t * 0.45) * 0.14 + parallaxY, wWowReveal);
    targetRotZ = THREE.MathUtils.lerp(targetRotZ, 0, wWowReveal);

    // Final section
    targetRotX = THREE.MathUtils.lerp(targetRotX, -0.16 + parallaxX, wFinal);
    targetRotY = THREE.MathUtils.lerp(targetRotY, Math.sin(t * 0.45) * 0.24 + parallaxY, wFinal);

    const damp = 1 - Math.exp(-6.5 * delta);
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, damp);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damp);

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, damp);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, damp);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, damp);

    const finalScale = targetScale * baseScale * introScale.current;
    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, finalScale, damp));

    // Golden sunlight glow behind product during WOW reveal & Final section
    if (goldenBacklightRef.current) {
      const glowStrength = Math.max(
        wWowReveal * (1 - wIngredients),
        wFinal
      );
      goldenBacklightRef.current.intensity = THREE.MathUtils.lerp(0.5, 4.2, glowStrength);
    }
  });

  return (
    <group ref={groupRef}>
      <pointLight
        ref={goldenBacklightRef}
        position={[0, 0.4, -2.2]}
        color="#F6D89C"
        intensity={0.6}
        distance={8}
      />
      <SoapBar />
      <FoamCluster />
    </group>
  );
}

export function SoapScene() {
  return (
    <div className="canvas-wrapper" aria-hidden="true">
      <WebGLErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.18, 5.5], fov: 38, near: 0.1, far: 50 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          {/* Bright Luxury Creamy Studio Lighting */}
          <ambientLight intensity={0.95} color="#FFFDF8" />
          <directionalLight
            position={[4, 6, 5]}
            intensity={1.65}
            color="#FFFBF2"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight position={[-5, 2, -2]} intensity={0.85} color="#FCE8E9" />
          <pointLight position={[0, -2.2, 3]} intensity={0.6} color="#E6F6F8" />

          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={2.6}
                color="#FFFDF8"
                scale={[9, 5, 1]}
                position={[0, 5, -1]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="circle"
                intensity={1.7}
                color="#FCE8E9"
                scale={[5, 5, 1]}
                position={[-6, 1, 2]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.5}
                color="#E8F5F7"
                scale={[6, 3, 1]}
                position={[5, -2, 3]}
                target={[0, 0, 0]}
              />
            </group>
          </Environment>

          <SoapChoreography />
          <WaterPool />
          <FloatingParticles />

          <ContactShadows
            position={[0, -1.78, 0]}
            opacity={0.16}
            scale={8}
            blur={3.0}
            far={4}
            color="#6E6354"
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
