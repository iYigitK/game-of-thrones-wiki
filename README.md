# 📜 The Grand Archives of Westeros (GoT Wiki)

Welcome, Maester, to the most comprehensive digital chronicle of the Seven Kingdoms. This project was developed as a Midterm Project for **Spring 2026 - Web Programming**. It utilizes modern arcane arts (React, Vite, Tailwind CSS) to bring the history of Westeros to life.

## ⚔️ Major Chronicles (Features)

### 📖 The Living Library (Data & API Strategy)
- **LocalStorage Caching**: To bypass the limitations of raven delivery (API rate limits), the wiki background-syncs all **444+ noble houses** and **2000+ characters** into a local archive.
- **Instant Search**: Since the records are stored locally, searching through thousands of records happens at the speed of dragonfire—no loading spinners required.

### 🔍 The Sight (Relevance Scoring)
- Implemented a custom **Weighted Scoring Algorithm** for searches.
- **Exact Name Matches** receive the highest priority (1000 points).
- **Prefix Matches** and **House Words** search ensure you find exactly which Lannister or Stark you are looking for.

### 🎨 The Painted Table (Premium UX)
- **Glassmorphism Design**: A sleek, modern aesthetic that feels premium and state-of-the-art.
- **Atmospheric Audio**: Features a dynamic sound system that cross-fades tracks based on the house you are currently studying.
- **Maester's Notes**: A built-in technical modal explaining the architecture directly to the instructor.

## 🛠️ The Forge (Tech Stack)

- **Foundation**: React 19 + Vite
- **Styling**: Vanilla CSS & Tailwind CSS (Utility-first logic)
- **Navigation**: React Router DOM (Single Page Application)
- **Lore Integration**: Maester-style code comments throughout the entire codebase for academic transparency.

## 📜 Instructions for the Citadel

### Installation
```bash
npm install
```

### Study Mode (Development)
```bash
npm run dev
```

### Preparing for the Archmaester (Build)
```bash
npm run build
npm run preview
```

---

*Developed with honor for the Spring 2026 Web Programming Midterm.*
*Hear me Roar. 🦁*
