# Court Reporting Workflow System

A comprehensive workflow management system for court reporting agencies to manage jobs, assign reporters and editors, and track transcription progress.

## 🚀 Tech Stack

- **Framework**: [TanStack Start](https://tanstack.com/start) (Full-stack React)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Styling**: [Tailwind CSS 4.0](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Deployment**: [Docker](https://www.docker.com/)

## ✨ Features

- **Job Management**: Create and track court reporting jobs with metadata like case name, duration, and location.
- **Smart Assignment**: Assign reporters to jobs with intelligent sorting that prioritizes reporters in the same physical location.
- **Status Workflow**: Manage jobs through their lifecycle: `NEW` → `ASSIGNED` → `TRANSCRIBED` → `REVIEWED` → `COMPLETED`.
- **Resource Management**: Track availability of Reporters and Editors.
- **Auto-Availability**: Reporters are automatically marked as unavailable when assigned to a job and marked available again once the job is completed.
- **Dockerized**: Easy setup using Docker Compose for both the application and database.

## 🛠️ Development Setup

### Prerequisites

- Node.js (v24 or later recommended)
- Docker & Docker Compose (optional but recommended)

### Local Installation

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Configure Environment**:
   Copy `.env.example` to `.env` (or create a `.env` file) and update your database credentials.

   ```env
   DATABASE_URL="postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}"
   POSTGRES_USER=
   POSTGRES_PASSWORD=
   POSTGRES_DB=
   ```

3. **Setup Database**:

   ```bash
   # Generate Prisma Client
   npm run db:generate

   # Sync database schema
   npm run db:push

   # Seed initial data
   npm run db:seed
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

## 🐳 Docker Setup

To run the entire stack using Docker:

```bash
docker-compose up --build
```

The system will automatically spin up a PostgreSQL database and the application, linking them via an internal network.

## 📁 Project Structure

- `src/routes/`: File-based routing and page components.
- `src/lib/`: Server functions, API logic, and Prisma client configuration.
- `prisma/`: Database schema and migration settings.
- `Dockerfile` & `docker-compose.yaml`: Containerization configurations.
