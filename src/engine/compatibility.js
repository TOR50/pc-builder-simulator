/**
 * Compatibility Engine
 * Validates component compatibility and returns warnings/errors.
 */

/**
 * Check if selected components are compatible.
 * @param {Object} build - The current build state { cpu, gpu, ram, motherboard, storage, psu, cabinet }
 * @returns {Array} Array of { type: 'error'|'warning', message: string }
 */
export function checkCompatibility(build) {
    const issues = [];

    // CPU ↔ Motherboard socket check
    if (build.cpu && build.motherboard) {
        if (build.cpu.socket !== build.motherboard.socket) {
            issues.push({
                type: 'error',
                message: `Socket mismatch: ${build.cpu.name} uses ${build.cpu.socket} but ${build.motherboard.name} uses ${build.motherboard.socket}.`,
            });
        }
    }

    // RAM ↔ Motherboard type check (DDR4 vs DDR5)
    if (build.ram && build.motherboard) {
        if (build.ram.type !== build.motherboard.ramType) {
            issues.push({
                type: 'error',
                message: `RAM incompatible: ${build.ram.name} is ${build.ram.type} but ${build.motherboard.name} requires ${build.motherboard.ramType}.`,
            });
        }
    }

    // Cabinet ↔ Motherboard form factor
    if (build.cabinet && build.motherboard) {
        if (!build.cabinet.formFactor.includes(build.motherboard.formFactor)) {
            issues.push({
                type: 'error',
                message: `Case ${build.cabinet.name} doesn't support ${build.motherboard.formFactor} motherboards.`,
            });
        }
    }

    // PSU wattage check
    if (build.psu) {
        const totalTdp = (build.cpu?.tdp || 0) + (build.gpu?.tdp || 0) + 100; // +100 for mobo, ram, storage, fans
        if (build.psu.wattage < totalTdp) {
            issues.push({
                type: 'error',
                message: `PSU insufficient: ${build.psu.name} (${build.psu.wattage}W) can't handle estimated ${totalTdp}W system draw.`,
            });
        } else if (build.psu.wattage < totalTdp * 1.2) {
            issues.push({
                type: 'warning',
                message: `PSU cutting it close: ${build.psu.wattage}W for ~${totalTdp}W draw. Consider 20% headroom.`,
            });
        }
    }

    return issues;
}

/**
 * Check if a specific component is compatible with the current build.
 * Used to grey out or warn on incompatible options in the selector.
 * @param {string} category - 'cpu', 'gpu', 'ram', 'motherboard', 'storage', 'psu', 'cabinet'
 * @param {Object} component - The component to check
 * @param {Object} build - Current build state
 * @returns {{ compatible: boolean, reason: string|null }}
 */
export function isComponentCompatible(category, component, build) {
    switch (category) {
        case 'cpu':
            if (build.motherboard && component.socket !== build.motherboard.socket) {
                return { compatible: false, reason: `Requires ${component.socket}, board has ${build.motherboard.socket}` };
            }
            break;
        case 'motherboard':
            if (build.cpu && component.socket !== build.cpu.socket) {
                return { compatible: false, reason: `${component.socket} socket ≠ CPU ${build.cpu.socket}` };
            }
            if (build.ram && component.ramType !== build.ram.type) {
                return { compatible: false, reason: `Supports ${component.ramType}, RAM is ${build.ram.type}` };
            }
            if (build.cabinet && !build.cabinet.formFactor.includes(component.formFactor)) {
                return { compatible: false, reason: `${component.formFactor} doesn't fit ${build.cabinet.name}` };
            }
            break;
        case 'ram':
            if (build.motherboard && component.type !== build.motherboard.ramType) {
                return { compatible: false, reason: `${component.type} ≠ board supports ${build.motherboard.ramType}` };
            }
            break;
        case 'cabinet':
            if (build.motherboard && !component.formFactor.includes(build.motherboard.formFactor)) {
                return { compatible: false, reason: `Doesn't fit ${build.motherboard.formFactor} board` };
            }
            break;
        case 'psu':
            {
                const totalTdp = (build.cpu?.tdp || 0) + (build.gpu?.tdp || 0) + 100;
                if (component.wattage < totalTdp) {
                    return { compatible: false, reason: `${component.wattage}W < ${totalTdp}W required` };
                }
            }
            break;
        default:
            break;
    }
    return { compatible: true, reason: null };
}

/**
 * Calculate benchmark scores.
 * @param {Object} build - Current build state
 * @returns {Object} Benchmark results
 */
