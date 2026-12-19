import React from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle } from 'lucide-react';
import { REVIEWS } from '../data/flavours';

interface SocialProofSectionProps {
  reducedMotion: boolean;
}

export const SocialProofSection: React.FC<SocialProofSectionProps> = ({
  reducedMotion,
}) => {
  return (
    <section
      id="reviews"
      className="social-section"
      aria-labelledby="social-heading"
    >
      <div className="container-editorial">
        <div className="social-header">
          <span className="section-sticker bg-pink">SNACK FEED · 4.9/5 RATING</span>
          <h2 id="social-heading" className="social-heading disp">
            THE CRUNCH
            <br />
            IS REAL.
          </h2>
        </div>

        <div className="social-grid">
          {REVIEWS.map((rev, idx) => (
            <motion.article
              key={rev.id}
              className="social-card"
              style={
                {
                  backgroundColor: rev.bg,
                  color: rev.onBg,
                  '--card-tilt': `${rev.tilt}deg`,
                } as React.CSSProperties
              }
              initial={reducedMotion ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: reducedMotion ? 0 : idx * 0.08,
              }}
              whileHover={reducedMotion ? undefined : { y: -6, rotate: 0 }}
            >
              <div className="social-card-top">
                <div className="social-avatar">
                  {rev.handle.slice(1, 3).toUpperCase()}
                </div>
                <div className="social-meta">
                  <strong>{rev.handle}</strong>
                  <span>
                    {rev.city} · {rev.platform}
                  </span>
                </div>
                <span className="social-flav-pill">{rev.flavourName}</span>
              </div>

              <blockquote className="social-quote">
                &ldquo;{rev.quote}&rdquo;
              </blockquote>

              <div className="social-card-foot">
                <span className="social-stat">
                  <Heart size={15} fill="currentColor" aria-hidden="true" />
                  {rev.likes}
                </span>
                <span className="social-stat">
                  <MessageCircle size={15} aria-hidden="true" />
                  Verified Snacker
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
