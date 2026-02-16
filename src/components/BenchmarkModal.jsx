/**
 * BenchmarkModal - Gaming-style benchmark results overlay.
 * Shows animated loading, then FPS, rendering, productivity scores in a dashboard.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function AnimatedNumber({ value, duration = 1500 }) {
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        let start = 0;
        const increment = value / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= value) {
                setDisplay(value);
                clearInterval(timer);
            } else {
                setDisplay(Math.round(start));
            }
        }, 16);
        return () => clearInterval(timer);
    }, [value, duration]);

    return <span>{display}</span>;
}

function ScoreBar({ label, value, maxValue = 100, color }) {
    return (
        <div className="mb-3">
            <div className="flex justify-between mb-1">
                <span className="text-xs text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)' }}>{label}</span>
                <span className="text-xs font-bold" style={{ color, fontFamily: 'var(--font-display)' }}>
                    <AnimatedNumber value={value} />
                </span>
            </div>
            <div className="progress-bar">
                <motion.div
                    className="progress-bar-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((value / maxValue) * 100, 100)}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                    style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }}
                />
            </div>
        </div>
    );
}

export default function BenchmarkModal({ results, onClose }) {
    const [phase, setPhase] = useState('loading'); // 'loading' | 'results'

    useEffect(() => {
        const timer = setTimeout(() => setPhase('results'), 3000);
        return () => clearTimeout(timer);
    }, []);

    if (!results) return null;

    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <motion.div
                className="relative glass-card p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                style={{ border: `2px solid ${results.ratingColor}40` }}
            >
                <AnimatePresence mode="wait">
                    {phase === 'loading' ? (
                        <motion.div
                            key="loading"
                            className="flex flex-col items-center justify-center py-12"
                            exit={{ opacity: 0, scale: 0.9 }}
                        >
                            {/* Loading animation */}
                            <motion.div
                                className="w-24 h-24 rounded-full border-4 border-transparent mb-6"
                                style={{ borderTopColor: 'var(--color-primary)', borderRightColor: 'var(--color-secondary)' }}
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            />
                            <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)' }}>
                                RUNNING BENCHMARK
                            </h3>
                            {/* Scan lines */}
                            <div className="w-full max-w-xs mt-4">
                                {['Initializing GPU...', 'Loading test scenes...', 'Running stress test...'].map((text, i) => (
                                    <motion.p
                                        key={text}
                                        className="text-xs text-[var(--color-text-dim)] mb-1"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.8 }}
                                        style={{ fontFamily: 'var(--font-display)' }}
                                    >
                                        {'>'} {text}
                                    </motion.p>
                                ))}
                            </div>
                            {/* Progress bar */}
                            <div className="w-full max-w-xs mt-4 progress-bar">
                                <motion.div
                                    className="progress-bar-fill"
                                    initial={{ width: '0%' }}
                                    animate={{ width: '100%' }}
                                    transition={{ duration: 2.8, ease: 'easeInOut' }}
                                    style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))' }}
                                />
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="results"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            {/* Header */}
                            <div className="text-center mb-6">
                                <h3 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)' }}>
                                    BENCHMARK RESULTS
                                </h3>
                                <div className="w-32 h-0.5 mx-auto" style={{ background: `linear-gradient(90deg, transparent, ${results.ratingColor}, transparent)` }} />
                            </div>

                            {/* Overall Score */}
                            <div className="text-center mb-6">
                                <motion.div
                                    className="inline-block rounded-full w-32 h-32 flex items-center justify-center mx-auto"
                                    style={{
                                        border: `4px solid ${results.ratingColor}`,
                                        boxShadow: `0 0 30px ${results.ratingColor}40`,
                                    }}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                                >
                                    <div>
                                        <div className="text-4xl font-black" style={{ fontFamily: 'var(--font-display)', color: results.ratingColor }}>
                                            <AnimatedNumber value={results.totalScore} />
                                        </div>
                                        <div className="text-[0.65rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)' }}>
                                            / 100
                                        </div>
                                    </div>
                                </motion.div>
                                <motion.div
                                    className="mt-3 text-lg font-bold uppercase tracking-widest"
                                    style={{ fontFamily: 'var(--font-display)', color: results.ratingColor }}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.8 }}
                                >
                                    {results.rating === 'Platinum' && '💎 '}
                                    {results.rating === 'Gold' && '🥇 '}
                                    {results.rating === 'Silver' && '🥈 '}
                                    {results.rating === 'Bronze' && '🥉 '}
                                    {results.rating}
                                </motion.div>
                            </div>

                            {/* FPS Results */}
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                {[
                                    { label: 'AAA GAMES', value: results.fps.aaa, unit: 'FPS', icon: '🎮' },
                                    { label: 'ESPORTS', value: results.fps.esports, unit: 'FPS', icon: '⚡' },
                                    { label: 'INDIE', value: results.fps.indie, unit: 'FPS', icon: '🕹️' },
                                ].map((item, i) => (
                                    <motion.div
                                        key={item.label}
                                        className="glass-card p-4 text-center"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.5 + i * 0.15 }}
                                    >
                                        <div className="text-xl mb-1">{item.icon}</div>
                                        <div className="text-2xl font-black text-[var(--color-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                                            <AnimatedNumber value={item.value} />
                                        </div>
                                        <div className="text-[0.6rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)' }}>
                                            {item.unit}
                                        </div>
                                        <div className="text-[0.55rem] text-[var(--color-text-dim)] mt-1" style={{ fontFamily: 'var(--font-display)' }}>
                                            {item.label}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Score Breakdown */}
                            <div className="glass-card p-4 mb-6">
                                <h4 className="text-xs font-bold mb-3 text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)', letterSpacing: '2px' }}>
                                    COMPONENT BREAKDOWN
                                </h4>
                                <ScoreBar label="CPU (30%)" value={results.breakdown.cpu} maxValue={30} color="#00f0ff" />
                                <ScoreBar label="GPU (40%)" value={results.breakdown.gpu} maxValue={40} color="#ff00e5" />
                                <ScoreBar label="RAM (15%)" value={results.breakdown.ram} maxValue={15} color="#7c3aed" />
                                <ScoreBar label="Storage (10%)" value={results.breakdown.storage} maxValue={10} color="#10b981" />
                                <ScoreBar label="PSU (5%)" value={results.breakdown.psu} maxValue={5} color="#f59e0b" />
                            </div>

                            {/* Other Scores */}
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="glass-card p-4 text-center">
                                    <div className="text-sm mb-1">🎨</div>
                                    <div className="text-xl font-black text-purple-400" style={{ fontFamily: 'var(--font-display)' }}>
                                        <AnimatedNumber value={results.renderingScore} />
                                    </div>
                                    <div className="text-[0.6rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)' }}>
                                        RENDERING
                                    </div>
                                </div>
                                <div className="glass-card p-4 text-center">
                                    <div className="text-sm mb-1">💼</div>
                                    <div className="text-xl font-black text-emerald-400" style={{ fontFamily: 'var(--font-display)' }}>
                                        <AnimatedNumber value={results.productivityScore} />
                                    </div>
                                    <div className="text-[0.6rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)' }}>
                                        PRODUCTIVITY
                                    </div>
                                </div>
                            </div>

                            {/* Close Button */}
                            <div className="text-center">
                                <button onClick={onClose} className="neon-btn">
                                    CLOSE
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </motion.div>
    );
}
