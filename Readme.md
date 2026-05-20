# 🗳️ SocketPoll — Real-Time Polling Platform

A modern, full-stack real-time polling application built with high-performance technologies including **React + Vite + TypeScript**, **Express.js**, **Socket.IO**, **WebSockets**, **PostgreSQL**, and **Bun** runtime.

SocketPoll enables users to create, manage, and participate in live polls with instant updates, analytics, authentication, and a beautiful responsive dashboard experience.

---

# ✨ Features

## 🌐 Landing Page

* Modern responsive UI
* Hero section with CTA
* Animated navigation bar
* Footer with useful links
* Smooth transitions and premium design

## 🔐 Authentication

* JWT-based authentication
* Secure Sign Up / Sign In
* Protected routes
* Persistent login sessions
* Password hashing and validation

## 📊 Dashboard

* Create custom polls
* Add multiple options dynamically
* View all created polls
* Poll management system
* Real-time poll updates using WebSockets

## ⚡ Real-Time Features

* Instant vote updates
* Live analytics
* WebSocket communication using Socket.IO
* Real-time synchronization across clients

## 📈 Poll Analytics

* Live vote count
* Percentage calculations
* Interactive charts and statistics
* Real-time engagement tracking

## 🗄️ Database

* PostgreSQL integration
* Docker Compose support
* Scalable relational schema
* Persistent storage

## 🚀 Developer Experience

* Bun runtime for blazing-fast performance
* TypeScript across frontend and backend
* Modular architecture
* Environment-based configuration
* Production-ready folder structure

---

# 🛠️ Tech Stack

## Frontend

* React
* Vite
* TypeScript
* Tailwind CSS
* React Router DOM
* Axios
* Shadcn/UI

## Backend

* Node.js
* Express.js
* Socket.IO
* WebSockets
* JWT Authentication
* Prisma ORM

## Database

* PostgreSQL
* Docker Compose

## Runtime & Tooling

* Bun
* ESLint
* Prettier
* Docker

---

# 🧱 Architecture Overview

```txt
Client (React + Vite)
        │
        │ HTTP + WebSocket
        ▼
Express Server + Socket.IO
        │
        ▼
 PostgreSQL Database
        │
        ▼
 Docker Container
```

---

# 📂 Project Structure

```txt
socketpoll/
│
├── client/                 # Frontend (Vite + React + TS)
│   ├── src/
│   ├── public/
│   └── ...
│
├── server/                 # Backend (Express + Socket.IO)
│   ├── src/
│   ├── prisma/
│   └── ...
│
├── docker-compose.yml
├── README.md
└── ...
```

---

# ⚙️ Environment Variables

## Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

---

## Backend (`server/.env`)

```env
PORT=5000

DATABASE_URL=postgresql://postgres:password@localhost:5432/socketpoll

JWT_SECRET=your_super_secret_key

CLIENT_URL=http://localhost:5173
```

---

# 🐳 Docker Setup

## docker-compose.yml

```yaml
version: "3.9"

services:
  postgres:
    image: postgres:16
    container_name: socketpoll-db
    restart: always
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: socketpoll
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

---

# 🚀 Installation & Setup

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/socketpoll.git
cd socketpoll
```

---

## 2️⃣ Install Bun

```bash
curl -fsSL https://bun.sh/install | bash
```

Verify installation:

```bash
bun --version
```

---

## 3️⃣ Start PostgreSQL using Docker

```bash
docker compose up -d
```

---

## 4️⃣ Install Dependencies

### Frontend

```bash
cd client
bun install
```

### Backend

```bash
cd server
bun install
```

---

## 5️⃣ Setup Database

```bash
bunx prisma migrate dev
```

Generate Prisma client:

```bash
bunx prisma generate
```

---

## 6️⃣ Run Development Servers

### Frontend

```bash
bun run dev
```

### Backend

```bash
bun run dev
```

---

# 🔌 Real-Time Communication

SocketPoll uses **Socket.IO** over WebSockets to provide:

* Live poll updates
* Instant vote synchronization
* Real-time analytics
* Multi-user interactions

Example Socket Events:

```ts
socket.emit("vote", {
  pollId,
  optionId,
});

socket.on("poll:update", (data) => {
  console.log(data);
});
```

---

# 🔒 Authentication Flow

```txt
User Login/Register
        │
        ▼
 JWT Token Generated
        │
        ▼
Token Stored Client-Side
        │
        ▼
Authenticated API Requests
```

---

# 📸 Application Flow

## Landing Page

* Navigation Bar
* Hero Section
* CTA Buttons
* Footer

## Authentication

* Sign Up
* Sign In
* JWT Validation

## Dashboard

* Create Poll
* Manage Polls
* Vote in Real-Time
* View Analytics

---

# 📦 API Overview

## Auth Routes

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

---

## Poll Routes

```http
GET    /api/polls
POST   /api/polls
GET    /api/polls/:id
DELETE /api/polls/:id
```

---

# 📊 Future Improvements

* OAuth Authentication
* Email Verification
* Poll Expiration Timers
* Anonymous Polls
* Team Collaboration
* AI-generated Poll Suggestions
* Advanced Analytics Dashboard
* Dark/Light Theme Toggle

---

# 🧪 Production Build

## Frontend

```bash
bun run build
```

## Backend

```bash
bun run start
```

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature/amazing-feature
```

3. Commit your changes

```bash
git commit -m "Add amazing feature"
```

4. Push the branch

```bash
git push origin feature/amazing-feature
```

5. Open a Pull Request

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

Built with ❤️ using modern web technologies and real-time architecture.

---

# ⭐ Support

If you like this project, consider giving it a star on GitHub ⭐

