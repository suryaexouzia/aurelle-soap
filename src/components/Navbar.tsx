import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Minus, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { AURELLE_PRODUCTS, type SoapProduct } from '../state/scrollState';

export interface CartItem {
  product: SoapProduct;
  quantity: number;
}

interface NavbarProps {
  scrolled: boolean;
  cartItems: CartItem[];
  onNavigateSection: (sectionId: string) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onSelectProductForShowcase: (product: SoapProduct) => void;
}

const NAV_LINKS = [
  { label: 'Home', id: 'hero' },
  { label: 'Our Story', id: 'story' },
  { label: 'Ingredients', id: 'ingredients' },
  { label: 'Collection', id: 'collection' },
];

export function Navbar({
  scrolled,
  cartItems,
  onNavigateSection,
  onUpdateQty,
  onRemoveItem,
  onSelectProductForShowcase,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState('');

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const filteredProducts = AURELLE_PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(query.toLowerCase()) ||
      p.notes.some((n) => n.toLowerCase().includes(query.toLowerCase()))
  );

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <>
      <header className={`aurelle-nav ${scrolled ? 'scrolled' : ''}`}>
        {/* Left: AURELLE Logo */}
        <button
          type="button"
          className="aurelle-logo"
          onClick={() => handleLinkClick('hero')}
          aria-label="AURELLE Home"
        >
          AURELLE
        </button>

        {/* Center: Desktop Links */}
        <nav className="aurelle-nav-center" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              className="nav-link-item"
              onClick={() => handleLinkClick(link.id)}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right: Search, Bag, Shop Now, Mobile Toggle */}
        <div className="aurelle-nav-right">
          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="Search AURELLE"
          >
            <Search size={18} strokeWidth={1.6} />
          </button>

          <button
            type="button"
            className="nav-icon-btn nav-bag-btn"
            onClick={() => setCartOpen(true)}
            aria-label="Open Shopping Bag"
          >
            <ShoppingBag size={18} strokeWidth={1.6} />
            {totalCount > 0 && <span className="nav-bag-count">{totalCount}</span>}
          </button>

          <button
            type="button"
            className="btn-aurelle nav-shop-btn"
            onClick={() => handleLinkClick('collection')}
          >
            Shop Now
          </button>

          <button
            type="button"
            className="nav-icon-btn nav-mobile-toggle"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu-overlay"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28 }}
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                className="mobile-menu-link"
                onClick={() => handleLinkClick(link.id)}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              className="btn-aurelle"
              onClick={() => handleLinkClick('collection')}
            >
              Shop Now
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              className="search-modal"
              initial={{ opacity: 0, y: -20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="search-input-row">
                <Search size={18} className="search-icon-muted" />
                <input
                  type="text"
                  placeholder="Search AURELLE soaps or botanical ingredients..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close Search"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="search-results">
                {filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    className="search-result-item"
                    onClick={() => {
                      setSearchOpen(false);
                      onSelectProductForShowcase(product);
                      onNavigateSection('showcase');
                    }}
                  >
                    <div>
                      <div className="search-result-title">{product.name}</div>
                      <div className="search-result-sub">
                        {product.subtitle} • {product.notes.join(', ')}
                      </div>
                    </div>
                    <span className="search-result-price">${product.price}</span>
                  </button>
                ))}
                {filteredProducts.length === 0 && (
                  <p className="search-empty">No botanical formulations match &ldquo;{query}&rdquo;.</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Over Shopping Bag Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          >
            <motion.aside
              className="cart-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="cart-drawer-header">
                <h3 className="font-serif">Your AURELLE Bag</h3>
                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close Bag"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="cart-drawer-body">
                {cartItems.length === 0 ? (
                  <div className="cart-empty">
                    <p>Your luxury care bag is currently empty.</p>
                    <button
                      type="button"
                      className="btn-aurelle"
                      onClick={() => {
                        setCartOpen(false);
                        onNavigateSection('collection');
                      }}
                    >
                      Explore Collection
                    </button>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div key={item.product.id} className="cart-item-row">
                      <div
                        className="cart-item-swatch"
                        style={{ backgroundColor: item.product.color }}
                      >
                        <span>A</span>
                      </div>
                      <div className="cart-item-info">
                        <div className="cart-item-name">{item.product.name}</div>
                        <div className="cart-item-price">
                          ${item.product.price}.00 • {item.product.weight}
                        </div>
                        <div className="cart-qty-controls">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="nav-icon-btn"
                        onClick={() => onRemoveItem(item.product.id)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {cartItems.length > 0 && (
                <div className="cart-drawer-footer">
                  <div className="cart-subtotal-row">
                    <span>Subtotal</span>
                    <span className="font-serif">${subtotal}.00</span>
                  </div>
                  <button
                    type="button"
                    className="btn-aurelle"
                    style={{ width: '100%' }}
                    onClick={() => setCartOpen(false)}
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
