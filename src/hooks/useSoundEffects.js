/**
 * Sound Effects Hook
 * Provides simple sound effects using Web Audio API.
 */
import { useCallback, useRef, useState } from 'react';

// Generate a simple tone using Web Audio API
function playTone(audioCtx, frequency, duration, type = 'sine', volume = 0.15) {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
}

export function useSoundEffects() {
    const [soundEnabled, setSoundEnabled] = useState(true);
    const audioCtxRef = useRef(null);

    const getCtx = useCallback(() => {
        if (!audioCtxRef.current) {
            audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        return audioCtxRef.current;
    }, []);

    const playClick = useCallback(() => {
        if (!soundEnabled) return;
        const ctx = getCtx();
        playTone(ctx, 800, 0.08, 'square', 0.08);
    }, [soundEnabled, getCtx]);

    const playSelect = useCallback(() => {
        if (!soundEnabled) return;
        const ctx = getCtx();
        playTone(ctx, 523, 0.1, 'sine', 0.1);
        setTimeout(() => playTone(ctx, 659, 0.1, 'sine', 0.1), 60);
        setTimeout(() => playTone(ctx, 784, 0.15, 'sine', 0.1), 120);
    }, [soundEnabled, getCtx]);

    const playError = useCallback(() => {
        if (!soundEnabled) return;
        const ctx = getCtx();
        playTone(ctx, 200, 0.3, 'sawtooth', 0.08);
    }, [soundEnabled, getCtx]);

    const playBenchmark = useCallback(() => {
        if (!soundEnabled) return;
        const ctx = getCtx();
        [440, 554, 659, 880].forEach((freq, i) => {
            setTimeout(() => playTone(ctx, freq, 0.2, 'sine', 0.1), i * 150);
        });
    }, [soundEnabled, getCtx]);

    const playAchievement = useCallback(() => {
        if (!soundEnabled) return;
        const ctx = getCtx();
        [523, 659, 784, 1047].forEach((freq, i) => {
            setTimeout(() => playTone(ctx, freq, 0.25, 'triangle', 0.12), i * 100);
        });
    }, [soundEnabled, getCtx]);

    return {
        soundEnabled,
        setSoundEnabled,
        playClick,
        playSelect,
        playError,
        playBenchmark,
        playAchievement,
    };
}
