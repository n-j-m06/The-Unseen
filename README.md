# 🌃 THE UNSEEN

### When darkness falls, someone rises.

**The world doesn't need to know who saved it.**

**The Unseen** is a 3D city-based rescue game where players take on the role of an unseen hero. Your mission is to navigate a city in crisis, locate civilians, collect cash, and rescue as many people as possible before time runs out.

You don't need recognition to be a hero. You just need to make a difference.

---

## 🌐 Live Demo

- **AWS Deployment:** [Play The Unseen](https://the-unseen.amplify.app/)
- **Vercel Deployment:** [Play The Unseen](https://the-unseen-vert.vercel.app/)

---

## 🎮 About the Game

The city is in danger, and people need help. As an anonymous hero, you must explore the urban environment, find civilians, collect resources, and bring people to safety.

Every second matters. Every rescue counts.

### Game Objective

- Explore the 3D city environment.
- Find civilians who need help.
- Rescue as many civilians as possible.
- Collect cash bundles to earn points.
- Complete each mission before the countdown reaches zero.

### Current Game Setup

| Feature | Details |
|---|---|
| Game Mode | Timed Rescue Mission |
| Civilians per Round | 12 |
| Round 1 Duration | 2 minutes |
| Later Round Duration | 2 minutes 30 seconds |
| Cash Bundles per Round | 28 |
| Points per Cash Bundle | 5 points |
| Environment | 3D City |
| Perspective | Third-person |
| Core Objective | Rescue civilians |

### ⭐ Cash Scoring System

Collect cash bundles throughout the city to earn points and improve your round rating.

| Round Score | Star Rating |
|---|---|
| 0–34 points | ☆☆☆ |
| 35–69 points | ⭐☆☆ |
| 70–104 points | ⭐⭐☆ |
| 105+ points | ⭐⭐⭐ |

---

## ✨ Features

- **3D City Environment** – Explore an immersive urban environment.
- **Third-Person Gameplay** – Control your character throughout the city.
- **Timed Rescue Missions** – Complete your objectives before time runs out.
- **Civilian Rescue System** – Find and rescue civilians across the environment.
- **Cash Collection System** – Collect cash bundles and earn points.
- **Star Rating System** – Earn up to three stars based on your round score.
- **Game Progress Tracking** – Track your score, rescue progress, and best score during your play session.
- **Multiple Rounds** – Continue your rescue mission across progressively timed rounds.
- **Immersive Audio** – Separate welcome-screen and gameplay music.
- **Atmospheric Welcome Screen** – A cinematic introduction to the game.

---

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- Three.js
- React Three Fiber
- CSS

### Backend
- No backend service is currently required for the playable frontend version.

### Deployment
- AWS Amplify Hosting
- Vercel

---

## 📁 Project Structure

```text
The Unseen/
│
├── frontend/
│   ├── public/
│   │   └── audio/
│   │       ├── welcome.mp3
│   │       └── gameplay.mp3
│   │
│   ├── src/
│   │   ├── game/
│   │   ├── App.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── ...
│
├── backend/
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

### 2. Navigate to the Project

```bash
cd "The Unseen"
```

### 3. Set Up the Frontend

```bash
cd frontend
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to play the game.

---

## 🎯 Mission Philosophy

A hero doesn't always wear a cape.

Sometimes, the greatest heroes are the ones nobody sees.

**THE UNSEEN** is built around the idea that doing something meaningful matters more than being recognized for it.

---

## 👥 Contributors

Developed as a hackathon project.

---

<p align="center">
  <b>THE UNSEEN</b><br/>
  <i>Be the hero. Stay unseen.</i>
</p>
