import { Suspense, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { motion } from 'framer-motion';
import { RotateCw, ShoppingBag, Sparkles } from 'lucide-react';
import { AURELLE_PRODUCTS, type SoapProduct } from '../state/scrollState';
import { SoapBar } from '../three/SoapBar';

interface ShowcaseSectionProps {
  selectedProduct: SoapProduct;
  onSelectProduct: (product: SoapProduct) => void;
  onAddToCart: (product: SoapProduct) => void;
}

type AnglePreset = 'front' | 'profile' | 'crest' | 'back';

const ANGLE_ROTATIONS: Record<AnglePreset, [number, number, number]> = {
  front: [-0.18, 0.25, 0],
  profile: [-0.12, 1.18, 0.06],
  crest: [-0.52, 0, 0],
  back: [-0.18, Math.PI - 0.25, 0],
};

function InteractiveShowcaseSoap({
  tintColor,
  angle,
}: {
  tintColor: string;
  angle: AnglePreset;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const target = ANGLE_ROTATIONS[angle];

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const damp = 1 - Math.exp(-5 * delta);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      target[0],
      damp
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      target[1],
      damp
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      target[2],
      damp
    );
  });

  return (
    <group ref={groupRef} scale={1.15}>
      <SoapBar tintColor={tintColor} showWetnessFromScroll={false} />
    </group>
  );
}

export function ShowcaseSection({
  selectedProduct,
  onSelectProduct,
  onAddToCart,
}: ShowcaseSectionProps) {
  const [angle, setAngle] = useState<AnglePreset>('front');

  return (
    <section id="showcase" className="story-section showcase-section" data-stage="7">
      <div className="section-inner">
        <div className="showcase-grid">
          {/* Left: Dedicated Interactive 3D Product Presentation */}
          <motion.div
            className="showcase-3d-stage"
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.8 }}
          >
            <div className="showcase-canvas-box">
              <Canvas
                shadows
                dpr={[1, 2]}
                camera={{ position: [0, 0.2, 4.6], fov: 36 }}
                gl={{ antialias: true, alpha: true }}
              >
                <ambientLight intensity={0.75} color="#FFFBF4" />
                <directionalLight position={[4, 6, 5]} intensity={1.5} color="#FFF6E6" castShadow />
                <directionalLight position={[-4, 2, -3]} intensity={0.7} color="#B8DDE0" />

                <Suspense fallback={null}>
                  <Environment resolution={128}>
                    <Lightformer
                      form="rect"
                      intensity={2.2}
                      color="#FFF9EE"
                      scale={[7, 4, 1]}
                      position={[0, 5, 1]}
                      target={[0, 0, 0]}
                    />
                    <Lightformer
                      form="circle"
                      intensity={1.4}
                      color="#B8DDE0"
                      scale={[4, 4, 1]}
                      position={[-5, 1, 2]}
                      target={[0, 0, 0]}
                    />
                  </Environment>

                  <InteractiveShowcaseSoap tintColor={selectedProduct.color} angle={angle} />

                  <ContactShadows
                    position={[0, -1.45, 0]}
                    opacity={0.22}
                    scale={6}
                    blur={2.4}
                    far={3}
                    color="#3D4635"
                  />
                </Suspense>

                <OrbitControls
                  enableZoom={false}
                  enablePan={false}
                  autoRotate
                  autoRotateSpeed={0.9}
                />
              </Canvas>
            </div>

            <div className="showcase-angle-bar">
              <span className="drag-pill">
                <RotateCw size={13} />
                <span>Drag to Rotate 360°</span>
              </span>
              <div className="angle-presets">
                {(['front', 'profile', 'crest', 'back'] as AnglePreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`angle-btn ${angle === preset ? 'active' : ''}`}
                    onClick={() => setAngle(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Product Information & Animated Ingredient Details */}
          <motion.div
            className="glass-panel showcase-info"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.8 }}
          >
            <span className="eyebrow">Interactive 3D Atelier</span>
            <h2 className="section-heading">{selectedProduct.name}</h2>
            <p className="showcase-subtitle">{selectedProduct.subtitle}</p>

            <div className="showcase-price-row">
              <span className="showcase-price">${selectedProduct.price}.00</span>
              <span className="showcase-weight">{selectedProduct.weight}</span>
            </div>

            <p className="section-body">{selectedProduct.description}</p>

            {/* Variant Switcher */}
            <div className="variant-switcher">
              {AURELLE_PRODUCTS.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  className={`variant-chip ${selectedProduct.id === prod.id ? 'active' : ''}`}
                  onClick={() => onSelectProduct(prod)}
                >
                  <span
                    className="variant-dot"
                    style={{ backgroundColor: prod.accentColor }}
                  />
                  <span>{prod.name.replace('AURELLE ', '')}</span>
                </button>
              ))}
            </div>

            {/* Animated Ingredient Details */}
            <div className="showcase-ingredients">
              <div className="ingredients-label">
                <Sparkles size={14} />
                <span>Key Botanical Actives</span>
              </div>
              <div className="ingredients-pills">
                {selectedProduct.notes.map((note, idx) => (
                  <motion.span
                    key={`${selectedProduct.id}-${note}`}
                    className="note-pill"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                  >
                    {note}
                  </motion.span>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="btn-aurelle"
              style={{ width: '100%' }}
              onClick={() => onAddToCart(selectedProduct)}
            >
              <ShoppingBag size={16} />
              <span>Add to Cart — ${selectedProduct.price}.00</span>
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
