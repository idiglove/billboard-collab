# Billboard Collab

A real-time multiplayer drawing application where multiple users can draw and create shapes together on a shared canvas.

## Features

- **Real-time Collaboration**: Multiple users can draw simultaneously
- **Drawing Tools**:
  - ✏️ Pencil (freehand drawing)
  - ⬜ Rectangle
  - ⭕ Circle
  - 📏 Line
- **Customization**:
  - Color picker
  - Adjustable line width
  - Clear canvas (synced across all users)
- **Live User Count**: See how many people are drawing with you
- **Mobile Support**: Touch events for drawing on mobile devices

## Getting Started

### Installation

```bash
npm install
```

### Running the Application

Start both the client and server:

```bash
npm run dev
```

This will start:
- Vite dev server on `http://localhost:3000` (client)
- WebSocket server on `http://localhost:3001` (server)

### Development

Run client only:
```bash
npm run dev:client
```

Run server only:
```bash
npm run dev:server
```

### Build for Production

```bash
npm run build
```

## Tech Stack

- **Frontend**: Vite + TypeScript
- **Canvas API**: HTML5 Canvas for drawing
- **Real-time Communication**: Socket.io
- **Backend**: Node.js + Socket.io server

## How It Works

1. Users connect to the WebSocket server when they open the app
2. Drawing events are captured on the client and sent to the server
3. The server broadcasts drawing events to all connected clients
4. Each client renders the received drawing events on their canvas
5. All users see the same shared canvas in real-time

## Project Structure

```
billboard-collab/
├── src/
│   ├── main.ts          # Main application logic
│   ├── canvas.ts        # Canvas drawing functionality
│   ├── types.ts         # TypeScript type definitions
│   └── style.css        # Styling
├── server/
│   └── index.ts         # WebSocket server
├── index.html           # HTML template
└── package.json         # Dependencies and scripts
```
