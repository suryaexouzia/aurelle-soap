import { motion } from 'framer-motion';
import { ArrowDown, Star } from 'lucide-react';
import type { SoapProduct } from '../state/scrollState';
import { Ingredient3DIcon } from '../three/BotanicalIngredients3D';
import { CollectionSection } from './CollectionSection';
import { ShowcaseSection } from './ShowcaseSection';

interface StorySectionsProps {
  selectedProduct: SoapProduct;
  onSelectProduct: (product: SoapProduct) => void;
  onNavigateSection: (sectionId: string) => void;
  onAddToCart: (product: SoapProduct) => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const INGREDIENTS_3D = [
  {
    type: 'aloe' as const,
    name: 'Aloe Vera',
    desc: 'Cool alpine hydration that soothes and restores delicate skin balance.',
  },
  {
    type: 'lavender' as const,
    name: 'Lavender',
    desc: 'Hand-harvested French blossoms for calm, aromatic evening rituals.',
  },
  {
    type: 'coconut' as const,
    name: 'Coconut',
    desc: 'Virgin cold-pressed milk creating a cushiony, creamy micro-lather.',
  },
  {
    type: 'shea' as const,
    name: 'Shea Butter',
    desc: 'Unrefined botanical lipids that seal in lasting satin-soft moisture.',
  },
  {
    type: 'oil' as const,
    name: 'Botanical Oils',
    desc: 'Tuscan olive & golden jojoba oils rich in natural skin antioxidants.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Camille Laurent',
    location: 'Paris, France',
    rating: 5,
    quote:
      'The lather feels like pure silk. My skin stays hydrated hours after rinsing—it turned my morning shower into a spa ritual.',
  },
  {
    name: 'Elena Rostova',
    location: 'Zurich, Switzerland',
    rating: 5,
    quote:
      'From the embossed bar to the subtle botanical scent, AURELLE is effortless luxury. Nothing synthetic, just pure calm.',
  },
  {
    name: 'Sophia Chen',
    location: 'Kyoto, Japan',
    rating: 5,
    quote:
      'Gentle enough for my sensitive skin yet remarkably cleansing. AURELLE Pure is now a permanent fixture in my home.',
  },
];

export function StorySections({
  selectedProduct,
  onSelectProduct,
  onNavigateSection,
  onAddToCart,
}: StorySectionsProps) {
  return (
    <div className="scroll-container">
      {/* 1. HERO SECTION */}
      <section id="hero" className="story-section hero-section" data-stage="0">
        <motion.div
          className="hero-top-copy"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
        >
          <span className="eyebrow">AURELLE • Luxury Botanical Skincare</span>
          <h1 className="hero-heading">
            PURE NATURE.
            <br />
            PURE BEAUTY.
          </h1>
        </motion.div>

        <motion.div
          className="hero-bottom-copy"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          transition={{ delay: 0.2 }}
        >
          <p className="hero-subtitle">
            Discover the beauty of pure botanical care.
          </p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-aurelle"
              onClick={() => onNavigateSection('collection')}
            >
              Explore Collection
            </button>
            <button
              type="button"
              className="btn-aurelle btn-aurelle-outline"
              onClick={() => onNavigateSection('story')}
            >
              Our Story
            </button>
          </div>
          <div className="scroll-cue">
            <ArrowDown size={13} />
            <span>Scroll to Experience</span>
          </div>
        </motion.div>
      </section>

      {/* 2. THE SOAP JOURNEY */}
      <section id="journey" className="story-section" data-stage="1">
        <div className="section-inner">
          <motion.div
            className="editorial-left glass-panel"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.35 }}
            variants={fadeUp}
          >
            <span className="eyebrow">01 / The Art of Pure Care</span>
            <h2 className="section-heading">Sculpted by Earth, Milled for Silk.</h2>
            <p className="section-body">
              Each AURELLE bar is slow-cured for six weeks using cold-pressed
              botanical oils. As light catches its embossed crest and velvety
              matte grain, you feel the quiet precision of pure botanical craft.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 3. FOAM ANIMATION */}
      <section id="foam" className="story-section" data-stage="3">
        <div className="section-inner">
          <motion.div
            className="editorial-center-top"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.35 }}
            variants={fadeUp}
          >
            <span className="eyebrow">02 / Creamy Micro-Lather</span>
            <h2 className="section-heading">
              FEEL THE MAGIC
              <br />
              OF PURE CLEAN.
            </h2>
            <p className="section-body">
              A gentle touch of nature in every wash.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 4. WATER SPLASH */}
      <section id="splash" className="story-section" data-stage="4">
        <div className="section-inner">
          <motion.div
            className="editorial-center-top"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.35 }}
            variants={fadeUp}
          >
            <span className="eyebrow">03 / Crystal Immersion</span>
            <h2 className="section-heading">
              PURE REFRESHMENT.
              <br />
              PURE YOU.
            </h2>
            <p className="section-body">
              Submerged in crystal-clear spring water, mineral-rich botanicals awaken
              with every ripple—leaving your skin fresh, clean, and luminous.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 5. INGREDIENTS – POWERED BY NATURE */}
      <section id="ingredients" className="story-section ingredients-section" data-stage="5">
        <div className="section-inner">
          <motion.div
            className="ingredients-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.3 }}
            variants={fadeUp}
          >
            <span className="eyebrow">04 / Pure Formulations</span>
            <h2 className="section-heading">POWERED BY NATURE.</h2>
            <p className="section-body">
              Nature&apos;s finest ingredients. Beautifully crafted for your skin.
            </p>
          </motion.div>

          <div className="ingredients-3d-grid">
            {INGREDIENTS_3D.map((item, idx) => (
              <motion.div
                key={item.name}
                className="ingredient-3d-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.65, delay: idx * 0.08 }}
              >
                <Ingredient3DIcon type={item.type} />
                <h3 className="ingredient-3d-name">{item.name}</h3>
                <p className="ingredient-3d-desc">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. OUR STORY */}
      <section id="story" className="story-section story-editorial-section" data-stage="6">
        <div className="section-inner">
          <div className="story-split">
            <motion.div
              className="glass-panel"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.3 }}
              variants={fadeUp}
            >
              <span className="eyebrow">05 / Our Philosophy</span>
              <h2 className="section-heading">BEAUTY IN EVERY DETAIL.</h2>
              <p className="section-body">
                At AURELLE, we believe that true beauty begins with nature. Every
                bar represents our appreciation for simplicity, purity, and the
                art of everyday care.
              </p>
              <div className="story-metrics">
                <div>
                  <span className="metric-val">100%</span>
                  <span className="metric-label">Botanical Origin</span>
                </div>
                <div>
                  <span className="metric-val">6 Wks</span>
                  <span className="metric-label">Slow Cold-Cure</span>
                </div>
                <div>
                  <span className="metric-val">Zero</span>
                  <span className="metric-label">Sulfates &amp; Parabens</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="story-visual-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.85 }}
            >
              <div className="story-atelier-frame">
                <span className="eyebrow">Atelier Craftsmanship</span>
                <p className="font-serif story-quote">
                  &ldquo;The art of pure care, distilled into a single sculptural form.&rdquo;
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. PRODUCT COLLECTION */}
      <CollectionSection
        onViewDetails={(product) => {
          onSelectProduct(product);
          onNavigateSection('showcase');
        }}
        onAddToCart={onAddToCart}
      />

      {/* 8. PRODUCT 3D SHOWCASE */}
      <ShowcaseSection
        selectedProduct={selectedProduct}
        onSelectProduct={onSelectProduct}
        onAddToCart={onAddToCart}
      />

      {/* 9. CUSTOMER EXPERIENCE */}
      <section id="experience" className="story-section testimonials-section" data-stage="8">
        <div className="section-inner">
          <motion.div
            className="section-header-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.3 }}
            variants={fadeUp}
          >
            <span className="eyebrow">06 / Ritual Voices</span>
            <h2 className="section-heading">LOVE THE FEELING OF PURE.</h2>
          </motion.div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((t, idx) => (
              <motion.div
                key={t.name}
                className="testimonial-card"
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.25 }}
                transition={{ duration: 0.7, delay: idx * 0.12 }}
              >
                <div className="stars-row">
                  {Array.from({ length: t.rating }).map((_, sIdx) => (
                    <Star key={sIdx} size={14} fill="#C4A46B" color="#C4A46B" />
                  ))}
                </div>
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="testimonial-author">
                  <strong>{t.name}</strong>
                  <span>{t.location}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FINAL CINEMATIC SECTION & FOOTER */}
      <section id="final" className="story-section final-section" data-stage="9">
        <motion.div
          className="hero-top-copy"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.35 }}
          variants={fadeUp}
        >
          <span className="eyebrow">AURELLE • Pure Botanical Care</span>
          <h2 className="section-heading">
            MAKE EVERY MOMENT
            <br />
            A MOMENT OF PURE CARE.
          </h2>
          <p className="hero-subtitle">Discover the world of AURELLE.</p>
        </motion.div>

        <motion.div
          className="hero-bottom-copy"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.35 }}
          variants={fadeUp}
        >
          <button
            type="button"
            className="btn-aurelle btn-aurelle-gold"
            onClick={() => onNavigateSection('collection')}
          >
            SHOP AURELLE
          </button>
        </motion.div>

        <footer className="aurelle-footer">
          <div className="footer-brand">
            <span className="aurelle-logo">AURELLE</span>
            <p className="footer-tagline">PURE NATURE. PURE BEAUTY.</p>
          </div>
          <div className="footer-links">
            <button type="button" onClick={() => onNavigateSection('hero')}>
              Home
            </button>
            <button type="button" onClick={() => onNavigateSection('story')}>
              Our Story
            </button>
            <button type="button" onClick={() => onNavigateSection('collection')}>
              Collection
            </button>
            <button type="button" onClick={() => onNavigateSection('showcase')}>
              Contact
            </button>
            <a href="#instagram" onClick={(e) => e.preventDefault()}>
              Instagram
            </a>
            <a href="#privacy" onClick={(e) => e.preventDefault()}>
              Privacy Policy
            </a>
            <a href="#terms" onClick={(e) => e.preventDefault()}>
              Terms &amp; Conditions
            </a>
          </div>
          <div className="footer-copy">
            &copy; {new Date().getFullYear()} AURELLE Botanical Skincare. All rights reserved.
          </div>
        </footer>
      </section>
    </div>
  );
}
