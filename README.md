# Release Checklist Tool

A full-stack single-page application for managing release checklists. Built with React (Vite), Apollo Client, Node.js, Express, Apollo Server, and PostgreSQL.

## Features

- View all releases and their progress in a clean dashboard.
- Create new releases with custom target dates.
- Interactive checklist to track step completions.
- Optimistic UI updates for a fast, responsive user experience.
- Track status (Planned, Ongoing, Done) automatically based on checklist progress.
- Add additional context and notes to each release.

## Project Structure

- `/client` - React frontend (Vite) + Apollo Client
- `/server` - Node.js backend + Apollo Server (Express) + pg
- `docker-compose.yaml` - Orchestration for backend and database

## Local Setup Instructions (With Docker)

The easiest way to run the backend and database is using Docker Compose.

1. Ensure Docker Desktop is running.
2. From the root directory, start the services:
   ```bash
   docker-compose up -d --build
   ```
   This will start a PostgreSQL database on port 5432 and the API server on port 4000. It will also automatically run the schema initialization scripts.

3. Start the frontend development server:
   ```bash
   cd client
   npm install
   npm run dev
   ```

## Local Setup Instructions (Without Docker)

1. **Database Setup**
   You need a PostgreSQL database instance (e.g., hosted on Neon.tech or local).
   Execute the schema SQL file located at `server/db/schema.sql` on your database instance to create the necessary tables and seed the steps.

2. **Backend Setup**
   ```bash
   cd server
   npm install
   ```
   Create a `.env` file in the `server` directory and add your database URL:
   ```env
   DATABASE_URL=postgres://username:password@host:port/dbname
   ```
   Start the server:
   ```bash
   node index.js
   ```

3. **Frontend Setup**
   ```bash
   cd client
   npm install
   ```
   If your backend is not running on `localhost:4000`, create a `.env` file in the `client` directory:
   ```env
   VITE_GRAPHQL_URL=http://your-backend-url/graphql
   ```
   Start the development server:
   ```bash
   npm run dev
   ```

## GraphQL API

The GraphQL playground is available at [http://localhost:4000/graphql](http://localhost:4000/graphql).

### Schema (Database)

- **`steps`**: `id`, `key`, `label`, `order_index`, `created_at`
- **`releases`**: `id`, `name`, `release_date`, `additional_info`, `created_at`
- **`release_steps`**: `id`, `release_id`, `step_id`, `completed`

### Queries

- `releases`: Fetch all releases with their computed status and progress.
- `release(id: ID!)`: Fetch a single release along with its complete step checklist.

Example:
```graphql
query {
  releases {
    id
    name
    status
    completedStepsCount
    totalStepsCount
  }
}
```

### Mutations

- `createRelease(input: CreateReleaseInput!)`: Create a new release and initialize its checklist.
- `updateRelease(id: ID!, input: UpdateReleaseInput!)`: Update release notes/additional info.
- `deleteRelease(id: ID!)`: Delete a release (cascades to delete release steps).
- `toggleStep(releaseId: ID!, stepId: ID!)`: Toggle the completion status of a step.

Example:
```graphql
mutation {
  toggleStep(releaseId: "1", stepId: "2") {
    id
    completed
    step {
      label
    }
  }
}
```
