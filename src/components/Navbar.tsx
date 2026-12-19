import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  activeSection: 'flavors' | 'shop' | 'story' | 'quiz';
  onOpenCart: () => void;
  onNavigateSection: (sectionId: string) => void;
  isDarkThemeOverSection: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  activeSection,
  onOpenCart,
  onNavigateSection,
  isDarkThemeOverSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'shop', label: 'Shop All' },
    { id: 'story', label: 'Our Story' },
    { id: 'quiz', label: 'Find Your Flavour' },
  ];

  const handleNav = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className={`pop-nav ${isDarkThemeOverSection ? 'is-on-dark' : ''}`}
    >
      <a href="#flavors" className="sr-skip-link">
        Skip to main content
      </a>

      <div className="nav-inner">
        {/* POPPIN' Logo */}
        <a
          href="#flavors"
          className="nav-logo"
          onClick={(e) => {
            e.preventDefault();
            handleNav('flavors');
          }}
          aria-label="POPPIN' Home"
        >
          <span className="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="28" height="28">
              <circle cx="20" cy="20" r="18" fill="#FFE66D" stroke="#25212B" strokeWidth="3" />
              <path
                d="M12 21c0-5 3.8-9 8-9s8 4 8 9-3.6 8.5-8 8.5-8-3.5-8-8.5z"
                fill="#FFF8E9"
                stroke="#25212B"
                strokeWidth="2.4"
              />
              <path
                d="M16 19.5c2 2.2 6 2.2 8 0"
                fill="none"
                stroke="#FF6633"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="logo-word disp">POPPIN&apos;</span>
        </a>

        {/* Desktop Pill Links */}
        <nav className="nav-pill-group" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link-btn ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Controls: Cart + Mobile Toggle */}
        <div className="nav-right">
          <button
            id="basket-chip"
            type="button"
            className="nav-cart-btn"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} items`}
          >
            <ShoppingBag size={18} strokeWidth={2.4} aria-hidden="true" />
            <span className="nav-cart-label">Cart</span>
            <span className="nav-cart-badge" key={cartCount}>
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            className="nav-mobile-toggle"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <nav className="nav-mobile-sheet" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-mobile-link disp ${
                activeSection === item.id ? 'active' : ''
              }`}
              onClick={() => handleNav(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};
