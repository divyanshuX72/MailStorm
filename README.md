<div align="center">

![MailStorm — a product of TechDwar Technologies](docs/assets/mailstorm-banner.svg)

# MailStorm

### Email campaigns, without the scattered work.

Manage contacts, create personalized emails, connect your SMTP accounts, and follow every campaign from one dashboard.

**A product of [TechDwar Technologies](https://techdwar.com)**

**[Launch MailStorm →](https://mailstorm.techdwar.com)** · **[Explore TechDwar](https://techdwar.com)**

![Live](https://img.shields.io/badge/Product-Live-15803d?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8%2B-4479a1?style=for-the-badge&logo=mysql&logoColor=white)

</div>

---

## What is MailStorm?

MailStorm is an email campaign management platform built to make business outreach easier to organize. It brings contact lists, email templates, SMTP accounts, campaign controls, files, and reports into one workspace.

Instead of preparing every email separately, you can import your audience, create a reusable message, personalize it for each recipient, and manage delivery from a single dashboard.

Use it for product announcements, customer updates, event invitations, newsletters, or business outreach. You connect your own SMTP account, so sending happens through the email provider you choose.

**MailStorm is a product of TechDwar Technologies, live at [mailstorm.techdwar.com](https://mailstorm.techdwar.com).**

## See the workflow

![Animated MailStorm workflow: import contacts, create a template, connect SMTP, send a campaign, and review results](docs/assets/mailstorm-workflow.gif)

*An animated guide to the campaign workflow.*

| Step | What you do |
| --- | --- |
| 01 · Bring your audience | Import a CSV or Excel file, or add contacts individually. |
| 02 · Prepare your message | Create an HTML or plain-text template with personalized fields. |
| 03 · Connect your sender | Add an SMTP account and test its connection. |
| 04 · Launch your campaign | Choose recipients, a template, and a sending account. |
| 05 · Review the results | Follow recipient statuses, campaign progress, and reports. |

## Explore the README

- [Features](#features)
- [Your first campaign](#your-first-campaign)
- [Technology](#technology)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Local installation](#local-installation)
- [Environment configuration](#environment-configuration)
- [Commands](#commands)
- [API overview](#api-overview)
- [Terminal agents](#terminal-agents)
- [Deployment notes](#deployment-notes)
- [Common questions](#common-questions)
- [About TechDwar](#about-techdwar)

## Features

### Contacts and audience management

Keep your audience organized before you send.

- Add, edit, search, and delete individual contacts.
- Import contact lists from CSV and Excel files.
- Organize contacts with groups and tags.
- Select a contact group or specific recipients for a campaign.
- Manage larger lists with pagination and bulk deletion.

### Email templates and personalization

Create messages you can reuse across campaigns.

- Write HTML or plain-text email templates.
- Save a template name, subject, and message content.
- Preview HTML content before sending.
- Use fields such as `{{name}}` and `{{company}}` to personalize messages.
- Attach stored files to templates where needed.

Example message:

```text
Hi {{name}},

We have a new update to share with the team at {{company}}.
Here is a quick overview of what has changed and how it can help.

Regards,
The TechDwar Team
```

### Campaign controls

Manage the campaign from preparation through delivery.

- Create and edit campaign drafts.
- Select the sending account, template, and audience.
- Store a scheduled date and time for a campaign.
- Start, pause, resume, or cancel a campaign.
- Duplicate a campaign for reuse.
- Retry failed deliveries or preview a campaign rerun.
- Review recipient records and sending progress.
- Configure sending batches, delays, and retry attempts through the available settings.

See [Deployment notes](#deployment-notes) for details about campaign processing on Vercel and scheduled execution.

### SMTP account management

Send through your own email infrastructure.

- Add and manage multiple SMTP accounts.
- Configure provider credentials and connection settings.
- Test the connection before sending a campaign.
- Store SMTP passwords using AES-256-GCM encryption.

Sending limits depend on your SMTP provider and account settings.

### Files and recipient download links

Keep campaign documents alongside your email content.

- Upload and manage stored files.
- Rename, replace, or delete files through the API.
- Associate files with templates and campaigns.
- Share token-based download links with recipients.
- Serve supported images through inline file endpoints.

Recipient download endpoints are public through their tokens; recipients do not need a MailStorm account. In production, `PUBLIC_APP_URL` controls the stable domain used in generated links.

### Reports and activity

See what happened after you sent.

- View dashboard summaries and campaign history.
- Review daily and monthly reports.
- Check SMTP account usage.
- Read activity logs.
- Export reports to Excel.

### Accounts and access

- Registration, login, and logout.
- Profile updates and password changes.
- Forgot-password and reset-password flows.
- JWT access tokens and refresh cookies.
- Password hashing, request validation, and API rate limiting.

## Your first campaign

1. **Sign in** to MailStorm.
2. **Add an SMTP account** and test the connection.
3. **Import your contacts** and organize the audience into a group.
4. **Create a template** with a subject and personalized message.
5. **Create a campaign** using your template, sender, and recipients.
6. **Review the details** and start sending.
7. **Follow progress** from the campaign page, then review reports.

## Technology

| Layer | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| Styling and interaction | Tailwind CSS 4, Radix UI, Framer Motion, Lucide |
| Client state and data | Zustand, TanStack Query, Axios |
| Charts | Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | MySQL, Prisma ORM |
| Email and imports | Nodemailer, Multer, XLSX |
| Authentication and validation | JWT, bcryptjs, Zod |
| Security middleware | Helmet, CORS, Express Rate Limit |
| Optional AI integration | OpenRouter |
| Terminal interface | TypeScript CLI |

## Architecture

The React app and terminal interface use the Express API. Prisma handles database access, while the email service sends messages through the configured SMTP provider.

```mermaid
flowchart TD
    Web[React web app] --> API[Express API]
    CLI[Terminal interface] --> API
    API --> DB[(MySQL via Prisma)]
    API --> SMTP[SMTP provider]
    API --> AI[Optional OpenRouter integration]
```

## Project structure

| Path | Purpose |
| --- | --- |
| `frontend/src/pages/` | Dashboard, campaigns, contacts, templates, SMTP, reports, and account pages |
| `frontend/src/components/` | Shared UI components |
| `frontend/src/services/` | API clients |
| `frontend/src/store/` | Client state |
| `backend/src/routes/` | REST API endpoints |
| `backend/src/controllers/` | Request handlers |
| `backend/src/services/` | Campaign processing, email, files, and application logic |
| `backend/src/repositories/` | Database access |
| `backend/src/agents/` | Agent registry and command handlers |
| `backend/src/middleware/` | Authentication, validation, and error handling |
| `backend/prisma/` | Database schema and seed script |
| `cli/` | Interactive terminal interface |
| `docs/` | Supporting documentation |
| `docs/assets/` | README banner and animated workflow |
| `.env.example` | Environment configuration template |
| `vercel.json` | Vercel deployment routing and service configuration |
| `start.bat` | Windows development launcher |

## Local installation

### Requirements

- Node.js 18 or later and npm.
- MySQL 8 or later.
- An SMTP account to send emails.
- An OpenRouter API key if you want to use AI features.

Open a terminal in your local MailStorm project folder.

### 1. Install dependencies

```powershell
npm run install:all
```

This installs dependencies for the root project, frontend, backend, and CLI.

### 2. Create environment files

For a fresh checkout:

```powershell
Copy-Item .env.example .env
Copy-Item .env.example backend/.env
```

If these files already exist, update them instead of overwriting them. Set your database connection and secrets using the reference below.

### 3. Create the database

Run this in MySQL:

```sql
CREATE DATABASE IF NOT EXISTS emailcampaign_db;
```

Apply the schema and seed your local database:

```powershell
Set-Location backend
npx prisma db push
npm run prisma:seed
Set-Location ..
```

### 4. Start development

```powershell
npm run dev
```

| Service | Address |
| --- | --- |
| Web app | [http://localhost:5173](http://localhost:5173) |
| API health check | [http://localhost:5000/api/health](http://localhost:5000/api/health) |

Windows users can also run `start.bat`.

### Local starter account

The seed script creates the following admin account:

| Field | Value |
| --- | --- |
| Email | `admin@emailcampaign.com` |
| Password | `Admin@123` |
| Role | `ADMIN` |

Replace the starter credentials before using this account in a shared or production environment.

## Environment configuration

Use `.env.example` as the complete reference. These are the main values to configure:

| Variable | Purpose or value |
| --- | --- |
| `NODE_ENV` | `development` locally; `production` for deployment |
| `PORT` | Backend port; defaults to `5000` |
| `APP_URL` | Web app URL; locally `http://localhost:5173` |
| `API_URL` | API base URL; locally `http://localhost:5000` |
| `PUBLIC_APP_URL` | Stable public origin for recipient file links; production: `https://mailstorm.techdwar.com` |
| `DATABASE_URL` | MySQL connection string, such as `mysql://USER:PASSWORD@localhost:3306/emailcampaign_db` |
| `JWT_ACCESS_SECRET` | Unique access-token secret, at least 32 characters |
| `JWT_REFRESH_SECRET` | Separate refresh-token secret, at least 32 characters |
| `ENCRYPTION_KEY` | Exactly 32 characters |
| `ENCRYPTION_IV` | Exactly 16 characters; required by the current validator. The encryption service generates a fresh IV per operation. |
| `CORS_ORIGIN` | Allowed frontend origin; locally `http://localhost:5173` |
| `UPLOAD_DIR` | Upload directory setting; Vercel uses temporary storage for filesystem uploads |
| `OPENROUTER_API_KEY` | Optional OpenRouter credential |
| `OPENROUTER_MODEL` | Optional AI model selection |

Keep actual credentials in your environment configuration and out of version control.

## Commands

Run these commands from the project root.

| Command | Action |
| --- | --- |
| `npm run dev` | Start frontend and backend together |
| `npm run install:all` | Install all project dependencies |
| `npm run cli` | Launch the terminal interface |
| `npm run cli:build` | Build the terminal interface |
| `npm run build --prefix frontend` | Type-check and build the frontend |
| `npm run build --prefix backend` | Generate the Prisma client |
| `npm run build:tsc --prefix backend` | Compile backend TypeScript |
| `npm run prisma:generate --prefix backend` | Regenerate the Prisma client |
| `npm run prisma:seed --prefix backend` | Seed the configured database |
| `npm run prisma:studio --prefix backend` | Open the database browser |

## API overview

The API uses the `/api` prefix. Most routes require authentication; the health check, public authentication routes, and recipient file endpoints are exceptions.

| Area | Example endpoints |
| --- | --- |
| Health | `GET /api/health` |
| Authentication | `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout` |
| Account | `GET /api/auth/profile`, `PUT /api/auth/profile`, `PUT /api/auth/change-password` |
| Contacts | `GET /api/contacts`, `POST /api/contacts/import`, `GET /api/contacts/groups` |
| Templates | `GET /api/templates`, `POST /api/templates` |
| SMTP | `GET /api/smtp`, `POST /api/smtp/:id/test` |
| Campaigns | `POST /api/campaigns`, `POST /api/campaigns/:id/start` |
| Campaign controls | `POST /api/campaigns/:id/pause`, `POST /api/campaigns/:id/resume`, `POST /api/campaigns/:id/retry` |
| Progress | `GET /api/campaigns/:id/progress`, `GET /api/campaigns/:id/recipients` |
| Reports | `GET /api/reports/dashboard`, `GET /api/reports/campaign-history` |
| Excel export | `GET /api/reports/export/excel` |
| Files | `POST /api/files/upload`, `GET /api/files/download/:token` |
| Agents | `GET /api/agents`, `POST /api/agents/email/execute` |

See [docs/API.md](docs/API.md) for additional reference. Route definitions in `backend/src/routes/` describe the current implementation.

## Terminal agents

For a terminal-based workflow:

```powershell
npm run cli
```

Enter `/help` to see the available commands.

| Agent or command | Current status |
| --- | --- |
| `/main` | Active main agent |
| `/email` | Active email agent for campaign-related tasks |
| `/lead` | Coming soon |
| `/crm` | Coming soon |
| `/proposal` | Coming soon |
| `/research` | Coming soon |
| `/meeting` | Coming soon |
| `/analytics` | Coming soon |
| `/settings` | Terminal configuration |
| `/exit` | Close the terminal interface |

AI-backed requests require an OpenRouter configuration. Planned specialist agents are registered as coming soon and do not yet provide their full workflows.

## Deployment notes

**Live product: [https://mailstorm.techdwar.com](https://mailstorm.techdwar.com)**

The included `vercel.json` configures separate frontend and backend services, routes `/api/*` requests to Express, and serves the React app for frontend routes.

For production, configure:

- A MySQL database reachable from the deployed backend.
- Production JWT secrets and encryption settings.
- The public domain in `APP_URL`, `API_URL`, and `CORS_ORIGIN` as appropriate to your deployment.
- `PUBLIC_APP_URL=https://mailstorm.techdwar.com` for stable recipient file links.
- SMTP accounts through the application.

**Campaign execution:** On Vercel, running campaigns advance through bounded API batches driven by frontend requests. Long-running Node deployments use background processing. A scheduled date is stored with a campaign; unattended scheduled starts require an appropriate scheduler or worker setup. Keep this execution model in mind when planning unattended sends.

Additional guides:

- [Installation reference](docs/INSTALLATION.md)
- [API reference](docs/API.md)
- [VPS deployment reference](docs/DEPLOYMENT.md) — covers a separate PM2 and Nginx setup.

## Common questions

### Do I need to install anything to use the live product?

Open [mailstorm.techdwar.com](https://mailstorm.techdwar.com) in your browser. Local installation is for development or running your own instance.

### Does MailStorm provide an email account?

You connect your own SMTP account. MailStorm manages the campaign and uses that account to send messages.

### Can recipients download files without signing in?

Yes. Recipient download links use public token-based endpoints. Configure `PUBLIC_APP_URL` with your production domain so generated links point to the stable product URL.

### Why does the local backend root show “Endpoint not found”?

The backend serves API routes. Open `/api/health` to check the API, or visit `http://localhost:5173` for the web app.

### Why is my database connection failing?

Check that MySQL is running, the database exists, and `DATABASE_URL` contains the correct host, port, database name, and credentials. For a deployed app, the database must accept connections from the hosting environment.

### Why is an SMTP connection failing?

Check the host, port, encryption settings, and credentials. If your provider requires an app password or SMTP access to be enabled, complete that setup before testing again.

## About TechDwar

MailStorm is built by **TechDwar Technologies** to make everyday email outreach easier to manage.

**[Use MailStorm](https://mailstorm.techdwar.com)** · **[Visit TechDwar](https://techdwar.com)**

---

<div align="center">

**MailStorm**

Your audience. Your message. Your next campaign.

*A product of TechDwar Technologies.*

</div>
