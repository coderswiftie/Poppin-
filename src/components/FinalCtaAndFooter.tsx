import React, { useState } from 'react';
import { ArrowRight, Check, Instagram, Mail, Sparkles } from 'lucide-react';

interface FinalCtaAndFooterProps {
  onShopNow: () => void;
  onNavigateSection: (id: string) => void;
}

export const FinalCtaAndFooter: React.FC<FinalCtaAndFooterProps> = ({
  onShopNow,
  onNavigateSection,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <>
      {/* Full-width Final CTA */}
      <section className="final-cta-section" aria-labelledby="final-cta-heading">
        <div className="final-cta-bg-stars" aria-hidden="true">
          <span className="cta-float-badge b1">ZERO BORING SNACKS</span>
          <span className="cta-float-badge b2">POPPED IN INDIA</span>
        </div>

        <div className="container-editorial final-cta-inner">
          <span className="final-cta-eyebrow">
            <Sparkles size={15} aria-hidden="true" />
            READY TO UPGRADE YOUR BOWL?
          </span>
          <h2 id="final-cta-heading" className="final-cta-heading disp">
            GOOD MOOD.
            <br />
            GREAT CRUNCH.
          </h2>
          <button
            type="button"
            className="btn-cta-cream"
            onClick={onShopNow}
          >
            GET YOUR POPPIN&apos;
            <ArrowRight size={20} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Deep Ink Footer */}
      <footer className="pop-footer">
        <div className="container-editorial">
          <div className="footer-top-grid">
            <div className="footer-brand-col">
              <div className="footer-logo disp">POPPIN&apos;</div>
              <p className="footer-tagline disp">STAY CRUNCHY.</p>
              <p className="footer-blurb">
                Loud Indian foxnuts made for desk breaks, group hangouts, and
                zero-guilt late-night raids.
              </p>
            </div>

            <nav className="footer-nav-col" aria-label="Footer navigation">
              <h3 className="footer-col-title">EXPLORE</h3>
              <ul>
                <li>
                  <button type="button" onClick={() => onNavigateSection('shop')}>
                    Shop All Flavours
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('story')}>
                    Our Story
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('why-poppin')}>
                    Why Poppin&apos;?
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('quiz')}>
                    Flavour Quiz
                  </button>
                </li>
              </ul>
            </nav>

            <div className="footer-social-col">
              <h3 className="footer-col-title">FOLLOW THE POP</h3>
              <div className="footer-social-links">
                <a
                  href="#reviews"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('reviews');
                  }}
                >
                  <Instagram size={16} aria-hidden="true" />
                  @poppin.crunch
                </a>
                <a href="mailto:hello@poppincrunch.in">
                  <Mail size={16} aria-hidden="true" />
                  hello@poppincrunch.in
                </a>
              </div>
            </div>

            <div className="footer-news-col">
              <h3 className="footer-col-title">CRUNCH CLUB DROPS</h3>
              <p className="footer-news-desc">
                First dibs on limited-edition masalas &amp; 10% off code{' '}
                <code>STAYCRUNCHY</code>.
              </p>
              {subscribed ? (
                <div className="footer-news-success" role="status">
                  <Check size={17} aria-hidden="true" />
                  <span>You&apos;re in! Use STAYCRUNCHY at checkout.</span>
                </div>
              ) : (
                <form className="footer-news-form" onSubmit={handleSubmit}>
                  <label htmlFor="newsletter-email" className="visually-hidden">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                  <button type="submit">JOIN</button>
                </form>
              )}
            </div>
          </div>

          <div className="footer-bottom-bar">
            <span>© {new Date().getFullYear()} POPPIN&apos; SNACKS INDIA.</span>
            <span>LIGHT · CRUNCHY · GLUTEN-FREE · SOURCE OF PROTEIN</span>
          </div>
        </div>
      </footer>
    </>
  );
};
