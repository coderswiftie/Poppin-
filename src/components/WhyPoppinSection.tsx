import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, Feather, Sprout, WheatOff } from 'lucide-react';
import { Flavour } from '../data/flavours';

interface WhyPoppinSectionProps {
  activeFlavour: Flavour;
  reducedMotion: boolean;
}

const BENEFITS = [
  {
    id: 'light',
    title: 'LIGHT & CRUNCHY',
    metric: '124–134 kcal',
    sub: 'per 30g pack',
    color: '#FFE66D',
    onColor: '#25212B',
    copy: 'Air-popped lotus seeds deliver thunderous crunch without heavy deep-fried oil weight.',
    icon: Feather,
  },
  {
    id: 'gf',
    title: 'NATURALLY GLUTEN-FREE',
    metric: '0g Gluten',
    sub: '100% pure makhana',
    color: '#FF8FB1',
    onColor: '#25212B',
    copy: 'Crafted from whole popped Euryale ferox seeds with zero wheat, maida, or hidden binders.',
    icon: WheatOff,
  },
  {
    id: 'protein',
    title: 'A SOURCE OF PROTEIN',
    metric: '3.1–3.4g',
    sub: 'plant protein / 30g (~10.7g / 100g)',
    color: '#B8E34A',
    onColor: '#25212B',
    copy: 'Real plant-based protein naturally present in popped lotus seeds for clean daytime fuel.',
    icon: Dumbbell,
  },
  {
    id: 'fibre',
    title: 'CONTAINS FIBRE',
    metric: '2.2–2.5g',
    sub: 'dietary fibre / 30g (~8g / 100g)',
    color: '#7655D9',
    onColor: '#FFF8E9',
    copy: 'Dietary fibre in every handful keeps afternoon cravings satisfied longer than empty starch.',
    icon: Sprout,
  },
];

export const WhyPoppinSection: React.FC<WhyPoppinSectionProps> = ({
  activeFlavour,
  reducedMotion,
}) => {
  const [selectedId, setSelectedId] = useState<string>('light');
  const n = activeFlavour.nutrition;

  return (
    <section
      id="why-poppin"
      className="why-section"
      aria-labelledby="why-heading"
    >
      <div className="container-editorial">
        <div className="why-header">
          <div>
            <span className="section-sticker bg-lime">VERIFIED NUTRITION · NO HYPE</span>
            <h2 id="why-heading" className="why-heading disp">
              WHY POPPIN&apos;?
            </h2>
          </div>
          <p className="why-sub">
            Only honest, label-backed facts from our 30g packs—shown below for{' '}
            <strong>{activeFlavour.name}</strong>.
          </p>
        </div>

        {/* 4 Interactive Colour-Blocked Pillar Cards */}
        <div className="why-grid">
          {BENEFITS.map((b, idx) => {
            const Icon = b.icon;
            const isSelected = selectedId === b.id;
            return (
              <motion.button
                key={b.id}
                type="button"
                className={`why-card ${isSelected ? 'is-selected' : ''}`}
                style={{
                  backgroundColor: b.color,
                  color: b.onColor,
                }}
                onClick={() => setSelectedId(b.id)}
                initial={reducedMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: reducedMotion ? 0 : idx * 0.08,
                }}
                whileHover={reducedMotion ? undefined : { y: -6, rotate: idx % 2 === 0 ? -1 : 1 }}
              >
                <div className="why-icon-wrap">
                  <motion.div
                    animate={
                      reducedMotion
                        ? undefined
                        : isSelected
                        ? { rotate: [0, -10, 10, 0], scale: [1, 1.12, 1] }
                        : undefined
                    }
                    transition={{ duration: 0.5 }}
                  >
                    <Icon size={28} strokeWidth={2.4} aria-hidden="true" />
                  </motion.div>
                </div>

                <div className="why-metric disp">{b.metric}</div>
                <div className="why-metric-sub">{b.sub}</div>
                <h3 className="why-card-title disp">{b.title}</h3>
                <p className="why-card-copy">{b.copy}</p>
              </motion.button>
            );
          })}
        </div>

        {/* Verified Nutrition Spec Bar */}
        <div className="why-spec-strip">
          <div className="spec-strip-title">
            <span className="spec-tag">LAB-CHECKED SPECS</span>
            <strong>{activeFlavour.name} ({n.servingSize})</strong>
          </div>
          <dl className="spec-dl">
            <div>
              <dt>Energy</dt>
              <dd>{n.energyKcal} kcal</dd>
            </div>
            <div>
              <dt>Protein</dt>
              <dd>{n.proteinG} g</dd>
            </div>
            <div>
              <dt>Dietary Fibre</dt>
              <dd>{n.fibreG} g</dd>
            </div>
            <div>
              <dt>Total Fat</dt>
              <dd>{n.fatG} g</dd>
            </div>
            <div>
              <dt>Carbs</dt>
              <dd>{n.carbsG} g</dd>
            </div>
            <div>
              <dt>Gluten</dt>
              <dd>{n.glutenG} g</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};
