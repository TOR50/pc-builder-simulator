/**
 * App.jsx - Main PC Builder Simulator Application
 * Orchestrates the split-screen layout, state management, and gamification features.
 */
import { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ComponentSelector from './components/ComponentSelector';
import LivePreview from './components/LivePreview';
import BenchmarkModal from './components/BenchmarkModal';
import AchievementsPanel from './components/AchievementsPanel';
import CompatibilityWarnings from './components/CompatibilityWarnings';
import {
    checkCompatibility,
    calculateBenchmark,
    getTotalPrice,
    generatePriceFluctuation,
    checkAchievements,
} from './engine/compatibility';
import { useSoundEffects } from './hooks/useSoundEffects';

// Default empty build state
const emptyBuild = {
    cpu: null,
    gpu: null,
    ram: null,
    motherboard: null,
    storage: null,
    psu: null,
    cabinet: null,
};

export default function App() {
    // ── State ──
    const [build, setBuild] = useState({ ...emptyBuild });
    const [showBenchmark, setShowBenchmark] = useState(false);
    const [benchmarkResults, setBenchmarkResults] = useState(null);
    const [showAchievements, setShowAchievements] = useState(false);
    const [budgetMode, setBudgetMode] = useState(false);
    const [budgetLimit, setBudgetLimit] = useState(1000);
    const [marketFluctuation, setMarketFluctuation] = useState(false);
    const [priceMultipliers, setPriceMultipliers] = useState({});
    const [newAchievements, setNewAchievements] = useState([]);

    const { soundEnabled, setSoundEnabled, playClick, playSelect, playError, playBenchmark, playAchievement } =
        useSoundEffects();

    // ── Derived values ──
    const compatIssues = useMemo(() => checkCompatibility(build), [build]);
    const totalPrice = useMemo(() => getTotalPrice(build, priceMultipliers), [build, priceMultipliers]);
    const selectedCount = useMemo(() => Object.values(build).filter(Boolean).length, [build]);
    const allSelected = selectedCount === 7;
    const overBudget = budgetMode && totalPrice > budgetLimit;

    // Unlock achievements whenever build or benchmark results change
    const unlockedAchievements = useMemo(
        () => checkAchievements(build, benchmarkResults),
        [build, benchmarkResults]
    );

    // Track new achievement popups
    const [prevAchievementCount, setPrevAchievementCount] = useState(0);
    useEffect(() => {
        if (unlockedAchievements.length > prevAchievementCount) {
            const newest = unlockedAchievements.slice(prevAchievementCount);
            setNewAchievements(newest);
            playAchievement();
            setTimeout(() => setNewAchievements([]), 3000);
        }
        setPrevAchievementCount(unlockedAchievements.length);
    }, [unlockedAchievements.length]);

    // ── Handlers ──
    const handleSelect = useCallback(
        (category, component) => {
            setBuild((prev) => ({
                ...prev,
                [category]: prev[category]?.id === component.id ? null : component,
            }));
        },
        []
    );

    const handleBenchmark = useCallback(() => {
        if (!allSelected) return;
        playBenchmark();
        const results = calculateBenchmark(build);
        setBenchmarkResults(results);
        setShowBenchmark(true);
    }, [build, allSelected, playBenchmark]);

    const handleReset = useCallback(() => {
        playClick();
        setBuild({ ...emptyBuild });
        setBenchmarkResults(null);
    }, [playClick]);

    const toggleMarketFluctuation = useCallback(() => {
        playClick();
        setMarketFluctuation((prev) => {
            if (!prev) {
                setPriceMultipliers(generatePriceFluctuation());
                return true;
            }
            setPriceMultipliers({});
            return false;
        });
    }, [playClick]);

    const reshuffleMarket = useCallback(() => {
        if (marketFluctuation) {
            playClick();
            setPriceMultipliers(generatePriceFluctuation());
        }
    }, [marketFluctuation, playClick]);

    return (
        <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg-dark)' }}>
            {/* ═══════════ TOP BAR ═══════════ */}
            <header
                className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]"
                style={{ background: 'rgba(10,10,15,0.98)' }}
            >
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <motion.span
                        className="text-2xl"
                        animate={{ rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 4, repeat: Infinity }}
                    >
                        🖥️
                    </motion.span>
                    <div>
                        <h1
                            className="text-sm font-black tracking-widest glow-text"
                            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)' }}
                        >
                            PC BUILDER
                        </h1>
                        <p className="text-[0.6rem] text-[var(--color-text-dim)] tracking-wider" style={{ fontFamily: 'var(--font-display)' }}>
                            SIMULATOR
                        </p>
                    </div>
                </div>

                {/* Price display */}
                <div className="flex items-center gap-4">
                    {/* Total Price */}
                    <div className="text-right">
                        <p className="text-[0.6rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)', letterSpacing: '1px' }}>
                            TOTAL BUILD COST
                        </p>
                        <motion.p
                            key={totalPrice}
                            initial={{ scale: 1.2, color: '#fff' }}
                            animate={{ scale: 1, color: overBudget ? '#ef4444' : 'var(--color-primary)' }}
                            className="text-xl font-black"
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            ${totalPrice.toLocaleString()}
                        </motion.p>
                    </div>

                    {/* Budget indicator */}
                    {budgetMode && (
                        <div className="text-right">
                            <p className="text-[0.6rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)' }}>
                                BUDGET
                            </p>
                            <p
                                className={`text-sm font-bold ${overBudget ? 'text-red-400' : 'text-emerald-400'}`}
                                style={{ fontFamily: 'var(--font-display)' }}
                            >
                                ${budgetLimit.toLocaleString()}
                            </p>
                        </div>
                    )}

                    {/* Components count */}
                    <div
                        className="w-12 h-12 rounded-full flex items-center justify-center border-2"
                        style={{
                            borderColor: allSelected ? 'var(--color-success)' : 'var(--color-border)',
                            background: allSelected ? 'rgba(16,185,129,0.1)' : 'transparent',
                        }}
                    >
                        <span
                            className={`text-sm font-black ${allSelected ? 'text-emerald-400' : 'text-[var(--color-text-dim)]'}`}
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            {selectedCount}/7
                        </span>
                    </div>
                </div>
            </header>

            {/* ═══════════ TOOLBAR ═══════════ */}
            <div
                className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-[var(--color-border)]"
                style={{ background: 'rgba(15,15,22,0.95)' }}
            >
                {/* Benchmark button */}
                <button
                    onClick={handleBenchmark}
                    disabled={!allSelected}
                    className={`neon-btn text-[0.7rem] py-2 px-4 ${!allSelected ? 'opacity-30 cursor-not-allowed' : ''}`}
                >
                    🚀 RUN BENCHMARK
                </button>

                {/* Achievements */}
                <button
                    onClick={() => { setShowAchievements(true); playClick(); }}
                    className="neon-btn text-[0.7rem] py-2 px-4"
                    style={{ borderColor: 'var(--color-secondary)', color: 'var(--color-secondary)' }}
                >
                    🏆 ACHIEVEMENTS ({unlockedAchievements.length})
                </button>

                {/* Reset */}
                <button
                    onClick={handleReset}
                    className="neon-btn text-[0.7rem] py-2 px-4"
                    style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
                >
                    🗑️ RESET
                </button>

                <div className="flex-1" />

                {/* Budget Mode Toggle */}
                <div className="flex items-center gap-2">
                    <span className="text-[0.65rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)' }}>
                        💰 BUDGET
                    </span>
                    <button
                        onClick={() => { setBudgetMode(!budgetMode); playClick(); }}
                        className={`w-10 h-5 rounded-full transition-all duration-300 relative ${budgetMode ? 'bg-emerald-600' : 'bg-[var(--color-border)]'}`}
                    >
                        <div
                            className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-300 ${budgetMode ? 'left-5' : 'left-0.5'}`}
                        />
                    </button>
                    {budgetMode && (
                        <select
                            value={budgetLimit}
                            onChange={(e) => setBudgetLimit(Number(e.target.value))}
                            className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded px-2 py-1 text-[0.65rem] text-[var(--color-text)]"
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            <option value={800}>$800</option>
                            <option value={1000}>$1,000</option>
                            <option value={1500}>$1,500</option>
                            <option value={2000}>$2,000</option>
                            <option value={3000}>$3,000</option>
                            <option value={5000}>$5,000</option>
                        </select>
                    )}
                </div>

                {/* Market Fluctuation Toggle */}
                <div className="flex items-center gap-2 ml-2">
                    <span className="text-[0.65rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)' }}>
                        📈 MARKET
                    </span>
                    <button
                        onClick={toggleMarketFluctuation}
                        className={`w-10 h-5 rounded-full transition-all duration-300 relative ${marketFluctuation ? 'bg-amber-600' : 'bg-[var(--color-border)]'}`}
                    >
                        <div
                            className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-300 ${marketFluctuation ? 'left-5' : 'left-0.5'}`}
                        />
                    </button>
                    {marketFluctuation && (
                        <button
                            onClick={reshuffleMarket}
                            className="text-[0.65rem] text-amber-400 hover:text-amber-300 transition-colors"
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            🔀 Shuffle
                        </button>
                    )}
                </div>

                {/* Sound Toggle */}
                <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="text-lg ml-2 hover:scale-110 transition-transform"
                    title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
                >
                    {soundEnabled ? '🔊' : '🔇'}
                </button>
            </div>

            {/* ═══════════ MAIN CONTENT (Split Screen) ═══════════ */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* LEFT: Component Selector */}
                <div
                    className="lg:w-[50%] xl:w-[45%] border-r border-[var(--color-border)] overflow-hidden flex flex-col"
                    style={{ background: 'rgba(8,8,12,0.95)' }}
                >
                    <ComponentSelector
                        build={build}
                        onSelect={handleSelect}
                        priceMultipliers={priceMultipliers}
                        playClick={playClick}
                        playSelect={playSelect}
                        playError={playError}
                    />
                </div>

                {/* RIGHT: Live Preview */}
                <div
                    className="flex-1 overflow-y-auto"
                    style={{ background: 'linear-gradient(180deg, rgba(10,10,20,0.98) 0%, rgba(5,5,15,0.98) 100%)' }}
                >
                    <LivePreview build={build} />
                </div>
            </div>

            {/* ═══════════ BUDGET BAR (shown in budget mode) ═══════════ */}
            {budgetMode && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-4 py-2 border-t border-[var(--color-border)]"
                    style={{ background: 'rgba(10,10,15,0.98)' }}
                >
                    <div className="flex items-center gap-3">
                        <span className="text-[0.65rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)', width: '60px' }}>
                            ${totalPrice}
                        </span>
                        <div className="progress-bar flex-1">
                            <motion.div
                                className="progress-bar-fill"
                                animate={{ width: `${Math.min((totalPrice / budgetLimit) * 100, 100)}%` }}
                                transition={{ duration: 0.5 }}
                                style={{
                                    background: overBudget
                                        ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                                        : totalPrice / budgetLimit > 0.8
                                            ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                                            : 'linear-gradient(90deg, #10b981, #059669)',
                                }}
                            />
                        </div>
                        <span className="text-[0.65rem] text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-display)', width: '60px', textAlign: 'right' }}>
                            ${budgetLimit}
                        </span>
                    </div>
                </motion.div>
            )}

            {/* ═══════════ OVERLAYS ═══════════ */}
            <CompatibilityWarnings issues={compatIssues} />

            <AnimatePresence>
                {showBenchmark && benchmarkResults && (
                    <BenchmarkModal
                        results={benchmarkResults}
                        onClose={() => setShowBenchmark(false)}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showAchievements && (
                    <AchievementsPanel
                        unlockedIds={unlockedAchievements}
                        onClose={() => setShowAchievements(false)}
                    />
                )}
            </AnimatePresence>

            {/* New Achievement Toast */}
            <AnimatePresence>
                {newAchievements.length > 0 && (
                    <motion.div
                        className="fixed top-4 left-1/2 z-50 -translate-x-1/2"
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                    >
                        <div className="glass-card px-6 py-3 border border-[var(--color-secondary)] shadow-[0_0_30px_rgba(255,0,229,0.2)] flex items-center gap-3">
                            <span className="text-2xl">🏆</span>
                            <div>
                                <p className="text-xs font-bold text-[var(--color-secondary)]" style={{ fontFamily: 'var(--font-display)' }}>
                                    ACHIEVEMENT UNLOCKED!
                                </p>
                                <p className="text-[0.7rem] text-[var(--color-text)]">
                                    {newAchievements.length} new badge{newAchievements.length > 1 ? 's' : ''}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
