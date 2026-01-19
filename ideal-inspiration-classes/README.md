# IDEAL INSPIRATION CLASSES Result Portal

A professional result management system built with Next.js.

## Features

- **Public Portal:** View results, marksheet generation, professional print layout.
- **Admin Panel:** Secure login, manage sessions, classes, subjects, and students.
- **Spreadsheet Editor:** Easy mark entry.
- **Dynamic Settings:** Change App Name, Director Signature, and Download Link.

## Getting Started Locally

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Setup Database (SQLite for Local):**
    ```bash
    npx prisma migrate dev --name init
    ```

3.  **Run Development Server:**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

4.  **Admin Login:**
    - URL: `/login`
    - Email: `Nadimanwar794@gmail.com`
    - Password: `NSTA`

## Deployment to Vercel

Vercel requires a PostgreSQL database (SQLite does not work on Serverless).

### Step 1: Push to GitHub
1.  Initialize git: `git init`, `git add .`, `git commit -m "init"`.
2.  Create a repo on GitHub and push.

### Step 2: Setup Postgres Database
1.  Use **Vercel Postgres**, **Neon.tech**, or **Supabase** to get a Postgres Connection String.
2.  Format: `postgres://user:password@host:port/database`

### Step 3: Configure Project for Postgres
1.  Open `prisma/schema.prisma`.
2.  Change `provider = "sqlite"` to `provider = "postgresql"`.
    ```prisma
    datasource db {
      provider = "postgresql"
      url      = env("DATABASE_URL")
    }
    ```
3.  Commit and push this change to GitHub.

### Step 4: Deploy on Vercel
1.  Import the repository on Vercel.
2.  **Environment Variables:** Add the following in Vercel Settings:
    - `DATABASE_URL`: Your Postgres connection string.
    - `JWT_SECRET`: A long random string (e.g. `my-super-secret-key-123`).
3.  **Build Command:** `npx prisma generate && next build` (Vercel usually detects this).
    *   *Important:* You might need to run `npx prisma migrate deploy` during build or locally against the production DB.
    *   **Recommended:** Run migration locally against production DB:
        ```bash
        DATABASE_URL="your-production-url" npx prisma migrate deploy
        ```

### Step 5: Verify
- Go to your Vercel URL.
- Login with the admin credentials.
- Configure settings (App Name, etc).

## Developer Info
- Developed by: **NADIM ANWAR**
- Tech Stack: Next.js 15, Prisma, Tailwind CSS.
