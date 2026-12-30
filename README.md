# Carrera de teclas — a real-time multiplayer typing race

One person creates a room, shares a five-character code, and everyone who joins races to
type the same text. Each player is a **keycap with a face**, and the track is a keyboard:
every bit of progress presses another key in your color, and the finish line is Enter.

**[Play it](https://type-race.jcardenash.dev)** (the interface is in Spanish)

![A race in progress: the text on top, and a fox, a dragon and a unicorn hopping along tracks made of keys](docs/race.webp)

## How a race works

1. The host picks a text (10 to 500 characters) and gets a room code.
2. Players join from any browser with the code, a name and one of eight characters. No accounts.
3. The host starts the race. Everyone gets the same five-second countdown.
4. Progress and words per minute show up live on every screen.
5. The race ends when everyone reaches Enter, or when the host stops it. The host can then
   run it again with the same group, with no need to re-enter the code.

![On a phone: picking a character, racing, and the podium](docs/phone.webp)

It was designed with a classroom in mind. From seven players on, the lanes shrink, and 30 of
them fit on a 1366×768 host screen without scrolling:

![The host's view with 28 players](docs/classroom.webp)

## Running it

You need Node.js 18, 20 or newer.

```bash
npm install              # tool that runs server and client together
npm run install:all      # server and client dependencies
npm run dev
```

Open http://localhost:5173. To try a race on your own, create the room in one window and join
from another.

### Production

```bash
npm run install:all
npm --prefix client run build
npm --prefix server run start
```

A single Node process serves both the built client and the WebSocket, on port 3001 or
whatever `PORT` says. After an update, rebuild the client **and** restart the process: the
race logic lives in the server.

## How it's built

```
   Host ──────┐                       ┌─────────────────────────┐
              │      Socket.IO        │  Node + Express         │
 Player 1 ────┼─────────────────────▶ │                         │
              │  room, progress       │  rooms: Map in memory   │
 Player 2 ────┤ ◀─────────────────────│  waiting → countdown →  │
              │  room-update to all   │  racing → finished      │
 Player n ────┘                       └─────────────────────────┘
```

| Path | Contents |
|---|---|
| `server/index.js` | All the race logic: rooms, countdown, progress, positions |
| `client/src/App.jsx` | Screens and socket events |
| `client/src/clock.js` | Clock sync with the server |
| `client/src/constants.js` | The eight characters, drawn in SVG |
| `client/src/components/` | One file per screen, plus the track and the typing area |
| `client/src/index.css` | The whole design, in plain CSS |

React 18 and Vite on the client; Express and Socket.IO on the server. No database.

## Two bugs worth telling

**Some players started before others.** The server announced the start as a time of day, and
each browser compared it with its own clock. But device clocks disagree, often by seconds. Now
each client measures its offset from the server: it asks for the time seven times and keeps
the answer with the shortest round trip, which is the one with the least error. It then counts
with `performance.now()`, which doesn't jump if the system corrects its clock mid-race.

Measured with three simulated browsers on one machine, one with its clock 3 s fast and another
2.5 s slow:

| | Gap between first and last to start |
|---|---|
| Before | 5.6 s |
| After | about 4 ms |

Over a real network the gap depends on the connection, but no longer on anyone's clock.

**Fast typists never finished.** Progress was sent at most every 150 ms, and whatever fell
inside that window was dropped, including the last letter. The server saw them stuck at 90%
and the race never ended. Now the latest state always goes out, and the final one goes out
immediately.

## Known limits

- Rooms live in memory: restarting the server ends every race in progress.
- If the host leaves or loses the connection, the room closes.
- The server trusts the progress each browser reports, so a determined player could cheat.
- There are no automated tests in the repository yet.
