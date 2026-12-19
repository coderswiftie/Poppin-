import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react';
import { Flavour, QUIZ_QUESTIONS } from '../data/flavours';
import { PouchAssetPack } from '../three/pouchArt';

interface FlavourQuizSectionProps {
  flavours: Flavour[];
  assets: PouchAssetPack | null;
  reducedMotion: boolean;
  onAddToCart: (flavour: Flavour, qty: number, packSize: 'single' | 'pack3' | 'pack6') => void;
  onOpenPdp: (flavour: Flavour) => void;
  onSpotlightInHero: (index: number) => void;
}

export const FlavourQuizSection: React.FC<FlavourQuizSectionProps> = ({
  flavours,
  assets,
  reducedMotion,
  onAddToCart,
  onOpenPdp,
  onSpotlightInHero,
}) => {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [resultFlavour, setResultFlavour] = useState<Flavour | null>(null);

  const handleChoose = (optScores: Record<string, number | undefined>) => {
    const updated: Record<string, number> = { ...scores };
    for (const [k, v] of Object.entries(optScores)) {
      if (v) updated[k] = (updated[k] || 0) + v;
    }
    setScores(updated);

    if (step + 1 < QUIZ_QUESTIONS.length) {
      setStep(step + 1);
    } else {
      // Pick top-scoring flavour
      let best = flavours[0];
      let bestScore = -1;
      for (const f of flavours) {
        const s = updated[f.id] || 0;
        if (s > bestScore) {
          bestScore = s;
          best = f;
        }
      }
      setResultFlavour(best);
    }
  };

  const resetQuiz = () => {
    setStep(0);
    setScores({});
    setResultFlavour(null);
  };

  const q = QUIZ_QUESTIONS[step];

  return (
    <section
      id="quiz"
      className="quiz-section"
      aria-labelledby="quiz-heading"
    >
      <div className="container-editorial">
        <div className="quiz-shell">
          <div className="quiz-header">
            <span className="section-sticker bg-purple-cream">INTERACTIVE MOOD TEST</span>
            <h2 id="quiz-heading" className="quiz-heading disp">
              WHAT&apos;S YOUR
              <br />
              CRUNCH PERSONALITY?
            </h2>
          </div>

          <AnimatePresence mode="wait">
            {!resultFlavour ? (
              <motion.div
                key={`quiz-step-${step}`}
                className="quiz-card"
                initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
              >
                <div className="quiz-progress-row">
                  <span className="quiz-step-label">{q.prompt}</span>
                  <span className="quiz-step-pill">
                    {step + 1} / {QUIZ_QUESTIONS.length}
                  </span>
                </div>

                <div className="quiz-options-grid">
                  {q.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="quiz-option-btn"
                      onClick={() => handleChoose(opt.scores)}
                    >
                      <span className="quiz-opt-letter disp">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="quiz-opt-text">{opt.label}</span>
                      <ArrowRight size={18} className="quiz-opt-arrow" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`quiz-result-${resultFlavour.id}`}
                className="quiz-result-card"
                style={{
                  backgroundColor: resultFlavour.color,
                  color: resultFlavour.onColor,
                }}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <div className="quiz-result-img-col">
                  {assets?.frontDataUrls[resultFlavour.id] && (
                    <img
                      src={assets.frontDataUrls[resultFlavour.id]}
                      alt={`${resultFlavour.name} pouch`}
                      className="quiz-result-pouch"
                    />
                  )}
                </div>

                <div className="quiz-result-body">
                  <span className="quiz-match-tag">YOUR CRUNCH MATCH</span>
                  <h3 className="quiz-result-persona disp">
                    {resultFlavour.quizTitle}
                  </h3>
                  <div className="quiz-result-flavour disp">
                    Flavour: {resultFlavour.name}
                  </div>
                  <p className="quiz-result-blurb">{resultFlavour.quizBlurb}</p>

                  <div className="quiz-result-actions">
                    <button
                      type="button"
                      className="btn-pop-dark"
                      onClick={() => onAddToCart(resultFlavour, 1, 'single')}
                    >
                      <ShoppingBag size={17} aria-hidden="true" />
                      ADD {resultFlavour.name.toUpperCase()} — ₹{resultFlavour.price}
                    </button>

                    <button
                      type="button"
                      className="btn-pop-outline-ink"
                      onClick={() => onOpenPdp(resultFlavour)}
                    >
                      View Flavour Page
                    </button>

                    <button
                      type="button"
                      className="btn-pop-outline-ink"
                      onClick={() => {
                        onSpotlightInHero(resultFlavour.index);
                        document
                          .getElementById('flavors')
                          ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
                      }}
                    >
                      <Sparkles size={15} aria-hidden="true" />
                      Try in 3D Hero
                    </button>

                    <button
                      type="button"
                      className="quiz-retake-btn"
                      onClick={resetQuiz}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      Retake
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