export function calculateBenchmark(build) {
    const cpuScore = (build.cpu?.performance || 0) * 0.3;
    const gpuScore = (build.gpu?.performance || 0) * 0.4;
    const ramScore = (build.ram?.performance || 0) * 0.15;
    const storageScore = (build.storage?.performance || 0) * 0.1;

    // PSU stability: good PSU = full score, underpowered = penalty
    let psuFactor = 1;
    if (build.psu) {
        const totalTdp = (build.cpu?.tdp || 0) + (build.gpu?.tdp || 0) + 100;
        const headroom = build.psu.wattage / totalTdp;
        psuFactor = Math.min(headroom, 1.2) / 1.2; // Normalize: 1.2x headroom = 1.0 factor
    }
    const psuScore = (build.psu?.performance || 0) * 0.05 * psuFactor;

    const totalScore = Math.round(cpuScore + gpuScore + ramScore + storageScore + psuScore);

    // Rating
    let rating, ratingColor;
    if (totalScore >= 85) {
        rating = 'Platinum';
        ratingColor = '#E5E4E2';
    } else if (totalScore >= 70) {
        rating = 'Gold';
        ratingColor = '#FFD700';
    } else if (totalScore >= 50) {
        rating = 'Silver';
        ratingColor = '#C0C0C0';
    } else {
        rating = 'Bronze';
        ratingColor = '#CD7F32';
    }

    // FPS estimates (loosely based on GPU perf + CPU influence)
    const gpuPerf = build.gpu?.performance || 0;
    const cpuPerf = build.cpu?.performance || 0;
    const fpsBase = (gpuPerf * 0.75 + cpuPerf * 0.25);

    const fps = {
        aaa: Math.round(fpsBase * 1.2 + 15),       // AAA titles ~60-130 FPS range
        esports: Math.round(fpsBase * 3.5 + 40),    // Esports ~200-400+ FPS
        indie: Math.round(fpsBase * 2.5 + 60),      // Indie ~120-300 FPS
    };

    const renderingScore = Math.round(cpuPerf * 0.6 + gpuPerf * 0.3 + (build.ram?.performance || 0) * 0.1);
    const productivityScore = Math.round(cpuPerf * 0.5 + (build.ram?.performance || 0) * 0.3 + (build.storage?.performance || 0) * 0.2);

    return {
        totalScore,
        rating,
        ratingColor,
        fps,
        renderingScore,
        productivityScore,
        breakdown: {
            cpu: Math.round(cpuScore),
            gpu: Math.round(gpuScore),
            ram: Math.round(ramScore),
            storage: Math.round(storageScore),
            psu: Math.round(psuScore),
        },
    };
}

/**
 * Get total price of the current build.
 * @param {Object} build - Current build state
 * @param {Object} priceMultipliers - Optional price fluctuation multipliers { cpu: 1.1, gpu: 0.9, ... }
 * @returns {number}
 */
export function getTotalPrice(build, priceMultipliers = {}) {
    let total = 0;
    for (const [key, component] of Object.entries(build)) {
        if (component) {
            const multiplier = priceMultipliers[key] || 1;
            total += Math.round(component.price * multiplier);
        }
    }
    return total;
}

/**
 * Generate random price multipliers for "Market Fluctuation" mode.
 * @returns {Object} Multipliers per category, e.g. { cpu: 1.05, gpu: 0.92, ... }
 */
export function generatePriceFluctuation() {
    const categories = ['cpu', 'gpu', 'ram', 'motherboard', 'storage', 'psu', 'cabinet'];
    const multipliers = {};
    categories.forEach((cat) => {
        // Random fluctuation between -15% and +20%
        multipliers[cat] = +(0.85 + Math.random() * 0.35).toFixed(2);
    });
    return multipliers;
}

/**
 * Check which achievements have been unlocked.
 * @param {Object} build - Current build
 * @param {Object|null} benchmarkResults - Results from benchmark (if run)
 * @returns {string[]} Array of achievement IDs
 */
export function checkAchievements(build, benchmarkResults = null) {
    const unlocked = [];
    const allSelected = build.cpu && build.gpu && build.ram && build.motherboard && build.storage && build.psu && build.cabinet;

    if (allSelected) {
        unlocked.push('first-build');

        const total = getTotalPrice(build);
        if (total <= 1000) unlocked.push('budget-master');
        if (total > 5000) unlocked.push('no-money-left');

        // Team achievements
        if (build.cpu?.brand === 'AMD' && build.gpu?.brand === 'AMD') unlocked.push('amd-fan');
        if (build.cpu?.brand === 'Intel') unlocked.push('intel-fan');
        if (build.gpu?.brand === 'NVIDIA') unlocked.push('nvidia-fan');

        // Compatibility check
        const issues = checkCompatibility(build);
        if (issues.length === 0) unlocked.push('perfect-compat');
    }

    // Storage type
    if (build.storage?.type === 'NVMe SSD') unlocked.push('speed-demon');

    // Benchmark achievements
    if (benchmarkResults) {
        const { rating } = benchmarkResults;
        if (rating === 'Bronze') unlocked.push('benchmark-bronze');
        if (rating === 'Silver') unlocked.push('benchmark-silver');
        if (rating === 'Gold') unlocked.push('benchmark-gold');
        if (rating === 'Platinum') unlocked.push('benchmark-platinum');
    }

    return unlocked;
}
