## [DEC-20260405-001] React Core Architecture Decisions

- **Created**: 2026-04-05T05:13:00Z
- **Relevance**: high
- **Access Count**: 0
- **Links**: [[conversation-log#LOG-20260405-005]]
- **Tags**: #architecture #state-management #audio

### Decision: State Management
We chose **React Context + Hooks** over Zustand/Redux.
- **Rationale**: The application state (Timer, Tasks, Settings) is relatively isolated and does not require complex middleware or high-frequency cross-tree re-renders that would justify heavier libraries.

### Decision: Audio Player Mechanism
We chose **YouTube Embed Iframe API**.
- **Rationale**: It allows effortless streaming of 24/7 Lofi/Baroque radio channels without hosting large audio files or violating CORS policies of direct stream URLs.

### Decision: Visual & Interface Scope
We prioritize **High-Fidelity Desktop Aesthetics** with video backgrounds over mobile responsiveness and raw performance.
- **Rationale**: The user wants an immersive work/study dashboard on desktop.

### Decision: Visual Theme & Typography
We chose **Night Lofi (Glassmorphism)** paired with **Monospace Typography**.
- **Rationale**: The user wants an immersive, high-focus retro/coding ambiance for their desktop dashboard.
