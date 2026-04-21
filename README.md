# TGNAS Text Sharer

TGNAS Text Sharer is a real-time web-based application designed for seamless peer-to-peer text and file sharing. It enables instant synchronization between connected users, supports advanced clipboard interactions, and dynamically handles multiple file types with intelligent rendering.

The system is built using a lightweight architecture focused on performance, real-time communication, and minimal dependency overhead.

---

## 1. Overview

This application allows two users to join a shared session (room) and interact in real time. Any text input, file upload, or clipboard paste event is instantly reflected on the peer's screen using WebSocket-based communication.

The project emphasizes:
- Real-time synchronization
- Low-latency communication
- Advanced browser API usage
- Dynamic UI behavior based on system state

---

## 2. Core Features

### 2.1 Real-Time Text Synchronization
- Instant bidirectional text updates using Socket.io
- Input-based event streaming for real-time typing
- Debounced typing indicators for improved UX
- Automatic "user typing" and "user stopped typing" state management

---

### 2.2 Clipboard Integration
- Intercepts paste events (`Ctrl+V` / `Cmd+V`)
- Differentiates between text and image data
- Converts image blobs into Base64 format using FileReader
- Prevents raw binary corruption in text areas
- Automatically transmits clipboard content to connected peers

---

### 2.3 File Upload and Handling
- Supports multiple file uploads via hidden input element
- Dynamically determines file type using MIME detection
- Renders:
  - Images as preview elements
  - Other files as structured file blocks
- Automatically assigns correct file extensions during download
- Fallback mechanism for unknown file types

---

### 2.4 Real-Time Media Synchronization
- All uploaded or pasted content is immediately shared across peers
- Uses Socket.io for event-driven file propagation
- Handles large payloads with extended buffer configuration

---

### 2.5 Room-Based Session Management
- Users join isolated rooms for private sessions
- Input is disabled when only one user is present
- UI dynamically updates based on room occupancy
- Prevents unintended interactions in inactive sessions

---

### 2.6 Granular Control System
- Individual item deletion using unique identifiers
- Real-time synchronization of deletions across peers
- Global "clear room" functionality to reset session state

---

### 2.7 UI and Theming System
- Role-based dynamic theming:
  - Creator: Forest theme
  - Joiner: Desert theme
- Glassmorphism-based UI using backdrop filters
- Responsive grid layout for media display
- Smooth hover animations and interaction feedback

---

## 3. Technology Stack

### Frontend
- HTML5 (semantic structure)
- CSS3 (custom styling and responsive layout)
- Vanilla JavaScript (ES6+)

### Backend
- Node.js
- Express (static file serving)

### Real-Time Communication
- Socket.io (WebSockets with HTTP fallback)

---

## 4. Architecture

The application follows a lightweight client-server architecture:

- The server serves static frontend files
- Socket.io manages real-time communication channels
- Clients communicate via event-based messaging
- No heavy frameworks are used, ensuring minimal overhead

### Data Flow
1. User action (typing, paste, upload)
2. Event triggered on client
3. Data processed (if required)
4. Event emitted via Socket.io
5. Server relays event to room peers
6. Peer client updates UI accordingly

---

## 6. Key Implementation Details

### 6.1 Socket Buffer Configuration
The Socket.io buffer size is increased significantly to support large Base64 payload transfers without breaking the connection.

### 6.2 Clipboard Handling Logic
- Uses `clipboardData.items`
- Filters content types
- Converts blobs into transferable formats
- Prevents default browser behavior when needed

### 6.3 MIME-Based Rendering
- Detects file type at runtime
- Dynamically constructs UI components
- Ensures correct rendering and download behavior

### 6.4 Debounce Mechanism
Typing indicators are controlled using a timed debounce system to avoid excessive event emission and improve performance.

---

## 7. Limitations

- Base64 encoding increases payload size and is not optimal for very large files
- No persistent storage (sessions are temporary)
- No authentication or access control
- Limited scalability in current architecture

---

## 8. Future Improvements

- Binary file transfer instead of Base64
- Persistent storage using databases (Redis, MongoDB)
- Authentication and secure room access
- End-to-end encryption for secure communication
- Progressive Web App (PWA) support
- Scalable backend architecture with load handling

---

## 9. Setup Instructions

### Prerequisites
- Node.js installed

### Installation

```bash
git clone https://github.com/your-username/tgnas-text-sharer.git
cd tgnas-text-sharer
npm install
