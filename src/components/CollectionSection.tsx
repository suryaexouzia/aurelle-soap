import { motion } from 'framer-motion';
import { Eye, ShoppingBag } from 'lucide-react';
import { AURELLE_PRODUCTS, type SoapProduct } from '../state/scrollState';

interface CollectionSectionProps {
  onViewDetails: (product: SoapProduct) => void;
  onAddToCart: (product: SoapProduct) => void;
}

export function CollectionSection({
  onViewDetails,
  onAddToCart,
}: CollectionSectionProps) {
  return (
    <section id="collection" className="story-section collection-section" data-stage="7">
      <div className="section-inner">
        <motion.div
          className="section-header-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.75 }}
        >
          <span className="eyebrow">Signature Formulations</span>
          <h2 className="section-heading">The AURELLE Collection</h2>
          <p className="section-body">
            Three timeless botanical compositions, slow-cured in small batches for
            luminous, velvety skin.
          </p>
        </motion.div>

        <div className="collection-grid">
          {AURELLE_PRODUCTS.map((product, idx) => (
            <motion.article
              key={product.id}
              className="collection-card"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.7, delay: idx * 0.12 }}
            >
              {/* Sculpted 3D-Style Luxury Soap Visual */}
              <div
                className="collection-visual"
                style={{
                  background: `radial-gradient(circle at 50% 42%, #FFFFFF 0%, ${product.color} 68%, #E8DCC8 100%)`,
                }}
              >
                <div
                  className="soap-bar-preview"
                  style={{
                    background: `linear-gradient(145deg, #FFFFFF 0%, ${product.color} 55%, #DFD2BD 100%)`,
                    borderColor: 'rgba(196, 164, 107, 0.35)',
                  }}
                >
                  <div className="soap-bar-emboss">
                    <span className="soap-bar-brand">AURELLE</span>
                    <span className="soap-bar-sub">{product.weight}</span>
                  </div>
                </div>
              </div>

              <div className="collection-card-body">
                <div className="collection-card-top">
                  <span className="eyebrow" style={{ color: product.accentColor }}>
                    {product.subtitle}
                  </span>
                  <span className="collection-price">${product.price}.00</span>
                </div>

                <h3 className="collection-title">{product.name}</h3>
                <p className="collection-desc">{product.description}</p>

                <div className="collection-notes">
                  {product.notes.map((n) => (
                    <span key={n} className="note-pill">
                      {n}
                    </span>
                  ))}
                </div>

                <div className="collection-actions">
                  <button
                    type="button"
                    className="btn-aurelle btn-aurelle-outline btn-sm"
                    onClick={() => onViewDetails(product)}
                  >
                    <Eye size={14} />
                    <span>View Details</span>
                  </button>
                  <button
                    type="button"
                    className="btn-aurelle btn-sm"
                    onClick={() => onAddToCart(product)}
                  >
                    <ShoppingBag size={14} />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
