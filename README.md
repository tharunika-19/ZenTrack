# My Jen – AI-Powered Job & Internship Tracker

**Your personal career companion to organize, track, and manage job and internship opportunities.**

My Jen is a full-stack job and internship tracking application designed to make the job search process more organized and manageable. It combines a Chrome Extension, an interactive web dashboard, a database, and AI-powered assistance to help users keep track of opportunities in one place.

Instead of manually maintaining spreadsheets or losing track of interesting opportunities, My Jen provides a centralized workspace to manage your job-search journey.

---

## ✨ Features

### 🔍 1. Chrome Extension – Job Extraction
- Extract job details directly from supported job portals.
- Manually capture job information with a single click.
- Save extracted opportunities to your personal dashboard.
- Avoid duplicate job entries.

### 📊 2. Personal Dashboard
- View an overview of your job-search activity.
- Track the total number of jobs viewed and applied to.
- Organize opportunities in separate sections.
- Manage your career-search activity from one place.

### 💼 3. Job & Application Tracking
- Maintain separate **Viewed Jobs** and **Applied Jobs** sections.
- Track application status.
- Store important job information, including company, role, location, and application link.
- Manage and delete applied job entries.

### 🤖 4. AI-Powered Career Assistant
- Integrated an AI chatbot using OpenRouter.
- Ask questions about your tracked job opportunities.
- Get assistance based on your stored job information.

### 🔔 5. Reminder Management (to be implemented)
- Create reminders for application deadlines and follow-ups.
- Manage upcoming reminders from the dashboard.
- View upcoming job deadlines.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | Supabase, PostgreSQL |
| Browser Extension | Chrome Extension API (Manifest V3), JavaScript |
| AI Integration | OpenRouter API |
| Version Control | Git, GitHub |

---

## 🏗️ Architecture

My Jen connects three main components:

1. **Chrome Extension:** Extracts job information from supported job portals when the user requests it.
2. **Next.js Application:** Provides the dashboard, job management interface, AI assistant, and API endpoints.
3. **Supabase Database:** Stores job information and application-related data.

### Workflow

```text
       Job Portals
            |
            v
     Chrome Extension
       (Manual Extract)
            |
            v
       Next.js API
            |
            v
    Supabase Database
            |
            v
      My Jen Dashboard
            |
       +----+----+
       |         |
       v         v
   Job Tracker  AI Assistant
```

---

## 🚀 Getting Started

Follow these steps to run My Jen locally.

### Prerequisites

- Node.js and npm
- Google Chrome
- A Supabase account
- An OpenRouter API key

### 1. Clone the Repository

```bash
git clone https://github.com/tharunika-19/my-jen.git
```

### 2. Navigate to the Project

```bash
cd my-jen
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the following environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=your_openrouter_model
```

Replace the placeholders with your own credentials.

**Important:** Never commit `.env.local` or expose your service-role key or AI API key in client-side code.

### 5. Run the Development Server

```bash
npm run dev -- --webpack
```

Open the application at:

```text
http://localhost:3000
```

### 6. Install the Chrome Extension

1. Open `chrome://extensions/` in Google Chrome.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `extension` folder inside the project.
5. Pin My Jen to your Chrome toolbar.

You can now open the dashboard or manually extract job details from supported job portals.

---

## 📁 Project Structure

```text
my-jen/
│
├── app/
│   ├── api/
│   │   ├── chat/
│   │   ├── jobs/
│   │   └── reminders/
│   │
│   └── page.tsx
│
├── components/
│   └── Reminders.tsx
│
├── extension/
│   ├── background.js
│   ├── content.js
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   └── icons/
│
├── lib/
│   └── supabase/
│       ├── admin.ts
│       └── client.ts
│
├── public/
├── .env.local
├── package.json
└── README.md
```

---

## 🔮 Upcoming Improvements

My Jen is an evolving project. Some planned improvements include:

- Automatic extraction of application deadlines from job listings.
- Displaying deadlines directly in the Viewed Jobs section.
- Automatically generating reminders based on upcoming deadlines.
- Configurable reminder schedules and browser notifications.
- Improved job extraction accuracy across supported job portals.
- Secure authentication and user-specific data access.

---

## 🎯 Project Goal

The goal of My Jen is to build a practical, AI-powered career management companion that reduces the effort involved in organizing job opportunities and helps students stay on top of their internship and job applications.

This project also serves as a hands-on exploration of full-stack development, browser extension development, API integration, database management, and AI-powered application features.

---

## 👩‍💻 Developer

**Tharunika Bodasu**

- GitHub: [@tharunika-19](https://github.com/tharunika-19)
- Project Repository: [My Jen](https://github.com/tharunika-19/my-jen)

---

*Built with curiosity, consistency, and the goal of making the job search journey a little easier. ❤️*
