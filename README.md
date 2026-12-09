# Geode Interferometer

A 2D HTML5 Canvas strategy puzzle game set inside luminous crystalline geode caves. Control quartz-facet wave-splitters, shift wave phases, time Red/Amber/Cyan barriers, and avoid resonant crystal shards across 10 hand-crafted levels.

## Features
- **10 Playable Levels**: From *First Reflection* to *The Grand Geode Core*.
- **Quartz Wave-Splitters**: Move splitters between sockets and rotate facets to shift wave phases (`0°`, `90°`, `180°`, `270°`).
- **Wave Interference & Cancellation**: Cancel destructive ripples by matching opposite phases (`+180°`) or dual-wave interference (`Δ180°`).
- **Three Color Barriers**:
  - **Red**: Blocks waves while active.
  - **Amber**: Opens only during a brief timing window.
  - **Cyan**: Redirects waves into an alternate channel when active.
- **Resonant Crystal Shards**: Cycling and patrolling hazards that spike cavern instability.
- **Special Crystal Actions**:
  - `1` **Phase Lock**: Freeze barrier and shard cycles temporarily.
  - `2` **Facet Shift**: Teleport the selected splitter to any open socket.
  - `3` **Resonance Shield**: Protect channels from active crystal shards.
- **Audio & Persistence**: Synthesized Web Audio sound effects/ambient drone and `localStorage` level progress saving.

## Controls
- **Mouse**: Click a splitter or open socket to select/move; click the selected splitter again or right-click to rotate.
- **Keyboard**:
  - `WASD` / `Arrow Keys`: Move socket cursor
  - `Enter`: Move splitter to cursor or rotate
  - `Space`: Rotate selected splitter
  - `Tab`: Cycle through splitters
  - `1` / `2` / `3`: Activate Special Crystal Actions
  - `H`: Toggle Hint
  - `R`: Instant Restart
  - `P` / `Esc`: Pause
  - `M`: Toggle Audio

## Running Locally
Open `index.html` directly in any modern browser, or serve the folder with any static HTTP server.
