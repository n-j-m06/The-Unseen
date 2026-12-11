# 🎮 The Unseen  – Frontend

The frontend application for **The Unseen 72**, a 3D city-based rescue game built using React, Vite, Three.js, and React Three Fiber.

This application handles the game interface, 3D environment, player controls, rescue gameplay, timers, and audio experience.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | UI and component management |
| Vite | Development server and build tooling |
| Three.js | 3D graphics |
| React Three Fiber | React renderer for Three.js |
| CSS | Styling, layouts, and animations |
| JavaScript | Game and application logic |

---

## ✨ Frontend Features

### 🏙️ 3D Game Environment
- 3D city environment rendered using Three.js.
- React Three Fiber integration.
- Interactive third-person gameplay.

### 🕹️ Player Controls
- Keyboard-based player movement.
- Camera-relative movement.
- Mouse-based camera control.
- Character movement and rotation.

### 🚑 Rescue Gameplay
- Civilian rescue objectives.
- Rescue progress tracking.
- Timed gameplay rounds.
- Game completion and result states.

### ⏱️ Game Timer
- Countdown-based mission system.
- 240-second round duration.
- Game progress tracking.

### 🔊 Audio System
- Welcome-screen background music.
- Separate gameplay background music.
- Music mute and volume controls.

### 🎨 User Interface
- Cinematic welcome screen.
- Game briefing screen.
- In-game HUD.
- Settings interface.
- Game result screen.

---

## 📁 Folder Structure

```text
frontend/
│
├── public/
│   └── audio/
│       ├── welcome.mp3
│       └── gameplay.mp3
│
├── src/
│   │
│   ├── game/
│   │   ├── GameScene.jsx
│   │   ├── GameTimer.jsx
│   │   ├── Player.jsx
│   │   └── rippleEffects.js
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
└── vite.config.js
```

*Note: The structure above describes the main application files; additional files may exist in the project.*

---

## 🚀 Installation & Setup

### Prerequisites

- Node.js
- npm

### 1. Navigate to the Frontend Directory

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

Vite will display a local development URL in your terminal. Open it in your browser.

---

## 🏗️ Production Build

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## 🎮 Gameplay Configuration

The current game configuration includes:

| Parameter | Value |
|---|---|
| Civilians per Round | 12 |
| Round Duration | 240 seconds |
| Gameplay Environment | 3D City |
| Player Perspective | Third-person |
| Main Objective | Rescue civilians |

---

## 🔧 Development Notes

- Main application state and screen transitions are managed in `App.jsx`.
- The 3D gameplay scene is handled by `GameScene.jsx`.
- Player movement and camera behavior are handled by `Player.jsx`.
- Timer functionality is handled by `GameTimer.jsx`.
- Global styling and welcome-screen effects are maintained in `index.css`.
- Audio assets are stored in `public/audio/`.

---

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build production application |
| `npm run preview` | Preview production build |

---

## 🎯 Frontend Goal

Create an immersive and responsive 3D rescue experience where players can explore a city, discover civilians, and complete rescue missions against the clock.

**Be the hero. Stay unseen.**
