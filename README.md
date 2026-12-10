## Local Development Setup

### Prerequisites

Install the following:

- Node.js (LTS)
- npm
- PostgreSQL
- Git
- VS Code

### 1. Clone the repository

```bash
git clone https://github.com/Samarth-Gupta30/AyuSphere
cd AyuSphere
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file by copying `.env.example`.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Update the DATABASE_URL and other required credentials in `.env`.

### 3. Database setup

Create a PostgreSQL database named `ctms_db`.

Then run:

```bash
npx prisma generate
npx prisma migrate dev
```

### 4. Start the backend

```bash
npm run dev
```

Backend runs on:

`http://localhost:5000`

### 5. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env
```

Make sure it contains:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs on:

`http://localhost:5173`

### 6. Development guidelines

- Create a separate Git branch for every feature.
- Do not directly push changes to the main branch.
- Create Pull Requests for code review.
- Never commit `.env` files or credentials.
- Keep package-lock files updated when dependencies change.
- Coordinate changes to Prisma schema and migrations with the team.