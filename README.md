# 👻 GhostChat — Zero-Log Ephemeral Anonymous Chat

[![Live Demo](https://img.shields.io/badge/Live%20Demo-ghost--chat--virid.vercel.app-8b5cf6?style=for-the-badge&logo=vercel)](https://ghost-chat-virid.vercel.app)
[![Backend Status](https://img.shields.io/badge/Backend-Render%20%2B%20Socket.io-10b981?style=for-the-badge&logo=render)](https://ghostchat-server-skp4.onrender.com)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite%20%2B%20Tailwind-38bdf8?style=for-the-badge&logo=react)](https://react.dev)

**GhostChat** is a privacy-first, zero-database anonymous real-time chat web application. Claim an instant disposable ghost handle, match with random strangers globally or by shared interests, or create a private invite-only room with a shareable link and QR code—leaving zero chat history behind.

---

## ✨ Key Features

- **Zero-Log RAM-Only Architecture:** No database, no user accounts, no persistent message storage. Active sessions exist strictly in volatile server memory and vanish permanently on disconnect.
- **Smart Matchmaking:** Match randomly worldwide or pair by shared interest tags (`Music`, `Gaming`, `Coding`, `Movies`, `Anime`, `Cricket`, or custom tags) with live fallback.
- **Private Invite Rooms (`?room=CODE`):** Generate an instant private room link or scannable QR code to chat 1-on-1 with a friend, complete with real-time guest join notifications.
- **Smart Vanish Mode:** Toggle self-destructing messages that automatically fade away after being seen.
- **Real-Time Socket Experience:** Live online user counter, typing indicators, 3D seen status orb, sound cues, and instant skip/next controls.
- **Multi-Theme & Mobile-First UI:** Switchable dark themes (`Midnight`, `Ocean`, `Emerald`) with an edge-to-edge full-viewport mobile chat layout.
- **Built-in Safety & Legal Pages:** Client/server safety filtering, block/report controls, plus dedicated `/about`, `/guidelines`, `/privacy`, `/terms`, and `/video` routes.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, React Router, Lucide Icons, QRCode |
| **Backend** | Node.js, Express, Socket.io (In-Memory Matchmaking & Room State) |
| **Hosting & Monitoring** | Vercel (Frontend), Render (Backend), UptimeRobot (24/7 Keep-Alive) |

---

## 📁 Project Structure

```text
GhostChat/
├── client/                  # React + Vite + Tailwind frontend
│   ├── public/              # favicon.svg, manifest.json, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── components/      # Navbar, SetupCard, ChatWindow, Footer, etc.
│   │   ├── pages/           # Home, Video, LegalPages (About, Privacy, Terms, Guidelines)
│   │   └── socket.js        # Socket.io client configuration
│   └── vercel.json          # SPA routing rewrites
└── server/                  # Node.js + Express + Socket.io backend
    ├── index.js             # Socket events, private rooms, ephemeral relay
    ├── matchmaking.js       # Interest & random queue pairing logic
    └── safetyFilter.js      # Automated content & spam protection
