
# My Jen — Personal AI-Powered Job Tracker

A personal AI-powered job tracking platform that helps job seekers organize opportunities, track applications, manage reminders, and interact with their job data through an AI assistant.

## Overview

Job searching involves multiple platforms, scattered application details, and difficulty tracking applications and follow-ups.

**My Jen** brings the job search process into one centralized workspace with a web dashboard, Chrome extension, and AI-powered assistant.

## Features

### 1. Job Tracking Dashboard
- Centralized dashboard for managing job opportunities.
- Separate views for viewed and applied jobs.
- Track company, role, job description, and source platform.
- Update job statuses.
- Search and organize saved opportunities.
- Archive and manage job records.

### 2. Chrome Extension
- Extract job details from supported job portals.
- Manual job extraction through an explicit user action.
- Prevents automatic saving of every visited job page.
- Quick access to the My Jen dashboard.

**Supported platforms:**
- LinkedIn
- Internshala
- Naukri
- Wellfound
- Unstop

### 3. AI-Powered Job Assistant
- Chat with your saved job data.
- Ask questions about viewed and applied opportunities.
- Retrieve job-related information using natural language.
- Powered by OpenRouter API.
- Uses authenticated user-specific job records as context.

### 4. Reminders
- Create reminders associated with saved jobs.
- Support deadline and follow-up reminder types.
- Set custom reminder dates and times.
- Mark reminders as completed.
- Update and delete reminders.

### 5. Authentication and Security
- Email and password authentication.
- Email verification.
- Protected dashboard routes.
- Supabase session management.
- User-specific job access.
- Row Level Security (RLS).
- Authenticated API endpoints.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Route Handlers |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth, Supabase SSR |
| AI Integration | OpenRouter API |
| Browser Extension | Chrome Extension Manifest V3 |
| Icons | Lucide React |
| Deployment | Planned: Vercel |

## Architecture

My Jen uses Next.js App Router for its frontend and backend.

The Chrome extension extracts job information through explicit user interaction and communicates with the application API.

Supabase handles authentication and persistent storage, while server-side API routes verify the authenticated user before accessing their data.

The AI assistant retrieves the user's saved job records and provides them as context to a language model through OpenRouter.

```text
                 USER
                   |
          +--------+--------+
          |                 |
     Web Dashboard    Chrome Extension
          |                 |
          +--------+--------+
                   |
            Next.js Application
                   |
             API Route Handlers
              /      |      \
             /       |       \
        Supabase  OpenRouter  Supabase
        Auth & DB     AI      PostgreSQL
```

## Project Structure

```text
my-jen/
│
├── app/
│   ├── api/
│   │   ├── jobs/
│   │   ├── reminders/
│   │   └── chat/
│   │
│   ├── auth/
│   │   └── callback/
│   │
│   ├── login/
│   ├── signup/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   └── Reminders.tsx
│
├── lib/
│   └── supabase/
│       ├── admin.ts
│       ├── client.ts
│       ├── server.ts
│       └── proxy.ts
│
├── extension/
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   ├── content.js
│   └── background.js
│
├── public/
├── proxy.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Supabase account
- OpenRouter API key
- Google Chrome (for the extension)

### 1. Clone the repository

```bash
git clone https://github.com/tharunika-19/my-jen.git

cd my-jen
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url

NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

OPENROUTER_API_KEY=your_openrouter_api_key

OPENROUTER_MODEL=your_openrouter_model

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Important:** Never commit `.env.local` or expose your Supabase service-role key in browser-side code or the Chrome extension.

### 4. Configure Supabase

1. Create a Supabase project.
2. Configure the required database tables.
3. Enable email authentication.
4. Configure the authentication callback URL.
5. Enable Row Level Security on user-data tables.
6. Create policies to restrict access to each user's records.

Local authentication callback:

```text
http://localhost:3000/auth/callback
```

### 5. Run the application

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

For Windows environments where Turbopack native bindings are unavailable, run:

```bash
npm run dev -- --webpack
```

### 6. Load the Chrome extension

1. Open Google Chrome.
2. Navigate to `chrome://extensions`.
3. Enable Developer mode.
4. Click **Load unpacked**.
5. Select the extension directory containing `manifest.json`.

## API Overview

### Jobs API — `/api/jobs`

| Method | Description |
|---|---|
| GET | Retrieve authenticated user's jobs |
| POST | Create a job |
| PATCH | Update a job |
| DELETE | Delete an eligible job |

### Reminders API — `/api/reminders`

| Method | Description |
|---|---|
| GET | Retrieve reminders |
| POST | Create a reminder |
| PATCH | Complete or update reminder notification status |
| DELETE | Delete a reminder |

### AI Chat API — `/api/chat`

| Method | Description |
|---|---|
| POST | Send a message and receive an AI-generated response using job context |

## Database

My Jen uses Supabase PostgreSQL.

Core tables:

- `jobs` — stores job opportunity details and ownership.
- `reminders` — stores job-related reminders.
- `applications` — application-related records.
- `activity_events` — tracks user activity.
- `notes` — stores additional job-related notes.

Row Level Security is enabled to protect user data. CRUD policies have been configured for the jobs and reminders tables.

## Roadmap

- [ ] Automated job deadline extraction.
- [ ] Reminder notifications.
- [ ] Improved AI responses with structured job summaries.
- [ ] Secure authentication integration for the Chrome extension.
- [ ] Multi-user isolation testing.
- [ ] Production deployment.
- [ ] Job-search analytics and insights.

## Design Principles

1. **Centralization:** Keep job opportunities and application information in one place.
2. **Intentional tracking:** Save jobs through explicit user actions.
3. **Useful AI:** Make saved job information accessible through natural-language interaction.
4. **Privacy:** Keep user data isolated through authentication and database-level security.

## Author

**Tharunika Bodasu**

- GitHub: [@tharunika-19](https://github.com/tharunika-19)
- LinkedIn: [Tharunika Bodasu](https://www.linkedin.com/in/tharunika-bodasu/)

---

*My Jen — Making the job search journey a little more organized, one opportunity at a time.*
