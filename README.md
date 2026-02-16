# 🖥️ PC Builder Simulator

> **Build your dream PC** — A fully interactive, gamified PC building simulator that runs entirely in the browser.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-FF0055?logo=framer&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## 🎮 Live Demo

👉 **[Play Now — PC Builder Simulator](https://tor50.github.io/pc-builder-simulator/)**

---

## ✨ Features

### 🧩 Component Selection
- **40+ real-world components** across 7 categories — CPU, GPU, RAM, Motherboard, Storage, PSU, Cabinet
- Each component has brand, performance score, detailed specs, and pricing
- Click to select — instant visual feedback with spring animations

### ⚙️ Compatibility Engine
- **CPU ↔ Motherboard** socket validation (AM5 / LGA1700)
- **RAM ↔ Motherboard** type checking (DDR4 / DDR5)
- **Cabinet ↔ Motherboard** form factor compatibility
- **PSU wattage** vs total system TDP
- Incompatible parts are grayed out with clear explanations
- Floating error/warning notifications

### 🖥️ Live PC Preview
- **SVG-based animated PC case** that updates in real-time
- Components slide into their slots with spring physics
- **Spinning GPU & PSU fans**
- **RGB lighting strips** with cycling color animations
- RAM sticks with animated RGB headers

### 🚀 Benchmark Simulator
- Requires a complete build (all 7 components)
- **Animated loading sequence** with progress bar
- **FPS estimates** for AAA Games, Esports, and Indie titles
- **Component breakdown** — CPU (30%), GPU (40%), RAM (15%), Storage (10%), PSU (5%)
- **Rendering & Productivity** scores
- **Rating tiers** — 🥉 Bronze → 🥈 Silver → 🥇 Gold → 💎 Platinum

### 🏆 Gamification
- **Budget Mode** — Challenge yourself with limits from $800 to $5,000
- **12 Achievement Badges** — First Build, Team Red, Speed Demon, Budget Master, and more
- **Achievement unlock toast notifications** with sound effects
- **Market Price Fluctuation** — Random price changes with a shuffle button
- **Performance ratings** with visual tier indicators

### 🎨 UI & Polish
- **Dark gaming-themed UI** with cyan & magenta RGB accents
- **Orbitron** display font + **Inter** body font
- **Glassmorphism cards** with backdrop blur
- **Neon buttons** with hover glow effects
- **Sound effects** via Web Audio API (click, select, error, benchmark, achievement)
- Sound toggle control
- Responsive split-screen layout
- Custom scrollbar styling

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| **React 19** | UI components with hooks |
| **Vite 5** | Build tool & dev server |
| **Tailwind CSS 3** | Utility-first styling |
| **Framer Motion 12** | Animations & transitions |
| **Web Audio API** | Sound effects |
| **SVG** | Live PC case preview |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ installed
- **npm** or **yarn**

### Installation

```bash
# Clone the repo
git clone https://github.com/TOR50/pc-builder-simulator.git
cd pc-builder-simulator

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── ComponentSelector.jsx   # Left panel - category tabs & component cards
│   ├── LivePreview.jsx         # Right panel - SVG PC case with animations
│   ├── BenchmarkModal.jsx      # Benchmark loading & results dashboard
│   ├── AchievementsPanel.jsx   # Achievement badges overlay
│   └── CompatibilityWarnings.jsx # Floating compatibility notifications
├── data/
│   └── components.js           # 40+ component definitions
├── engine/
│   └── compatibility.js        # Compatibility checks, benchmark calc, achievements
├── hooks/
│   └── useSoundEffects.js      # Web Audio API sound effects hook
├── App.jsx                     # Main app - layout, state, toolbar
├── main.jsx                    # React entry point
└── index.css                   # Global styles, animations, utilities
```

---

## 🎯 How to Play

1. **Pick a CPU** from the left panel
2. **Select a compatible Motherboard** (matching socket type)
3. **Choose RAM** that matches your board (DDR4/DDR5)
4. **Add a GPU**, **Storage**, **PSU**, and **Cabinet**
5. Watch incompatible parts get flagged in real-time ⚠️
6. Once all 7 slots are filled → **Run Benchmark** 🚀
7. Try to achieve **Platinum** rating 💎
8. Enable **Budget Mode** for an extra challenge!

---

## 📄 License

This project is open source under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ and RGB lighting
</p>
