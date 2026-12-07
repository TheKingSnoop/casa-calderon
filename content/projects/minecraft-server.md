---
# PLACEHOLDER: does the server have a name? Use it as the title.
title: Minecraft Server
summary: My own Minecraft server written in Python, with a hub, several game modes and event-driven gameplay.
members: [benjamin]
type: personal
# PLACEHOLDER: when did he start it? (He's still working on it.)
date: 2025-06
published: false
# PLACEHOLDER: which libraries or tools does it use?
tech: [Python, Networking]
---

DRAFT for Benjamin to review, from his personal statement.

### Problem

I wanted to run my own Minecraft server, with a hub where players arrive and several game modes they can move between. Building it myself was also a way to learn how online games actually work behind the scenes.

### Approach

- **Player states:** The server keeps track of where each player is, so it can tell the hub apart from each game mode and apply the right rules.
- **Event-driven code:** Behaviour is triggered by server events, such as a player joining, moving or switching mode.
- **Looking at the network:** While working on player movement, I examined the packets exchanged between the client and the server, and how their frequency and timing affected how responsive the game felt.

### Outcome

The server is an ongoing project that I keep developing. It introduced me to latency and round-trip time, and showed me how networking and programming come together in real-time gameplay. It's also where my interest in how computers communicate, and how to keep that communication secure, really started.
