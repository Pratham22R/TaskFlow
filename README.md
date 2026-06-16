# Team Task Manager 

## 1. Project Overview

### Problem Statement
Modern teams often struggle with fragmented workflows, relying on multiple disconnected tools for task management, communication, and progress tracking. This fragmentation leads to lost information, unclear ownership, and decreased productivity, making it difficult for teams to stay aligned and ship faster.

### Why This Project Exists
Team Task Manager was built to bridge the gap between complex project management software and simple to-do lists. It provides a unified, real-time workspace where teams can organize tasks visually, collaborate effortlessly, and maintain complete transparency over who is working on what—all within a beautifully designed, premium interface.

### High-Level Solution
Team Task Manager is a modern team collaboration SaaS platform featuring interactive Kanban boards, real-time WebSocket updates, granular task assignments, and an ultra-premium Vercel/Linear-inspired user interface. It ensures that whenever a task is moved, updated, or completed, every team member sees the changes instantly without refreshing. 

## 2. Key Features

- **Visual Kanban Boards**: Drag-and-drop interface for managing tasks across customizable columns (TODO, IN PROGRESS, DONE) using `@hello-pangea/dnd`.
- **Real-Time Collaboration**: Powered by `Socket.io`, any changes made by one team member are instantly reflected on everyone else's screen.
- **Team Ownership & Assignment**: Clear task assignment with visual indicators, ensuring everyone knows exactly who owns what.
- **Instant Notifications**: Real-time toast notifications (via `Sonner`) alert users when they are assigned a task or when project statuses change.
- **Secure Authentication**: JWT-based authentication with secure password hashing (`Bcrypt`) and role-based access controls.
- **Premium UI/UX**: A dark-mode-first aesthetic inspired by Linear and Vercel, utilizing `Tailwind CSS v4`, glassmorphism, floating gradients, and smooth scroll animations via `Framer Motion`.
- **Performance Analytics**: Built-in charts and metrics using `Recharts` to track team velocity and task completion rates.
- **Responsive Design**: Fully optimized for desktop and mobile viewing with a buttery-smooth single-page application feel.

## 3. Tech Stack

### Frontend
- **React 19 (Vite)**: Lightning-fast development environment and optimized production builds.
- **Tailwind CSS v4**: Modern utility-first styling utilizing the new `@theme` engine for true dark-mode aesthetics.
- **Framer Motion**: Delivers sophisticated micro-interactions, scroll reveals, and 3D perspective transforms.
- **@hello-pangea/dnd**: Highly accessible and performant drag-and-drop library for the Kanban boards.
- **React Hook Form + Zod**: Robust client-side form validation and state management.
- **Socket.io-client**: Enables the real-time WebSocket connection.

### Backend
- **Node.js & Express**: Lightweight, fast, and scalable server runtime.
- **Socket.io**: Powers the bidirectional event-driven communication for live task syncing.
- **Prisma ORM**: Type-safe database queries and intuitive schema definition.
- **PostgreSQL**: Relational database for structured storage of users, workspaces, and tasks.
- **JWT & Bcrypt**: Industry-standard security for user sessions and password protection.
- **Zod**: Server-side payload validation.

## 4. System Architecture

The application uses a decoupled Client-Server architecture with a real-time event layer.

1. **Client Layer**: React SPA handling complex UI states (optimistic updates during drag-and-drop).
2. **REST API Layer**: Express routes handling CRUD operations for tasks, teams, and user profiles.
3. **Real-Time Layer**: Socket.io server broadcasting mutation events (`task_moved`, `task_updated`) to all connected clients in a workspace.
4. **Data Layer**: PostgreSQL database managed via Prisma, ensuring referential integrity between Users, Teams, and Tasks.

**Data Flow (Real-time Task Move)**: 
User drags card -> Client optimistically updates UI -> Client emits `move_task` via Socket & sends REST PUT -> Server updates DB via Prisma -> Server broadcasts `task_moved` to other clients -> Other clients update their UI.

## 5. Application Flow

1. **Premium Landing Page**: Users are greeted by a cinematic, 10-section scrolling experience showcasing the product's value.
2. **Authentication**: Users sign up or log in securely.
3. **Dashboard Initialization**: The client fetches the user's workspaces and opens the primary Kanban board.
4. **WebSocket Connection**: A persistent Socket.io connection is established, subscribing the user to their specific team's "room".
5. **Task Management**: Users create, edit, assign, and drag tasks. All actions trigger optimistic UI updates and background syncs.
6. **Analytics**: Users can view their team's performance metrics through integrated charting components.

## 6. Kanban & Real-Time Sync

The core engine of Team Task Manager is the interactive Kanban board.

1. **Optimistic UI Updates**: When a user drops a task into a new column, the React state updates instantly before the server responds, creating a zero-latency feel.
2. **Event Broadcasting**: The backend intercepts the move, updates the PostgreSQL database, and emits a targeted WebSocket event *only* to other users viewing the same board.
3. **Conflict Resolution**: The client listens for incoming socket events and intelligently merges them with local state, ensuring the board never falls out of sync.

## 7. Premium Styling & Animations

To achieve the "2026 Series-A startup" aesthetic:
- **Tailwind v4 Integration**: Eliminated standard configurations in favor of a CSS-driven `@theme` approach, forcing a global `#020617` deep navy background.
- **Glassmorphism**: Extensive use of `bg-white/[0.02]` combined with `backdrop-blur-xl` for premium frosted glass cards.
- **Cinematic Reveals**: `Framer Motion` handles staggered reveals, scale transforms on hover, and 3D rotational perspectives on hero elements.

## 8. Database Design

- **Separation of Concerns**: `User`, `Team`, and `Task` models are distinct.
- **Relational Integrity**: A `Task` belongs to a `Team` and can be assigned to a `User`.
- **Status Tracking**: Tasks have strict ENUM statuses (TODO, IN_PROGRESS, DONE) mapped to the Kanban columns.

## 9. Environment Variables

### Frontend (`frontend/.env`)
- `VITE_API_URL`: URL of the backend REST API.
- `VITE_SOCKET_URL`: URL of the WebSocket server.

### Backend (`backend/.env`)
- `DATABASE_URL`: Connection string for PostgreSQL.
- `PORT`: Server port (default 5000).
- `JWT_SECRET`: Secret key for signing authentication tokens.
- `FRONTEND_URL`: CORS origin URL for the frontend application.

## 10. Local Development Setup

### Prerequisites
- Node.js 18+
- PostgreSQL (Local or hosted via Neon/Supabase)

### Installation
1. Clone the repository and install dependencies for both sides:
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```

2. Set up the Database:
   ```bash
   cd backend
   npx prisma generate
   npx prisma db push
   ```

3. Configure `.env` files in both `frontend` and `backend` directories.

### Running the App
Run both servers simultaneously (in separate terminal windows):

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```
Visit `http://localhost:5173`.

## 11. Project Status
- **Implemented**: Premium Vercel-style Landing Page, JWT Authentication, Interactive Drag-and-Drop Kanban Boards, Real-Time Socket.io Sync, PostgreSQL Database Schema, UI Micro-animations.
- **Planned**: Third-party integrations (GitHub/Slack), Mobile Application, and Advanced Notification Center.
