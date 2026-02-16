/**
 * LivePreview - Right panel showing an animated SVG PC case
 * that updates as components are selected.
 * Shows RGB lighting effects and animates component installation.
 */
import { motion, AnimatePresence } from 'framer-motion';

// Component slot positions inside the case SVG
const slotPositions = {
    motherboard: { x: 80, y: 60, w: 200, h: 220 },
    cpu: { x: 160, y: 95, w: 60, h: 60 },
    ram: { x: 240, y: 80, w: 20, h: 80 },
    gpu: { x: 100, y: 195, w: 180, h: 50 },
    storage: { x: 85, y: 265, w: 80, h: 24 },
    psu: { x: 85, y: 315, w: 180, h: 45 },
};

// Animation for installing a component
const installAnimation = {
    initial: { opacity: 0, scale: 0.5, y: -50 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.5, y: 50 },
    transition: { type: 'spring', stiffness: 300, damping: 20 },
};

function RGBStrip({ x, y, width, height, delay = 0 }) {
    return (
        <motion.rect
            x={x} y={y} width={width} height={height} rx={2}
            initial={{ opacity: 0 }}
            animate={{
                opacity: [0.3, 0.8, 0.3],
                fill: ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#0088ff', '#8800ff', '#ff0000'],
            }}
            transition={{
                opacity: { duration: 2, repeat: Infinity, ease: 'easeInOut', delay },
                fill: { duration: 4, repeat: Infinity, ease: 'linear', delay },
            }}
        />
    );
}

