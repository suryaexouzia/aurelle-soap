import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar, type CartItem } from './components/Navbar';
import { StorySections } from './components/StorySections';
import {
  AURELLE_PRODUCTS,
  AURELLE_STAGE_COLORS,
  scrollState,
  type SoapProduct,
} from './state/scrollState';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

const SoapScene = lazy(() =>
  import('./three/SoapScene').then((m) => ({ default: m.SoapScene }))
);

export function App() {
  const backdropRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<SoapProduct>(
    AURELLE_PRODUCTS[0]
  );
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  useEffect(() => {
    scrollState.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const handleMouseMove = (e: MouseEvent) => {
      scrollState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e: { scroll: number }) => {
      ScrollTrigger.update();
      setScrolled(e.scroll > 40);
    });

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: '.scroll-container',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollState.progress = self.progress;
      },
    });

    const bgTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: '.scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.65,
      },
    });

    if (backdropRef.current) {
      AURELLE_STAGE_COLORS.slice(1).forEach((color) => {
        bgTimeline.to(backdropRef.current, {
          backgroundColor: color,
          ease: 'none',
          duration: 1,
        });
      });
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      trigger.kill();
      bgTimeline.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  const navigateToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target && lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.4 });
    } else if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAddToCart = (product: SoapProduct) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Added ${product.name} ($${product.price}.00) to your bag.`);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  return (
    <main className="app-root">
      <div ref={backdropRef} className="bg-backdrop" />
      <div className="bg-radial-glow" />

      <Suspense fallback={null}>
        <SoapScene />
      </Suspense>

      <Navbar
        scrolled={scrolled}
        cartItems={cartItems}
        onNavigateSection={navigateToSection}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onSelectProductForShowcase={setSelectedProduct}
      />

      <StorySections
        selectedProduct={selectedProduct}
        onSelectProduct={setSelectedProduct}
        onNavigateSection={navigateToSection}
        onAddToCart={handleAddToCart}
      />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            className="toast-banner"
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 12, x: '-50%' }}
            transition={{ duration: 0.35 }}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default App;
