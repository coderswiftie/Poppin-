import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface BrandStorySectionProps {
  reducedMotion: boolean;
  onExploreQuiz: () => void;
}

export const BrandStorySection: React.FC<BrandStorySectionProps> = ({
  reducedMotion,
  onExploreQuiz,
}) => {
  return (
    <section
      id="story"
      className="story-section"
      aria-labelledby="story-heading"
    >
      <div className="container-editorial story-grid">
        {/* Left: Oversized Typography & Story */}
        <motion.div
          className="story-copy-col"
          initial={reducedMotion ? false : { opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 0.8, 0.24, 1] }}
        >
          <span className="section-sticker bg-pink">OUR STORY · BIHAR TO YOUR FEED</span>
          <h2 id="story-heading" className="story-heading disp">
            SNACKING
            <br />
            GOT A
            <br />
            <span className="story-highlight">GLOW-UP.</span>
          </h2>

          <p className="story-lead">
            For centuries, Indian lotus seeds (makhana) were stuck inside boring
            brown jars and preachy diet blogs. We figured the crunchiest,
            lightest puff on earth deserved loud flavours and main-character
            energy.
          </p>

          <div className="story-pillars">
            <div className="story-pillar">
              <span className="pillar-num disp">01</span>
              <div>
                <h3 className="pillar-title">HARVESTED IN MITHILA</h3>
                <p>
                  Sourced directly from pond-harvested lotus farms in Bihar,
                  sun-dried and hand-sorted for mega-puff volume.
                </p>
              </div>
            </div>
            <div className="story-pillar">
              <span className="pillar-num disp">02</span>
              <div>
                <h3 className="pillar-title">POPPED, NEVER FRIED</h3>
                <p>
                  Slow-roasted in small batches using light rice bran oil so
                  every bite snaps cleanly without soggy grease.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn-pop-dark"
            onClick={onExploreQuiz}
          >
            <Sparkles size={17} aria-hidden="true" />
            FIND YOUR FLAVOUR VIBE
          </button>
        </motion.div>

        {/* Right: Asymmetric Pop-Art Collage & Illustrated Makhana */}
        <motion.div
          className="story-visual-col"
          initial={reducedMotion ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 0.8, 0.24, 1] }}
        >
          <div className="story-poster">
            {/* Background colour blocks */}
            <div className="poster-block-orange" aria-hidden="true" />
            <div className="poster-block-purple" aria-hidden="true" />

            {/* Sticker tags */}
            <div className="poster-sticker st-top">ZERO BORING SNACKS</div>
            <div className="poster-sticker st-bot">EST. INDIA · SMALL BATCH</div>

            {/* Illustrated Cool Makhana Character with Shades */}
            <svg
              className="story-makhana-art"
              viewBox="0 0 420 420"
              role="img"
              aria-label="Pop-art illustration of cheerful Indian foxnuts wearing retro sunglasses"
            >
              {/* Starburst backdrop */}
              <polygon
                points="210,18 248,108 345,70 302,162 396,204 304,248 348,342 250,302 210,398 170,302 72,342 116,248 24,204 118,162 75,70 172,108"
                fill="#FFE66D"
                stroke="#25212B"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              {/* Main Big Foxnut Puff */}
              <path
                d="M210 88 C275 82, 326 132, 320 205 C325 276, 272 325, 210 322 C148 325, 95 276, 100 205 C94 132, 145 82, 210 88 Z"
                fill="#FFF8E9"
                stroke="#25212B"
                strokeWidth="8"
              />
              {/* Shading crescent */}
              <path
                d="M285 135 C315 180, 304 268, 240 306 C282 280, 294 198, 285 135 Z"
                fill="#F0DEC2"
              />
              {/* Retro Sunglasses */}
              <rect
                x="126"
                y="162"
                width="74"
                height="44"
                rx="12"
                fill="#25212B"
              />
              <rect
                x="220"
                y="162"
                width="74"
                height="44"
                rx="12"
                fill="#25212B"
              />
              <line
                x1="198"
                y1="178"
                x2="222"
                y2="178"
                stroke="#25212B"
                strokeWidth="8"
              />
              {/* Lens glare */}
              <line
                x1="142"
                y1="174"
                x2="160"
                y2="194"
                stroke="#FF8FB1"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <line
                x1="236"
                y1="174"
                x2="254"
                y2="194"
                stroke="#B8E34A"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Cheeky Smile */}
              <path
                d="M174 236 Q210 268 246 236"
                fill="none"
                stroke="#25212B"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Mini floating satellite puffs */}
              <circle cx="72" cy="110" r="24" fill="#FFF8E9" stroke="#25212B" strokeWidth="6" />
              <circle cx="352" cy="312" r="26" fill="#FFF8E9" stroke="#25212B" strokeWidth="6" />
              <circle cx="348" cy="108" r="16" fill="#B8E34A" stroke="#25212B" strokeWidth="5" />
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
