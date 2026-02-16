/**
 * ComponentSelector - Left panel for selecting PC components.
 * Shows categories as tabs, lists components with prices, compatibility indicators,
 * and allows selection via click.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { componentCategories } from '../data/components';
import { isComponentCompatible } from '../engine/compatibility';

export default function ComponentSelector({ build, onSelect, priceMultipliers, playClick, playSelect, playError }) {
    const [activeCategory, setActiveCategory] = useState('cpu');

    const activeCat = componentCategories.find((c) => c.key === activeCategory);

    return (
        <div className="flex flex-col h-full">
            {/* Category Tabs */}
            <div className="flex flex-wrap gap-1 p-3 border-b border-[var(--color-border)]" style={{ background: 'rgba(10,10,15,0.95)' }}>
                {componentCategories.map((cat) => {
                    const isActive = activeCategory === cat.key;
                    const isSelected = !!build[cat.key];
                    return (
                        <button
                            key={cat.key}
                            onClick={() => {
                                setActiveCategory(cat.key);
                                playClick();
                            }}
                            className={`
                relative px-3 py-2 rounded-lg text-xs font-semibold
                transition-all duration-200 cursor-pointer
                flex items-center gap-1.5
                ${isActive
                                    ? 'text-[var(--color-primary)] bg-[rgba(0,240,255,0.1)] border border-[var(--color-primary)]'
                                    : 'text-[var(--color-text-dim)] hover:text-[var(--color-text)] border border-transparent hover:border-[var(--color-border)]'}
              `}
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            <span>{cat.icon}</span>
                            <span>{cat.label}</span>
                            {isSelected && (
                                <span className="w-2 h-2 rounded-full bg-[var(--color-success)] inline-block ml-1" />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Component List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeCategory}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.2 }}
                    >
                        {activeCat?.data.map((component) => {
                            const selected = build[activeCategory]?.id === component.id;
                            const compat = isComponentCompatible(activeCategory, component, build);
                            const multiplier = priceMultipliers[activeCategory] || 1;
                            const adjustedPrice = Math.round(component.price * multiplier);
                            const priceChange = multiplier !== 1;

                            return (
                                <motion.div
                                    key={component.id}
                                    onClick={() => {
                                        if (!compat.compatible) {
                                            playError();
                                            return;
                                        }
                                        onSelect(activeCategory, component);
                                        playSelect();
                                    }}
                                    whileHover={{ scale: compat.compatible ? 1.01 : 1 }}
                                    whileTap={{ scale: compat.compatible ? 0.99 : 1 }}
                                    className={`
                    relative p-4 rounded-xl mb-2 cursor-pointer
                    transition-all duration-300 border
                    ${selected
                                            ? 'border-[var(--color-primary)] bg-[rgba(0,240,255,0.08)] shadow-[0_0_20px_rgba(0,240,255,0.15)]'
                                            : compat.compatible
                                                ? 'border-[var(--color-border)] hover:border-[rgba(0,240,255,0.3)] bg-[var(--color-bg-card)] hover:bg-[var(--color-bg-card-hover)]'
                                                : 'border-red-900/50 bg-red-950/20 opacity-60 cursor-not-allowed'}
                  `}
                                >
                                    {/* Top Row: Name + Price */}
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">{component.icon}</span>
                                                <h3
                                                    className={`text-sm font-bold truncate ${selected ? 'text-[var(--color-primary)]' : 'text-[var(--color-text)]'}`}
                                                    style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem' }}
                                                >
                                                    {component.name}
                                                </h3>
                                            </div>
                                            <p className="text-xs text-[var(--color-text-dim)] mt-0.5 ml-7">{component.brand}</p>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <div className="text-lg font-bold text-[var(--color-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                                                ${adjustedPrice}
                                            </div>
                                            {priceChange && (
                                                <div className={`text-[0.65rem] font-medium ${multiplier > 1 ? 'text-red-400' : 'text-green-400'}`}>
                                                    {multiplier > 1 ? '▲' : '▼'} {Math.round(Math.abs(multiplier - 1) * 100)}%
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Specs Row */}
                                    <div className="flex flex-wrap gap-1.5 ml-7 mb-2">
                                        {component.cores && (
                                            <span className="badge bg-[rgba(124,58,237,0.2)] text-purple-300 border border-purple-800/30">
                                                {component.cores}C/{component.threads}T
                                            </span>
                                        )}
                                        {component.baseClock && (
                                            <span className="badge bg-[rgba(59,130,246,0.15)] text-blue-300 border border-blue-800/30">
                                                {component.boostClock}
                                            </span>
                                        )}
                                        {component.vram && (
                                            <span className="badge bg-[rgba(16,185,129,0.15)] text-emerald-300 border border-emerald-800/30">
                                                {component.vram}
                                            </span>
                                        )}
                                        {component.speed && (
                                            <span className="badge bg-[rgba(245,158,11,0.15)] text-amber-300 border border-amber-800/30">
                                                {component.speed}
                                            </span>
                                        )}
                                        {component.capacity && (
                                            <span className="badge bg-[rgba(139,92,246,0.15)] text-violet-300 border border-violet-800/30">
                                                {component.capacity}
                                            </span>
                                        )}
                                        {component.wattage && (
                                            <span className="badge bg-[rgba(245,158,11,0.15)] text-amber-300 border border-amber-800/30">
                                                {component.wattage}W {component.efficiency}
                                            </span>
                                        )}
                                        {component.socket && (
                                            <span className="badge bg-[rgba(236,72,153,0.15)] text-pink-300 border border-pink-800/30">
                                                {component.socket}
                                            </span>
                                        )}
                                        {component.ramType && (
                                            <span className="badge bg-[rgba(245,158,11,0.15)] text-amber-300 border border-amber-800/30">
                                                {component.ramType}
                                            </span>
                                        )}
                                        {component.formFactor && typeof component.formFactor === 'string' && (
                                            <span className="badge bg-[rgba(100,116,139,0.15)] text-slate-300 border border-slate-700/30">
                                                {component.formFactor}
                                            </span>
                                        )}
                                        {component.style && (
                                            <span className="badge bg-[rgba(100,116,139,0.15)] text-slate-300 border border-slate-700/30">
                                                {component.style}
                                            </span>
                                        )}
                                        {component.readSpeed && (
                                            <span className="badge bg-[rgba(59,130,246,0.15)] text-blue-300 border border-blue-800/30">
                                                {component.readSpeed}
                                            </span>
                                        )}
                                    </div>

                                    {/* Performance Bar */}
                                    <div className="ml-7 flex items-center gap-2">
                                        <span className="text-[0.65rem] text-[var(--color-text-dim)] w-8" style={{ fontFamily: 'var(--font-display)' }}>
                                            {component.performance}
                                        </span>
                                        <div className="progress-bar flex-1">
                                            <div
                                                className="progress-bar-fill"
                                                style={{
                                                    width: `${component.performance}%`,
                                                    background: `linear-gradient(90deg, var(--color-primary), ${component.performance > 80 ? 'var(--color-secondary)' : 'var(--color-accent)'})`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Compatibility Warning */}
                                    {!compat.compatible && (
                                        <div className="mt-2 ml-7 text-[0.65rem] text-red-400 flex items-center gap-1">
                                            <span>⚠️</span> {compat.reason}
                                        </div>
                                    )}

                                    {/* Selected Indicator */}
                                    {selected && (
                                        <motion.div
                                            layoutId="selected-indicator"
                                            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[var(--color-primary)] flex items-center justify-center"
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                                        >
                                            <span className="text-xs text-[var(--color-bg-dark)] font-bold">✓</span>
                                        </motion.div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
