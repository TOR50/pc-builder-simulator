/**
 * CompatibilityWarnings - Floating notifications for compatibility issues.
 */
import { motion, AnimatePresence } from 'framer-motion';

export default function CompatibilityWarnings({ issues }) {
    if (issues.length === 0) return null;

    return (
        <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2 max-w-sm">
            <AnimatePresence>
                {issues.map((issue, i) => (
                    <motion.div
                        key={`${issue.message}-${i}`}
                        initial={{ opacity: 0, x: 50, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 50, scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        className={`
              glass-card p-3 flex items-start gap-2
              ${issue.type === 'error'
                                ? 'border border-red-600/40 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                                : 'border border-amber-600/40 shadow-[0_0_15px_rgba(245,158,11,0.15)]'}
            `}
                    >
                        <span className="text-lg flex-shrink-0">
                            {issue.type === 'error' ? '❌' : '⚠️'}
                        </span>
                        <p className="text-xs text-[var(--color-text)] leading-relaxed">
                            {issue.message}
                        </p>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