export default function LivePreview({ build }) {
    const hasAnyComponent = Object.values(build).some(Boolean);
    const allSelected = Object.values(build).every(Boolean);

    return (
        <div className="h-full flex flex-col items-center justify-center p-6 relative">
            {/* Title */}
            <h2
                className="text-lg font-bold text-center mb-4 glow-text"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)', letterSpacing: '3px' }}
            >
                LIVE BUILD PREVIEW
            </h2>

            {/* PC Case SVG */}
            <div className="relative w-full max-w-[400px] aspect-[3/4]">
                <svg
                    viewBox="0 0 360 420"
                    className="w-full h-full drop-shadow-2xl"
                    style={{ filter: allSelected ? 'drop-shadow(0 0 30px rgba(0,240,255,0.3))' : undefined }}
                >
                    {/* Case body */}
                    <defs>
                        <linearGradient id="caseGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#1e1e2e" />
                            <stop offset="100%" stopColor="#0a0a15" />
                        </linearGradient>
                        <linearGradient id="glassPanelGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
                            <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
                        </linearGradient>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Outer case */}
                    <rect x="30" y="20" width="300" height="380" rx="12" fill="url(#caseGrad)" stroke="#333" strokeWidth="2" />

                    {/* Glass side panel */}
                    <rect x="45" y="35" width="270" height="350" rx="8" fill="url(#glassPanelGrad)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

                    {/* RGB strips along edges */}
                    {hasAnyComponent && (
                        <>
                            <RGBStrip x={45} y={35} width={270} height={3} delay={0} />
                            <RGBStrip x={45} y={382} width={270} height={3} delay={0.5} />
                            <RGBStrip x={45} y={35} width={3} height={350} delay={1} />
                            <RGBStrip x={312} y={35} width={3} height={350} delay={1.5} />
                        </>
                    )}

                    {/* Empty slot outlines */}
                    {Object.entries(slotPositions).map(([key, pos]) => (
                        <rect
                            key={key}
                            x={pos.x}
                            y={pos.y}
                            width={pos.w}
                            height={pos.h}
                            rx={4}
                            fill="none"
                            stroke={build[key] ? 'transparent' : 'rgba(255,255,255,0.05)'}
                            strokeDasharray="4 4"
                            strokeWidth={1}
                        />
                    ))}

                    {/* Slot labels when empty */}
                    {Object.entries(slotPositions).map(([key, pos]) => (
                        !build[key] && (
                            <text
                                key={`label-${key}`}
                                x={pos.x + pos.w / 2}
                                y={pos.y + pos.h / 2 + 4}
                                textAnchor="middle"
                                fill="rgba(255,255,255,0.15)"
                                fontSize="10"
                                fontFamily="var(--font-display)"
                            >
                                {key.toUpperCase()}
                            </text>
                        )
                    ))}

                    {/* MOTHERBOARD */}
                    <AnimatePresence>
                        {build.motherboard && (
                            <motion.g {...installAnimation}>
                                <rect
                                    x={slotPositions.motherboard.x}
                                    y={slotPositions.motherboard.y}
                                    width={slotPositions.motherboard.w}
                                    height={slotPositions.motherboard.h}
                                    rx={4}
                                    fill="#1a2a1a"
                                    stroke={build.motherboard.color || '#2a4a2a'}
                                    strokeWidth={1.5}
                                />
                                {/* Board traces */}
                                {[80, 120, 160, 200].map((ly) => (
                                    <line key={ly} x1={90} y1={ly} x2={270} y2={ly} stroke="rgba(0,255,100,0.08)" strokeWidth="0.5" />
                                ))}
                                {[120, 160, 200, 240].map((lx) => (
                                    <line key={lx} x1={lx} y1={70} x2={lx} y2={270} stroke="rgba(0,255,100,0.08)" strokeWidth="0.5" />
                                ))}
                                <text x={180} y={278} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="7" fontFamily="var(--font-display)">
                                    {build.motherboard.brand} {build.motherboard.name.split(' ').slice(-1)}
                                </text>
                            </motion.g>
                        )}
                    </AnimatePresence>

                    {/* CPU */}
                    <AnimatePresence>
                        {build.cpu && (
                            <motion.g {...installAnimation}>
                                <rect
                                    x={slotPositions.cpu.x}
                                    y={slotPositions.cpu.y}
                                    width={slotPositions.cpu.w}
                                    height={slotPositions.cpu.h}
                                    rx={4}
                                    fill="#2a2a3a"
                                    stroke={build.cpu.color || '#555'}
                                    strokeWidth={1.5}
                                />
                                {/* CPU die */}
                                <rect x={170} y={105} width={40} height={40} rx={2} fill="#444" stroke={build.cpu.color} strokeWidth={1} />
                                {/* Heat spreader shine */}
                                <rect x={175} y={110} width={12} height={30} rx={1} fill="rgba(255,255,255,0.08)" />
                                <text x={190} y={155} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="6" fontFamily="var(--font-display)">
                                    {build.cpu.brand}
                                </text>
                            </motion.g>
                        )}
                    </AnimatePresence>

                    {/* RAM */}
                    <AnimatePresence>
                        {build.ram && (
                            <motion.g {...installAnimation}>
                                {[0, 14].map((offset) => (
                                    <g key={offset}>
                                        <rect
                                            x={slotPositions.ram.x + offset}
                                            y={slotPositions.ram.y}
                                            width={10}
                                            height={slotPositions.ram.h}
                                            rx={2}
                                            fill="#1a1a2e"
                                            stroke="#4a4a6a"
                                            strokeWidth={1}
                                        />
                                        {/* RAM RGB top */}
                                        <motion.rect
                                            x={slotPositions.ram.x + offset}
                                            y={slotPositions.ram.y}
                                            width={10}
                                            height={8}
                                            rx={2}
                                            animate={{
                                                fill: ['#ff0000', '#00ff00', '#0000ff', '#ff00ff', '#ff0000'],
                                            }}
                                            transition={{ duration: 3, repeat: Infinity, delay: offset * 0.3 }}
                                        />
                                    </g>
                                ))}
                            </motion.g>
                        )}
                    </AnimatePresence>

                    {/* GPU */}
                    <AnimatePresence>
                        {build.gpu && (
                            <motion.g {...installAnimation}>
                                <rect
                                    x={slotPositions.gpu.x}
                                    y={slotPositions.gpu.y}
                                    width={slotPositions.gpu.w}
                                    height={slotPositions.gpu.h}
                                    rx={4}
                                    fill="#1e1e28"
                                    stroke={build.gpu.color || '#555'}
                                    strokeWidth={1.5}
                                />
                                {/* Fan circles */}
                                {[140, 200, 260].map((cx) => (
                                    <g key={cx}>
                                        <circle cx={cx} cy={220} r={18} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
                                        <motion.g
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                            style={{ transformOrigin: `${cx}px 220px` }}
                                        >
                                            {[0, 60, 120, 180, 240, 300].map((angle) => (
                                                <line
                                                    key={angle}
                                                    x1={cx}
                                                    y1={220}
                                                    x2={cx + 14 * Math.cos((angle * Math.PI) / 180)}
                                                    y2={220 + 14 * Math.sin((angle * Math.PI) / 180)}
                                                    stroke="rgba(255,255,255,0.15)"
                                                    strokeWidth={2}
                                                />
                                            ))}
                                        </motion.g>
                                    </g>
                                ))}
                                <text x={120} y={242} fill="rgba(255,255,255,0.4)" fontSize="6" fontFamily="var(--font-display)">
                                    {build.gpu.brand} {build.gpu.name}
                                </text>
                            </motion.g>
                        )}
                    </AnimatePresence>

                    {/* Storage */}
                    <AnimatePresence>
                        {build.storage && (
                            <motion.g {...installAnimation}>
                                <rect
                                    x={slotPositions.storage.x}
                                    y={slotPositions.storage.y}
                                    width={slotPositions.storage.w}
                                    height={slotPositions.storage.h}
                                    rx={3}
                                    fill={build.storage.type === 'HDD' ? '#2a2a2a' : '#1a1a3a'}
                                    stroke={build.storage.color || '#555'}
                                    strokeWidth={1}
                                />
                                <text x={125} y={280} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="7" fontFamily="var(--font-display)">
                                    {build.storage.type === 'HDD' ? '💿' : '⚡'} {build.storage.capacity}
                                </text>
                            </motion.g>
                        )}
                    </AnimatePresence>

                    {/* PSU */}
                    <AnimatePresence>
                        {build.psu && (
                            <motion.g {...installAnimation}>
                                <rect
                                    x={slotPositions.psu.x}
                                    y={slotPositions.psu.y}
                                    width={slotPositions.psu.w}
                                    height={slotPositions.psu.h}
                                    rx={4}
                                    fill="#1a1a1a"
                                    stroke="#444"
                                    strokeWidth={1.5}
                                />
                                {/* PSU fan */}
                                <circle cx={175} cy={337} r={16} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
                                <motion.g
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                                    style={{ transformOrigin: '175px 337px' }}
                                >
                                    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                                        <line
                                            key={a}
                                            x1={175}
                                            y1={337}
                                            x2={175 + 12 * Math.cos((a * Math.PI) / 180)}
                                            y2={337 + 12 * Math.sin((a * Math.PI) / 180)}
                                            stroke="rgba(255,255,255,0.1)"
                                            strokeWidth={1.5}
                                        />
                                    ))}
                                </motion.g>
                                <text x={175} y={358} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="var(--font-display)">
                                    {build.psu.wattage}W
                                </text>
                            </motion.g>
                        )}
                    </AnimatePresence>

                    {/* Case front panel I/O indicators */}
                    <circle cx={335} cy={50} r={3} fill={hasAnyComponent ? '#00ff00' : '#333'} />
                    <circle cx={335} cy={62} r={3} fill={hasAnyComponent ? '#ff8800' : '#333'} />
                </svg>

                {/* Cabinet label overlay */}
                {build.cabinet && (
                    <motion.div
                        className="absolute bottom-0 left-0 right-0 text-center py-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <span
                            className="text-xs text-[var(--color-text-dim)]"
                            style={{ fontFamily: 'var(--font-display)', letterSpacing: '2px' }}
                        >
                            🖥️ {build.cabinet.brand} {build.cabinet.name}
                        </span>
                    </motion.div>
                )}
            </div>

            {/* Build summary chips */}
            <div className="flex flex-wrap gap-2 mt-4 justify-center max-w-[400px]">
                {Object.entries(build).map(([key, component]) => (
                    component && (
                        <motion.span
                            key={key}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="badge bg-[rgba(0,240,255,0.08)] text-[var(--color-primary)] border border-[rgba(0,240,255,0.2)] text-[0.6rem]"
                        >
                            {component.icon || '•'} {component.name}
                        </motion.span>
                    )
                ))}
            </div>
        </div>
    );
}
