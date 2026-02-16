/**
 * AchievementsPanel - Shows unlocked achievement badges.
 */
import { motion, AnimatePresence } from 'framer-motion';
import { achievements } from '../data/components';

export default function AchievementsPanel({ unlockedIds, onClose }) {
    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

            <motion.div
                className="relative glass-card p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
                initial={{ scale: 0.8, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
                <h3
                    className="text-lg font-bold text-center mb-1"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)', letterSpacing: '3px' }}
                >
                    🏆 ACHIEVEMENTS
                </h3>
                <div className="w-24 h-0.5 mx-auto mb-5" style={{ background: 'linear-gradient(90deg, transparent, var(--color-primary), transparent)' }} />

                <div className="grid grid-cols-2 gap-3">
                    {achievements.map((ach, i) => {
                        const unlocked = unlockedIds.includes(ach.id);
                        return (
                            <motion.div
                                key={ach.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className={`
                  glass-card p-3 flex items-start gap-3 transition-all duration-300
                  ${unlocked
                                        ? 'border border-[var(--color-primary)] shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                                        : 'opacity-40 border border-[var(--color-border)]'}
                `}
                            >
                                <span className="text-2xl">{ach.icon}</span>
                                <div className="flex-1 min-w-0">
                                    <h4
                                        className={`text-xs font-bold truncate ${unlocked ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-dim)]'}`}
                                        style={{ fontFamily: 'var(--font-display)' }}
                                    >
                                        {ach.name}
                                    </h4>
                                    <p className="text-[0.6rem] text-[var(--color-text-dim)] mt-0.5 leading-tight">
                                        {ach.description}
                                    </p>
                                    {unlocked && (
                                        <span className="badge bg-[rgba(16,185,129,0.15)] text-emerald-400 border border-emerald-800/30 mt-1">
                                            ✓ Unlocked
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                <div className="text-center mt-5">
                    <p className="text-xs text-[var(--color-text-dim)] mb-3" style={{ fontFamily: 'var(--font-display)' }}>
                        {unlockedIds.length} / {achievements.length} UNLOCKED
                    </p>
                    <button onClick={onClose} className="neon-btn">CLOSE</button>
                </div>
            </motion.div>
        </motion.div>
    );
}
