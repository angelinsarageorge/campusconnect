# CampusConnect — Campus Event Management System

A beginner-friendly full-stack web application that helps students discover upcoming campus events and register in seconds. Administrators/organizers can add new events, view student registrations, and delete events.

Built with **React (JavaScript)**, **Node.js + Express (CommonJS)**, **MongoDB**, and **Docker / Docker Compose**, and prepared for **AWS EC2** deployment with **GitHub Actions** CI/CD.

---

## Key Features

- Browse upcoming campus events with title, category, date, venue, and description
- Search events by keyword and filter by category
- View full event details and registered students
- Register students using their name and email (with validation and duplicate-email protection)
- Add new campus events and delete existing events
- View all student registrations across campus events
- Clear success, error, loading, and empty states
- Persistent storage in MongoDB using a named Docker volume

---

## Technologies Used

- **Frontend:** React, Vite, JavaScript (`.jsx` / `.js`), CSS, Nginx (container serving + `/api` reverse proxy)
- **Backend:** Node.js, Express.js (CommonJS: `require` / `module.exports`), Mongoose, CORS, dotenv
- **Database:** MongoDB 8.0
- **Containerization:** Docker, Docker Compose (multi-stage frontend build, named volume, bridge network)
- **Version Control & CI/CD:** Git, GitHub, GitHub Actions
- **Cloud & OS:** AWS EC2 (Linux / Ubuntu), AWS VPC & Security Groups

---

## Project Structure

```text
CampusConnect/
├── client/
│   ├── src/
│   │   ├── App.jsx          # Main CampusConnect dashboard UI
│   │   ├── App.css          # Responsive styling
│   │   └── main.jsx         # React entry point
│   ├── index.html
│   ├── vite.config.js       # Vite config with /api dev proxy
│   ├── nginx.conf           # Nginx SPA + /api reverse proxy config
│   ├── .env.example         # Optional frontend env var template
│   ├── .dockerignore
│   ├── package.json
│   └── Dockerfile           # Multi-stage React + Nginx Dockerfile
├── server/
│   ├── models/
│   │   └── Event.js         # Mongoose schema for events & registrations
│   ├── routes/
│   │   └── events.js        # Event & registration REST API routes
│   ├── server.js            # Express app entry point (CommonJS)
│   ├── .env.example         # Backend env var template (no secrets)
│   ├── .dockerignore
│   ├── package.json         # CommonJS configuration
│   └── Dockerfile           # Node.js Express Dockerfile
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Actions CI/CD workflow (added in CI/CD step)
├── .dockerignore
├── .gitignore
├── docker-compose.yml       # Multi-container setup (client, server, mongo)
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and MongoDB connection status |
| `GET` | `/api/events` | List all events sorted by date |
| `GET` | `/api/events/:id` | Get event details and registrations |
| `POST` | `/api/events` | Create a new event |
| `DELETE` | `/api/events/:id` | Delete an event |
| `POST` | `/api/events/:id/register` | Register a student (`name`, `email`) for an event |
| `GET` | `/api/registrations` | List all student registrations across all events |

---

## Environment Variables

Do **not** commit real `.env` files, database passwords, AWS access keys, or SSH private keys.

- **Local backend (`server/.env`)** — see `server/.env.example`:
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/campusconnect
  ```
- **Docker Compose:** overrides `MONGO_URI` automatically with the internal Compose service name:
  ```env
  MONGO_URI=mongodb://mongo:27017/campusconnect
  ```
- **Frontend (`client/.env`):** optional `VITE_API_URL` (see `client/.env.example`). Leave blank when using the Vite dev proxy or Nginx reverse proxy.

---

## Running with Docker Compose

Build and start all three containers (`client`, `server`, `mongo`):

```bash
docker compose build
docker compose up -d
```

Open the application:

- **Frontend:** `http://localhost:8080` (override port with `APP_PORT=80` on EC2 if desired)
- **API Health Check:** `http://localhost:8080/api/health`

Useful Docker verification commands:

```bash
docker compose ps
docker compose logs -f server
docker compose images
docker volume ls
docker compose down
```

> **Note:** MongoDB (`27017`) and the backend API (`5000`) are kept inside the private Docker bridge network (`campusconnect-net`) and are not exposed publicly. Only the frontend web port is published. Do **not** run `docker compose down -v` unless you intentionally want to erase the `campusconnect_mongo_data` database volume.

---

## Local Development (Without Docker for App Services)

Ensure MongoDB is running on `127.0.0.1:27017`, create `server/.env` from `server/.env.example`, then run in two terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm install
npm start

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

---

## Deployment (AWS EC2 & GitHub Actions)

- Deploy on an Ubuntu **AWS EC2** instance inside your VPC.
- Configure the **Security Group** to allow only the required ports:
  - SSH (`22`) from your own IP
  - Web app port (`8080` or `80`) from `0.0.0.0/0`
  - Never expose MongoDB (`27017`) publicly.
- Store all deployment credentials (`EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`, etc.) in **GitHub Repository Secrets** — never hardcode secrets in code or workflow files.
