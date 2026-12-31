# CampusConnect — Antigravity Project Instructions

## Project goal
Build a small, beginner-friendly **Campus Event Management System** that can be completed and demonstrated within approximately 3 hours.

The application must have:
- A React frontend (JavaScript only; **no TypeScript**).
- A Node.js + Express backend using **CommonJS** (`require` / `module.exports`).
- MongoDB for persistent event data.
- Docker and Docker Compose, including images, builds, containers, volumes and logs.
- Git and GitHub for source control.
- AWS EC2 deployment, with credentials stored as GitHub Actions secrets where applicable.

Keep the scope small. Prioritise a working end-to-end application and a successful deployment over extra features.

## Required application features

### Student view
1. Display a list of campus events.
2. Show each event's title, description, date, venue and category.
3. Allow a student to register by entering their name and email.
4. Display a clear success or error message after registration.

### Admin/demo view
1. Add an event using a simple form.
2. Display the events already stored in MongoDB.
3. Delete an event.

Do not add authentication, payment, file uploads, complex roles, QR codes or email notifications. These are outside the minimum scope and may jeopardise the deadline.

## Technology requirements
- Frontend: React + Vite, JavaScript (`.jsx` / `.js`), CSS.
- Backend: Node.js + Express, CommonJS only.
- Database: MongoDB.
- Containerisation: Dockerfiles for frontend and backend; Docker Compose for the local multi-container setup.
- Persistence: a named Docker volume for MongoDB data.
- Source control: Git and GitHub.
- Cloud: AWS EC2 running the Dockerised application.
- CI/CD: GitHub Actions if time permits after the application is working and deployed. Do not let CI/CD prevent a working manual deployment.

## Suggested folder structure

```text
campusconnect/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── Dockerfile
├── server/
│   ├── models/
│   │   └── Event.js
│   ├── routes/
│   │   └── events.js
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── .github/
│   └── workflows/
│       └── deploy.yml
├── .dockerignore
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Backend API

Use these simple endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | List events |
| POST | `/api/events` | Create an event |
| DELETE | `/api/events/:id` | Delete an event |
| POST | `/api/events/:id/register` | Register a student |

The backend should:
- Connect to MongoDB using `process.env.MONGO_URI`.
- Listen on `process.env.PORT || 5000`.
- Use `express.json()` and CORS.
- Validate required fields and return useful HTTP status codes.
- Include `GET /api/health` for a quick health check.
- Use CommonJS in every backend JavaScript file.

## Environment variables and secrets

Create a local `server/.env` file for local development, but never commit it.

Example local values (use only for local development):

```env
PORT=5000
MONGO_URI=mongodb://mongo:27017/campusconnect
```

Add `.env` and any secret/key files to `.gitignore`.

For GitHub Actions and AWS:
- Store sensitive values in GitHub repository Actions secrets.
- Never put AWS access keys, private SSH keys, database passwords or tokens in source code.
- Prefer an EC2 instance role for AWS permissions where possible.
- Do not expose MongoDB's port publicly.
- In the EC2 security group, allow only the ports needed for the demo (normally SSH from the user's IP and the web application port).

## Docker requirements

Use Docker Compose to run:
- `client` frontend container.
- `server` backend container.
- `mongo` database container.

Requirements:
- Use a named volume for MongoDB data so it survives container recreation.
- Put all services on the Compose network.
- The backend connects to MongoDB using the Compose service name `mongo`, not `localhost`.
- Add a restart policy if appropriate.
- Demonstrate these commands during the internship evaluation:

```bash
docker compose build
docker compose up -d
docker compose ps
docker compose logs -f server
docker compose images
docker volume ls
docker compose down
```

Do not use `docker compose down -v` unless intentionally deleting the database volume.

## Frontend requirements

Create a clean, responsive campus-themed dashboard:
- Header with the name **CampusConnect**.
- A short subtitle such as “Discover what's happening on campus”.
- Event cards with event title, date, venue, category and description.
- A small form to add an event.
- A registration form for a selected event.
- Loading, empty and error states.
- Use `fetch()` to call the backend API.
- Make the API base URL configurable through a Vite environment variable if needed.

Keep the UI attractive but simple. Avoid spending too much time on animations or elaborate styling.

## Build and implementation order

Work in this order and verify each stage before moving on:

1. Check that Node.js, npm, Git and Docker are installed.
2. Create the project folders and initialise the React and Express apps.
3. Implement the backend API and connect MongoDB.
4. Implement the React UI and connect it to the API.
5. Run and test the app locally.
6. Add Dockerfiles and `docker-compose.yml`.
7. Build images and run containers; verify events and registrations work.
8. Create a GitHub repository and push the code without secrets.
9. Launch/configure an AWS EC2 instance and deploy the app using Docker.
10. If time remains, configure GitHub Actions to automate deployment.
11. Capture evidence: application in browser, `docker compose ps`, logs, volume list, GitHub repository and AWS-hosted application.

## Guidance for Antigravity

- Assume the developer is a beginner and explain each action in plain language.
- Work in small steps. **Do not proceed to the next step until the user explicitly says “next”.**
- At each step, state the exact folder/file to open, provide complete code where needed, and give exact terminal commands.
- After each step, tell the user what successful output should look like and ask them to share errors or confirm before continuing.
- Do not overwrite existing files without explaining what will change.
- Use JavaScript only. Do not generate TypeScript, `.ts` or `.tsx` files.
- Use CommonJS in the backend. Do not use ES module `import` / `export` in backend files.
- Keep dependencies minimal and avoid unnecessary complexity.
- Do not invent successful test, GitHub, Docker or AWS results. Ask the user to run commands and verify the output.
- Never ask the user to paste secret access keys, passwords or private SSH key contents into chat.
- If a command fails, stop and troubleshoot that error before continuing.
- Keep the 3-hour deadline in mind: build the smallest complete working version first.

## Definition of done

The project is ready for submission when:
- The React frontend loads.
- Events are fetched from the Node/Express backend.
- Events are stored in MongoDB and remain after container restart.
- Adding, listing, deleting and registering for events work.
- Docker images and containers are running.
- The GitHub repository contains the source, Docker configuration and README, without secrets.
- The application is reachable from the AWS EC2 public address.
- The student can explain the frontend, backend, API, database, Docker containers/volume/logs, Git workflow and deployment.

## Suggested project description

**CampusConnect — Campus Event Management System**

A full-stack web application that helps students discover campus events and register for activities. Administrators can create and manage event listings. The application uses React, Node.js, Express and MongoDB, is containerised with Docker, and is deployed to AWS EC2.
