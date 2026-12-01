<div align="center">

# MailStorm

**Your contacts. Your campaigns. One place.**

An email campaign platform by **TechDwar Technologies**.
Plan your outreach, manage contacts, and keep track of every campaign from one dashboard.

**[Open MailStorm →](https://mailstorm.techdwar.com)** · **[Visit TechDwar](https://techdwar.com)**

![Status: Live](https://img.shields.io/badge/Status-Live-15803d?style=flat-square)
![React](https://img.shields.io/badge/React-19-149eca?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square)
![MySQL](https://img.shields.io/badge/MySQL-8%2B-4479a1?style=flat-square)

</div>

---

## Meet MailStorm

MailStorm brings the everyday work of email outreach into one place. Import your contacts, prepare a template, connect your email account, and launch a campaign. Follow delivery progress and review the results without switching between tools.

**MailStorm is a product of TechDwar Technologies and is live at [mailstorm.techdwar.com](https://mailstorm.techdwar.com).**

## What you can do

- **Manage your audience** — Import CSV or Excel files, organize contacts into groups, and filter your lists.
- **Create reusable emails** — Build rich-text or HTML templates with personalized fields such as `{{name}}` and `{{company}}`.
- **Run campaigns your way** — Send immediately or schedule a campaign, with controls to pause and resume delivery.
- **Control sending pace** — Configure batch sizes, delays, and retry attempts.
- **Connect SMTP accounts** — Add email providers or custom SMTP servers, test connections, and store credentials with encryption.
- **Follow campaign results** — Review delivery statuses, dashboard summaries, and reports.
- **Work with AI assistance** — Use the optional OpenRouter integration and terminal agents for outreach tasks.

## Built with

| Area | Technology |
| --- | --- |
| Web app | React 19, TypeScript, Vite 6, Tailwind CSS 4 |
| UI and data | Radix UI, Framer Motion, TanStack Query, Zustand, Recharts |
| API | Node.js, Express, TypeScript, Zod |
| Database | MySQL with Prisma ORM |
| Email | Nodemailer and configurable SMTP accounts |
| Authentication | JWT access tokens, refresh cookies, bcrypt password hashing |
| Credential encryption | AES-256-GCM |
| Optional AI | OpenRouter and a terminal agent interface |

## Run locally

You will need Node.js 18 or later, npm, and a running MySQL 8+ database. An OpenRouter API key is optional for AI features.

Run these commands from your local MailStorm project folder.

### 1. Install dependencies

```powershell
npm run install:all
```

### 2. Configure the environment

For a fresh checkout, copy the example configuration:

```powershell
Copy-Item .env.example .env
Copy-Item .env.example backend/.env
```

If you already have `.env` files, edit those instead of overwriting them. Update the database connection and secrets before starting the app.

| Variable | Local configuration |
| --- | --- |
| `DATABASE_URL` | Your MySQL connection string, such as `mysql://USER:PASSWORD@localhost:3306/emailcampaign_db` |
| `JWT_ACCESS_SECRET` | A unique secret of at least 32 characters |
| `JWT_REFRESH_SECRET` | A separate secret of at least 32 characters |
| `ENCRYPTION_KEY` | Exactly 32 characters |
| `ENCRYPTION_IV` | Exactly 16 characters; required by the current configuration validator |
| `APP_URL` | `http://localhost:5173` |
| `API_URL` | `http://localhost:5000` |
| `CORS_ORIGIN` | `http://localhost:5173` |
| `OPENROUTER_API_KEY` | Optional API key for AI features |
| `OPENROUTER_MODEL` | Optional model selection; the example uses `openrouter/auto` |

The `.env.example` file contains the full list of settings. Keep real credentials out of version control.

### 3. Prepare the local database

Create a database in MySQL:

```sql
CREATE DATABASE IF NOT EXISTS emailcampaign_db;
```

Apply the schema and create the local starter account:

```powershell
Set-Location backend
npx prisma db push
npm run prisma:seed
Set-Location ..
```

The seed script creates a local admin account with email `admin@emailcampaign.com` and password `Admin@123`. Replace these defaults before using the seed in a shared or production environment.

### 4. Start the app

```powershell
npm run dev
```

| Service | Local URL |
| --- | --- |
| Web app | [localhost:5173](http://localhost:5173) |
| API health check | [localhost:5000/api/health](http://localhost:5000/api/health) |

On Windows, you can also use `start.bat` to launch the development servers.

## Project layout

| Path | Contents |
| --- | --- |
| `frontend/` | React web app, pages, components, and client state |
| `backend/src/` | Express API, authentication, campaigns, email services, and AI agents |
| `backend/prisma/` | Database schema and seed script |
| `cli/` | Interactive terminal interface for agent tasks |
| `docs/` | API, installation, and deployment documentation |
| `.env.example` | Environment configuration template |
| `vercel.json` | Frontend and backend deployment configuration |
| `start.bat` | Windows development launcher |

## Useful commands

Run these from the project root unless a folder is specified.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the frontend and backend together |
| `npm run install:all` | Install dependencies for the root, frontend, backend, and CLI |
| `npm run cli` | Open the terminal agent interface |
| `npm run cli:build` | Build the CLI |
| `npm run build --prefix frontend` | Type-check and build the web app |
| `npm run build --prefix backend` | Generate the Prisma client |
| `npm run build:tsc --prefix backend` | Compile the backend TypeScript |
| `npm run prisma:generate --prefix backend` | Regenerate the Prisma client |
| `npm run prisma:seed --prefix backend` | Seed the database |
| `npm run prisma:studio --prefix backend` | Browse the database with Prisma Studio |

For terminal assistance, launch `npm run cli` and enter `/help`. Available specialist commands include `/email`, `/lead`, `/crm`, `/proposal`, `/research`, `/meeting`, and `/analytics`.

## Live product

**[Launch MailStorm](https://mailstorm.techdwar.com)**

The repository includes Vercel configuration for the web app and API. Production requires its own environment variables and a reachable MySQL database. The documents below provide additional reference material; the deployment guide covers a separate VPS setup.

- [Installation guide](docs/INSTALLATION.md)
- [API reference](docs/API.md)
- [VPS deployment guide](docs/DEPLOYMENT.md)

---

**MailStorm · A product of [TechDwar Technologies](https://techdwar.com).**
