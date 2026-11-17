
"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Eye,
  BriefcaseBusiness,
  NotebookPen,
  Settings,
  Search,
  CalendarDays,
  ChevronRight,
  Bookmark,
  Menu,
  X,
  CheckCircle2,
  Mail,
  Plus,
  Trash2,
  Pencil,
  Save,
  ExternalLink,
  CircleUserRound,
  FileText,
} from "lucide-react";

// =====================================================
// TYPES
// =====================================================

type JobStatus = "Viewed" | "Saved" | "Apply Clicked";

type ApplicationStatus =
  | "Submitted"
  | "Under Review"
  | "Shortlisted"
  | "Interview"
  | "Rejected"
  | "Offer";

type Job = {
  id: number;
  company: string;
  role: string;
  location: string;
  portal: string;
  deadline: string;
  status: JobStatus;
  url: string;
  viewedDate: string;
};

type Application = {
  id: number;
  company: string;
  role: string;
  portal: string;
  location: string;
  appliedDate: string;
  status: ApplicationStatus;
  confirmation: string;
  followUp: string;
  email: string;
  url: string;
};

type Note = {
  id: number;
  title: string;
  content: string;
  category: string;
  updatedAt: string;
};

type ActivityEvent = {
  id: number;
  title: string;
  company: string;
  role: string;
  type: string;
  date: string;
};

// =====================================================
// SAMPLE DATA
// =====================================================

const initialJobs: Job[] = [
  {
    id: 1,
    company: "Microsoft",
    role: "Software Engineering Intern",
    location: "Hyderabad, India",
    portal: "LinkedIn",
    deadline: "2026-11-30",
    status: "Saved",
    url: "https://www.linkedin.com/jobs/",
    viewedDate: "2026-11-15",
  },
  {
    id: 2,
    company: "Adobe",
    role: "Machine Learning Intern",
    location: "Noida, India",
    portal: "Unstop",
    deadline: "2026-12-05",
    status: "Viewed",
    url: "https://unstop.com/",
    viewedDate: "2026-11-14",
  },
  {
    id: 3,
    company: "Google",
    role: "AI/ML Intern",
    location: "Bengaluru, India",
    portal: "LinkedIn",
    deadline: "2026-12-10",
    status: "Apply Clicked",
    url: "https://www.linkedin.com/jobs/",
    viewedDate: "2026-11-13",
  },
  {
    id: 4,
    company: "Amazon",
    role: "SDE Intern",
    location: "Bengaluru, India",
    portal: "Naukri",
    deadline: "2026-12-15",
    status: "Viewed",
    url: "https://www.naukri.com/",
    viewedDate: "2026-11-12",
  },
];

const initialApplications: Application[] = [
  {
    id: 101,
    company: "Airbnb",
    role: "Software Engineering Intern",
    portal: "LinkedIn",
    location: "Bengaluru, India",
    appliedDate: "2026-11-15",
    status: "Submitted",
    confirmation: "Received",
    followUp: "2026-11-22",
    email: "Application confirmation received",
    url: "https://www.linkedin.com/jobs/",
  },
  {
    id: 102,
    company: "Amazon",
    role: "Machine Learning Intern",
    portal: "Company Website",
    location: "Hyderabad, India",
    appliedDate: "2026-11-12",
    status: "Shortlisted",
    confirmation: "Received",
    followUp: "2026-11-20",
    email: "Recruiter response received",
    url: "https://www.amazon.jobs/",
  },
  {
    id: 103,
    company: "Google",
    role: "AI/ML Intern",
    portal: "LinkedIn",
    location: "Bengaluru, India",
    appliedDate: "2026-11-08",
    status: "Under Review",
    confirmation: "Pending",
    followUp: "2026-11-25",
    email: "No email received yet",
    url: "https://careers.google.com/",
  },
];

const initialNotes: Note[] = [
  {
    id: 201,
    title: "Interview preparation",
    content:
      "Revise DSA, OOP concepts, DBMS, operating systems and basic ML questions.",
    category: "Preparation",
    updatedAt: "2026-11-15",
  },
  {
    id: 202,
    title: "Follow up with recruiter",
    content:
      "Check the application status and send a polite follow-up email if there is no response.",
    category: "Follow-up",
    updatedAt: "2026-11-14",
  },
];

const initialEvents: ActivityEvent[] = [
  {
    id: 301,
    title: "Application submitted",
    company: "Airbnb",
    role: "Software Engineering Intern",
    type: "submitted",
    date: "2026-11-15",
  },
  {
    id: 302,
    title: "Job saved",
    company: "Microsoft",
    role: "Software Engineering Intern",
    type: "saved",
    date: "2026-11-14",
  },
  {
    id: 303,
    title: "Opportunity viewed",
    company: "Google",
    role: "AI/ML Intern",
    type: "viewed",
    date: "2026-11-13",
  },
  {
    id: 304,
    title: "Confirmation email received",
    company: "Amazon",
    role: "Machine Learning Intern",
    type: "email",
    date: "2026-11-12",
  },
];

// =====================================================
// LOCAL STORAGE HOOK
// =====================================================

function usePersistentState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);

      if (stored) {
        setValue(JSON.parse(stored) as T);
      }
    } catch (error) {
      console.error("Could not load saved data:", error);
    }

    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Could not save data:", error);
    }
  }, [key, value, ready]);

  return [value, setValue] as const;
}

// =====================================================
// HELPER FUNCTIONS
// =====================================================

function formatDate(date: string) {
  if (!date) return "Not set";

  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function isUpcoming(date: string) {
  if (!date) return false;

  const deadline = new Date(date + "T23:59:59");
  return deadline >= new Date();
}

function matchesSearch(text: string, query: string) {
  return text.toLowerCase().includes(query.toLowerCase());
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function Home() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const [jobs, setJobs] = usePersistentState<Job[]>(
    "myjen-jobs",
    initialJobs
  );

  const [applications, setApplications] =
    usePersistentState<Application[]>(
      "myjen-applications",
      initialApplications
    );

  const [notes, setNotes] = usePersistentState<Note[]>(
    "myjen-notes",
    initialNotes
  );

  const [events, setEvents] = usePersistentState<ActivityEvent[]>(
    "myjen-events",
    initialEvents
  );

  // Search and filter states
  const [jobSearch, setJobSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("All");

  const [applicationSearch, setApplicationSearch] = useState("");
  const [applicationFilter, setApplicationFilter] = useState("All");

  const [noteSearch, setNoteSearch] = useState("");
  const [noteCategory, setNoteCategory] = useState("All");

  const [activitySearch, setActivitySearch] = useState("");

  // Form states
  const [showJobForm, setShowJobForm] = useState(false);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);

  const [jobForm, setJobForm] = useState({
    company: "",
    role: "",
    location: "",
    portal: "",
    deadline: "",
    url: "",
  });

  const [noteForm, setNoteForm] = useState({
    title: "",
    content: "",
    category: "General",
  });

  // Greeting
  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning!"
      : currentHour < 17
      ? "Good afternoon!"
      : "Good evening!";

  // =====================================================
  // ACTIVITY LOGGER
  // =====================================================

  function addEvent(
    title: string,
    company: string,
    role: string,
    type: string
  ) {
    const newEvent: ActivityEvent = {
      id: Date.now(),
      title,
      company,
      role,
      type,
      date: today(),
    };

    setEvents((current) => [newEvent, ...current]);
  }

  // =====================================================
  // FILTERED DATA
  // =====================================================

  const filteredJobs = jobs.filter((job) => {
    const statusMatch =
      jobFilter === "All" || job.status === jobFilter;

    const text = `${job.company} ${job.role} ${job.location} ${job.portal}`;

    return statusMatch && matchesSearch(text, jobSearch);
  });

  const filteredApplications = applications.filter((application) => {
    const statusMatch =
      applicationFilter === "All" ||
      application.status === applicationFilter;

    const text =
      `${application.company} ${application.role} ${application.portal} ${application.location}`;

    return statusMatch && matchesSearch(text, applicationSearch);
  });

  const filteredNotes = notes.filter((note) => {
    const categoryMatch =
      noteCategory === "All" || note.category === noteCategory;

    const text = `${note.title} ${note.content} ${note.category}`;

    return categoryMatch && matchesSearch(text, noteSearch);
  });

  const filteredEvents = events.filter((event) => {
    const text = `${event.title} ${event.company} ${event.role}`;
    return matchesSearch(text, activitySearch);
  });

  const upcomingJobs = jobs.filter(
    (job) => job.deadline && isUpcoming(job.deadline)
  );

  // =====================================================
  // JOB ACTIONS
  // =====================================================

  function saveJob() {
    if (!jobForm.company.trim() || !jobForm.role.trim()) {
      alert("Please enter at least the company and job role.");
      return;
    }

    const newJob: Job = {
      id: Date.now(),
      company: jobForm.company,
      role: jobForm.role,
      location: jobForm.location || "Not specified",
      portal: jobForm.portal || "Other",
      deadline: jobForm.deadline,
      status: "Viewed",
      url: jobForm.url || "#",
      viewedDate: today(),
    };

    setJobs((current) => [newJob, ...current]);

    addEvent(
      "Opportunity added",
      newJob.company,
      newJob.role,
      "viewed"
    );

    setJobForm({
      company: "",
      role: "",
      location: "",
      portal: "",
      deadline: "",
      url: "",
    });

    setShowJobForm(false);
  }

  function toggleSaved(job: Job) {
    const nextStatus: JobStatus =
      job.status === "Saved" ? "Viewed" : "Saved";

    setJobs((current) =>
      current.map((item) =>
        item.id === job.id
          ? { ...item, status: nextStatus }
          : item
      )
    );

    addEvent(
      nextStatus === "Saved" ? "Job saved" : "Job removed from saved",
      job.company,
      job.role,
      "saved"
    );
  }

  function markApplyClicked(job: Job) {
    setJobs((current) =>
      current.map((item) =>
        item.id === job.id
          ? { ...item, status: "Apply Clicked" }
          : item
      )
    );

    addEvent(
      "Apply button marked as clicked",
      job.company,
      job.role,
      "applied"
    );
  }

  function moveJobToApplications(job: Job) {
    const alreadyExists = applications.some(
      (application) =>
        application.company.toLowerCase() === job.company.toLowerCase() &&
        application.role.toLowerCase() === job.role.toLowerCase()
    );

    if (alreadyExists) {
      alert("This application already exists.");
      return;
    }

    const newApplication: Application = {
      id: Date.now(),
      company: job.company,
      role: job.role,
      portal: job.portal,
      location: job.location,
      appliedDate: today(),
      status: "Submitted",
      confirmation: "Not verified",
      followUp: "",
      email: "No email recorded yet",
      url: job.url,
    };

    setApplications((current) => [newApplication, ...current]);

    setJobs((current) =>
      current.filter((item) => item.id !== job.id)
    );

    addEvent(
      "Application manually added",
      job.company,
      job.role,
      "submitted"
    );
  }

  // =====================================================
  // APPLICATION ACTIONS
  // =====================================================

  function updateApplication(
    id: number,
    changes: Partial<Application>
  ) {
    setApplications((current) =>
      current.map((application) =>
        application.id === id
          ? { ...application, ...changes }
          : application
      )
    );
  }

  // =====================================================
  // NOTE ACTIONS
  // =====================================================

  function openNewNote() {
    setEditingNoteId(null);

    setNoteForm({
      title: "",
      content: "",
      category: "General",
    });

    setShowNoteForm(true);
  }

  function editNote(note: Note) {
    setEditingNoteId(note.id);

    setNoteForm({
      title: note.title,
      content: note.content,
      category: note.category,
    });

    setShowNoteForm(true);
  }

  function saveNote() {
    if (!noteForm.title.trim() || !noteForm.content.trim()) {
      alert("Please enter a note title and content.");
      return;
    }

    if (editingNoteId !== null) {
      setNotes((current) =>
        current.map((note) =>
          note.id === editingNoteId
            ? {
                ...note,
                ...noteForm,
                updatedAt: today(),
              }
            : note
        )
      );
    } else {
      const newNote: Note = {
        id: Date.now(),
        ...noteForm,
        updatedAt: today(),
      };

      setNotes((current) => [newNote, ...current]);
    }

    setShowNoteForm(false);
    setEditingNoteId(null);
  }

  function deleteNote(id: number) {
    if (!confirm("Are you sure you want to delete this note?")) {
      return;
    }

    setNotes((current) => current.filter((note) => note.id !== id));
  }

  // =====================================================
  // NAVIGATION
  // =====================================================

  const navigation = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Viewed Jobs", icon: Eye },
    { label: "Applied Jobs", icon: BriefcaseBusiness },
    { label: "My Notes", icon: NotebookPen },
    { label: "Settings", icon: Settings },
  ];

  // =====================================================
  // REUSABLE PAGE HEADER
  // =====================================================

  function PageHeading({
    title,
    description,
  }: {
    title: string;
    description: string;
  }) {
    return (
      <div>
        <h1 className="font-heading text-3xl font-medium">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[#806C69]">
          {description}
        </p>
      </div>
    );
  }

  // =====================================================
  // STATUS BADGE
  // =====================================================

  function StatusBadge({ status }: { status: string }) {
    const color =
      status === "Offer" || status === "Shortlisted"
        ? "bg-[#E5EEE5] text-[#536D53]"
        : status === "Rejected"
        ? "bg-[#F5E3E0] text-[#995F57]"
        : status === "Interview"
        ? "bg-[#F3EADB] text-[#8A7047]"
        : "bg-[#F0E5E3] text-[#765B56]";

    return (
      <span className={`rounded-full px-3 py-1 text-xs ${color}`}>
        {status}
      </span>
    );
  }

  // =====================================================
  // MAIN LAYOUT
  // =====================================================

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#5D4744]">

      {/* MOBILE MENU */}
      <button
        onClick={() => setShowMobileMenu(!showMobileMenu)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-white p-2 shadow md:hidden"
        aria-label="Toggle navigation"
      >
        {showMobileMenu ? <X size={21} /> : <Menu size={21} />}
      </button>

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 min-h-0 flex-col overflow-y-auto overscroll-contain bg-[#A37F81] p-6 text-white transition-transform ${
          showMobileMenu ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="mb-12">
          <h1 className="font-heading text-3xl font-medium">
            My Jen
          </h1>
          <p className="mt-1 text-sm text-white/75">
            Your career companion
          </p>
        </div>

        <p className="mb-4 text-xs uppercase tracking-[0.18em] text-white/65">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.label;

            return (
              <button
                key={item.label}
                onClick={() => {
                  setActiveTab(item.label);
                  setShowMobileMenu(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                  isActive
                    ? "bg-[#F7F5F2] font-medium text-[#5D4744]"
                    : "text-white/90 hover:bg-white/15"
                }`}
              >
                <Icon size={19} strokeWidth={1.8} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-xl border border-white/25 bg-white/10 p-4">
          <p className="text-sm font-medium">
            Keep moving forward!
          </p>
          <p className="mt-1 text-xs leading-5 text-white/75">
            Every application is another opportunity.
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-h-screen md:ml-64">

        {/* TOP HEADER */}
        <header className="flex items-center justify-between border-b border-[#E7DDDA] bg-[#F7F5F2] px-5 py-5 pl-16 md:px-10">
          <div>
            <p className="text-xs text-[#806C69]">
              Your personal career workspace
            </p>
            <h2 className="mt-1 font-heading text-2xl font-medium">
              {greeting}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A37F81] font-medium text-white">
              T
            </div>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-8">

          {/* ================================================= */}
          {/* DASHBOARD */}
          {/* ================================================= */}

          {activeTab === "Dashboard" && (
            <>
              <PageHeading
                title="Your overview"
                description="Here's what's happening with your opportunities."
              />

              {/* STATISTICS */}
              <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                  {
                    label: "Jobs Viewed",
                    value: jobs.length,
                    icon: Eye,
                  },
                  {
                    label: "Applied Jobs",
                    value: applications.length,
                    icon: BriefcaseBusiness,
                  },
                  {
                    label: "Saved Jobs",
                    value: jobs.filter((j) => j.status === "Saved").length,
                    icon: Bookmark,
                  },
                  {
                    label: "Upcoming Deadlines",
                    value: upcomingJobs.length,
                    icon: CalendarDays,
                  },
                ].map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-[#E7DDDA] bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-[#806C69]">
                          {stat.label}
                        </p>
                        <Icon size={19} className="text-[#A37F81]" />
                      </div>

                      <p className="mt-2 font-heading text-2xl">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </section>

              {/* RECENT ACTIVITY */}
              <section className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm md:p-6">
                <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                  <div>
                    <h2 className="font-heading text-2xl font-medium">
                      Recent Activity
                    </h2>
                    <p className="mt-1 text-sm text-[#806C69]">
                      Your latest job-search updates.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A37F81]"
                      />
                      <input
                        value={activitySearch}
                        onChange={(e) => setActivitySearch(e.target.value)}
                        placeholder="Search activity..."
                        className="w-full rounded-xl border border-[#E7DDDA] bg-[#F7F5F2] py-2.5 pl-10 pr-3 text-sm outline-none sm:w-52"
                      />
                    </div>

                  </div>
                </div>

                <div className="mt-5 divide-y divide-[#E7DDDA]">
                  {filteredEvents.slice(0, 5).length > 0 ? (
                    filteredEvents.slice(0, 5).map((event) => (
                      <div
                        key={event.id}
                        className="flex items-center justify-between gap-3 py-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0E5E3]">
                            {event.type === "submitted" ? (
                              <CheckCircle2 size={18} className="text-[#A37F81]" />
                            ) : event.type === "email" ? (
                              <Mail size={18} className="text-[#A37F81]" />
                            ) : (
                              <Eye size={18} className="text-[#A37F81]" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {event.title}
                            </p>
                            <p className="truncate text-xs text-[#806C69]">
                              {event.company} · {event.role}
                            </p>
                          </div>
                        </div>

                        <p className="shrink-0 text-xs text-[#806C69]">
                          {formatDate(event.date)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-[#806C69]">
                      No recent activity found.
                    </p>
                  )}
                </div>

              </section>

              {/* DEADLINES AND RECENT JOBS */}
              <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-medium">
                      Upcoming Deadlines
                    </h2>
                    <CalendarDays size={19} className="text-[#A37F81]" />
                  </div>

                  <div className="mt-5 space-y-4">
                    {upcomingJobs.slice(0, 4).map((job) => (
                      <div key={job.id}>
                        <p className="text-sm font-medium">{job.role}</p>
                        <p className="mt-1 text-xs text-[#806C69]">
                          {job.company} · {formatDate(job.deadline)}
                        </p>
                      </div>
                    ))}

                    {upcomingJobs.length === 0 && (
                      <p className="text-sm text-[#806C69]">
                        No upcoming deadlines recorded.
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => setActiveTab("Viewed Jobs")}
                    className="mt-5 flex items-center gap-2 text-sm font-medium text-[#A37F81]"
                  >
                    View opportunities
                    <ChevronRight size={17} />
                  </button>
                </div>

                <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-medium">
                      Recent Applications
                    </h2>
                    <BriefcaseBusiness size={19} className="text-[#A37F81]" />
                  </div>

                  <div className="mt-5 space-y-4">
                    {applications.slice(0, 4).map((application) => (
                      <div key={application.id}>
                        <p className="text-sm font-medium">
                          {application.role}
                        </p>
                        <p className="mt-1 text-xs text-[#806C69]">
                          {application.company} · {application.status}
                        </p>
                      </div>
                    ))}

                    {applications.length === 0 && (
                      <p className="text-sm text-[#806C69]">
                        No applications recorded yet.
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => setActiveTab("Applied Jobs")}
                    className="mt-5 flex items-center gap-2 text-sm font-medium text-[#A37F81]"
                  >
                    View applications
                    <ChevronRight size={17} />
                  </button>
                </div>
              </section>
            </>
          )}

          {/* ================================================= */}
          {/* VIEWED JOBS */}
          {/* ================================================= */}

          {activeTab === "Viewed Jobs" && (
            <section className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <PageHeading
                  title="Viewed Jobs"
                  description="Keep track of opportunities you've explored and saved."
                />

                <button
                  onClick={() => setShowJobForm(!showJobForm)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#5D4744] px-4 py-3 text-sm text-white hover:bg-[#765B56]"
                >
                  <Plus size={17} />
                  Add opportunity
                </button>
              </div>

              {/* ADD JOB FORM */}
              {showJobForm && (
                <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                  <h2 className="font-heading text-xl font-medium">
                    Add an opportunity
                  </h2>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      placeholder="Company name *"
                      value={jobForm.company}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, company: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <input
                      placeholder="Job role *"
                      value={jobForm.role}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, role: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <input
                      placeholder="Location"
                      value={jobForm.location}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, location: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <input
                      placeholder="Portal (LinkedIn, Unstop...)"
                      value={jobForm.portal}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, portal: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <div>
                      <label className="mb-1 block text-xs text-[#806C69]">
                        Application deadline
                      </label>
                      <input
                        type="date"
                        value={jobForm.deadline}
                        onChange={(e) =>
                          setJobForm({ ...jobForm, deadline: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                      />
                    </div>

                    <input
                      placeholder="Job URL"
                      value={jobForm.url}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, url: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={saveJob}
                      className="rounded-lg bg-[#5D4744] px-4 py-2.5 text-sm text-white"
                    >
                      Save opportunity
                    </button>
                    <button
                      onClick={() => setShowJobForm(false)}
                      className="rounded-lg border border-[#E7DDDA] px-4 py-2.5 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* JOB COUNTS */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Total", value: jobs.length },
                  {
                    label: "Viewed",
                    value: jobs.filter((j) => j.status === "Viewed").length,
                  },
                  {
                    label: "Saved",
                    value: jobs.filter((j) => j.status === "Saved").length,
                  },
                  {
                    label: "Apply Clicked",
                    value: jobs.filter((j) => j.status === "Apply Clicked").length,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#E7DDDA] bg-white p-4 shadow-sm"
                  >
                    <p className="text-xs text-[#806C69]">{item.label}</p>
                    <p className="mt-2 font-heading text-2xl">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* JOB SEARCH */}
              <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row">
                  <div className="relative flex-1">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A37F81]"
                    />
                    <input
                      value={jobSearch}
                      onChange={(e) => setJobSearch(e.target.value)}
                      placeholder="Search company, role or portal..."
                      className="w-full rounded-xl border border-[#E7DDDA] bg-[#F7F5F2] py-3 pl-10 pr-3 text-sm outline-none"
                    />
                  </div>

                  <select
                    value={jobFilter}
                    onChange={(e) => setJobFilter(e.target.value)}
                    className="rounded-xl border border-[#E7DDDA] bg-[#F7F5F2] px-4 py-3 text-sm"
                  >
                    <option value="All">All statuses</option>
                    <option value="Viewed">Viewed</option>
                    <option value="Saved">Saved</option>
                    <option value="Apply Clicked">Apply Clicked</option>
                  </select>
                </div>

                {/* JOB CARDS */}
                <div className="mt-5 space-y-4">
                  {filteredJobs.length > 0 ? (
                    filteredJobs.map((job) => (
                      <div
                        key={job.id}
                        className="rounded-xl border border-[#E7DDDA] p-5 transition hover:border-[#C0ACA9]"
                      >
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-heading text-xl font-medium">
                                {job.role}
                              </h3>
                              <StatusBadge status={job.status} />
                            </div>

                            <p className="text-sm font-medium">{job.company}</p>

                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#806C69]">
                              <span>{job.location}</span>
                              <span>{job.portal}</span>
                              <span>
                                Deadline: {formatDate(job.deadline)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => toggleSaved(job)}
                              className="rounded-lg border border-[#E7DDDA] px-3 py-2 text-xs hover:bg-[#F7F5F2]"
                            >
                              <Bookmark size={14} className="mr-1 inline" />
                              {job.status === "Saved" ? "Unsave" : "Save"}
                            </button>

                            {job.url !== "#" && (
                              <a
                                href={job.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg border border-[#E7DDDA] px-3 py-2 text-xs hover:bg-[#F7F5F2]"
                              >
                                Open link <ExternalLink size={13} className="ml-1 inline" />
                              </a>
                            )}

                            <button
                              onClick={() => markApplyClicked(job)}
                              disabled={job.status === "Apply Clicked"}
                              className="rounded-lg bg-[#5D4744] px-3 py-2 text-xs text-white disabled:opacity-50"
                            >
                              Apply clicked
                            </button>

                            <button
                              onClick={() => moveJobToApplications(job)}
                              className="rounded-lg border border-[#E7DDDA] px-3 py-2 text-xs hover:bg-[#F7F5F2]"
                            >
                              Mark submitted
                            </button>
                          </div>
                        </div>

                        {job.status === "Apply Clicked" && (
                          <p className="mt-3 text-xs text-[#A37F81]">
                            Apply was clicked. Submission is not yet verified.
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="py-10 text-center text-sm text-[#806C69]">
                      No matching opportunities found.
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ================================================= */}
          {/* APPLIED JOBS */}
          {/* ================================================= */}

          {activeTab === "Applied Jobs" && (
            <section className="space-y-6">
              <PageHeading
                title="Applied Jobs"
                description="Track your submitted applications and what happens next."
              />

              {/* APPLICATION COUNTS */}
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                  {
                    label: "Total Applications",
                    value: applications.length,
                  },
                  {
                    label: "Under Review",
                    value: applications.filter((a) => a.status === "Under Review").length,
                  },
                  {
                    label: "Shortlisted",
                    value: applications.filter((a) => a.status === "Shortlisted").length,
                  },
                  {
                    label: "Offers",
                    value: applications.filter((a) => a.status === "Offer").length,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#E7DDDA] bg-white p-4 shadow-sm"
                  >
                    <p className="text-xs text-[#806C69]">{item.label}</p>
                    <p className="mt-2 font-heading text-2xl">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* SEARCH AND FILTER */}
              <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row">
                  <div className="relative flex-1">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A37F81]"
                    />
                    <input
                      value={applicationSearch}
                      onChange={(e) => setApplicationSearch(e.target.value)}
                      placeholder="Search company, role or portal..."
                      className="w-full rounded-xl border border-[#E7DDDA] bg-[#F7F5F2] py-3 pl-10 pr-3 text-sm outline-none"
                    />
                  </div>

                  <select
                    value={applicationFilter}
                    onChange={(e) => setApplicationFilter(e.target.value)}
                    className="rounded-xl border border-[#E7DDDA] bg-[#F7F5F2] px-4 py-3 text-sm"
                  >
                    <option value="All">All statuses</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Interview">Interview</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Offer">Offer</option>
                  </select>
                </div>

                {/* APPLICATION CARDS */}
                <div className="mt-5 space-y-4">
                  {filteredApplications.length > 0 ? (
                    filteredApplications.map((application) => (
                      <div
                        key={application.id}
                        className="rounded-xl border border-[#E7DDDA] p-5"
                      >
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-heading text-xl font-medium">
                                {application.role}
                              </h3>
                              <StatusBadge status={application.status} />
                            </div>

                            <p className="text-sm font-medium">
                              {application.company}
                            </p>

                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#806C69]">
                              <span>{application.location}</span>
                              <span>{application.portal}</span>
                              <span>
                                Applied: {formatDate(application.appliedDate)}
                              </span>
                            </div>

                            {application.url && (
                              <a
                                href={application.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-[#A37F81]"
                              >
                                Open application link <ExternalLink size={12} />
                              </a>
                            )}
                          </div>

                          <div className="w-full lg:w-48">
                            <label className="mb-2 block text-xs text-[#806C69]">
                              Application status
                            </label>
                            <select
                              value={application.status}
                              onChange={(e) =>
                                updateApplication(application.id, {
                                  status: e.target.value as ApplicationStatus,
                                })
                              }
                              className="w-full rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] px-3 py-2 text-sm"
                            >
                              <option value="Submitted">Submitted</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Interview">Interview</option>
                              <option value="Rejected">Rejected</option>
                              <option value="Offer">Offer</option>
                            </select>
                          </div>
                        </div>

                        {/* EMAIL AND FOLLOW-UP */}
                        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E7DDDA] pt-4 sm:grid-cols-2">
                          <div className="flex items-start gap-2">
                            <Mail size={17} className="mt-0.5 text-[#A37F81]" />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs text-[#806C69]">
                                Email activity
                              </p>
                              <input
                                value={application.email}
                                onChange={(e) =>
                                  updateApplication(application.id, {
                                    email: e.target.value,
                                  })
                                }
                                className="mt-1 w-full border-b border-[#E7DDDA] bg-transparent py-1 text-sm outline-none"
                              />
                              <label className="mt-2 block text-xs text-[#806C69]">
                                Confirmation status
                              </label>
                              <select
                                value={application.confirmation}
                                onChange={(e) =>
                                  updateApplication(application.id, {
                                    confirmation: e.target.value,
                                  })
                                }
                                className="mt-1 rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] px-2 py-1.5 text-xs"
                              >
                                <option>Not verified</option>
                                <option>Pending</option>
                                <option>Received</option>
                              </select>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <CalendarDays
                              size={17}
                              className="mt-0.5 text-[#A37F81]"
                            />
                            <div className="flex-1">
                              <p className="text-xs text-[#806C69]">
                                Follow-up date
                              </p>
                              <input
                                type="date"
                                value={application.followUp}
                                onChange={(e) =>
                                  updateApplication(application.id, {
                                    followUp: e.target.value,
                                  })
                                }
                                className="mt-1 w-full rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] px-2 py-2 text-xs"
                              />
                              {application.followUp && (
                                <p className="mt-1 text-xs text-[#806C69]">
                                  {formatDate(application.followUp)}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-10 text-center text-sm text-[#806C69]">
                      No matching applications found.
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ================================================= */}
          {/* MY NOTES */}
          {/* ================================================= */}

          {activeTab === "My Notes" && (
            <section className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <PageHeading
                  title="My Notes"
                  description="Keep interview preparation, reminders and useful information in one place."
                />

                <button
                  onClick={openNewNote}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#5D4744] px-4 py-3 text-sm text-white"
                >
                  <Plus size={17} />
                  New note
                </button>
              </div>

              {/* NOTE FORM */}
              {showNoteForm && (
                <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                  <h2 className="font-heading text-xl font-medium">
                    {editingNoteId !== null ? "Edit note" : "Create a note"}
                  </h2>

                  <div className="mt-4 space-y-3">
                    <input
                      value={noteForm.title}
                      onChange={(e) =>
                        setNoteForm({ ...noteForm, title: e.target.value })
                      }
                      placeholder="Note title"
                      className="w-full rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <select
                      value={noteForm.category}
                      onChange={(e) =>
                        setNoteForm({ ...noteForm, category: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] px-3 py-2.5 text-sm"
                    >
                      <option>General</option>
                      <option>Preparation</option>
                      <option>Follow-up</option>
                      <option>Interview</option>
                      <option>Company Research</option>
                      <option>Ideas</option>
                    </select>

                    <textarea
                      value={noteForm.content}
                      onChange={(e) =>
                        setNoteForm({ ...noteForm, content: e.target.value })
                      }
                      placeholder="Write your note here..."
                      rows={5}
                      className="w-full resize-y rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm outline-none focus:border-[#A37F81]"
                    />
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={saveNote}
                      className="flex items-center gap-2 rounded-lg bg-[#5D4744] px-4 py-2.5 text-sm text-white"
                    >
                      <Save size={15} />
                      Save note
                    </button>

                    <button
                      onClick={() => setShowNoteForm(false)}
                      className="rounded-lg border border-[#E7DDDA] px-4 py-2.5 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* NOTE SEARCH */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A37F81]"
                  />
                  <input
                    value={noteSearch}
                    onChange={(e) => setNoteSearch(e.target.value)}
                    placeholder="Search your notes..."
                    className="w-full rounded-xl border border-[#E7DDDA] bg-white py-3 pl-10 pr-3 text-sm"
                  />
                </div>

                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value)}
                  className="rounded-xl border border-[#E7DDDA] bg-white px-4 py-3 text-sm"
                >
                  <option value="All">All categories</option>
                  <option value="General">General</option>
                  <option value="Preparation">Preparation</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="Interview">Interview</option>
                  <option value="Company Research">Company Research</option>
                  <option value="Ideas">Ideas</option>
                </select>
              </div>

              {/* NOTES GRID */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="rounded-full bg-[#F0E5E3] px-3 py-1 text-xs text-[#765B56]">
                          {note.category}
                        </span>
                        <h3 className="mt-4 font-heading text-xl font-medium">
                          {note.title}
                        </h3>
                      </div>
                      <FileText
                        size={20}
                        className="shrink-0 text-[#A37F81]"
                      />
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#806C69]">
                      {note.content}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E7DDDA] pt-3">
                      <span className="text-xs text-[#806C69]">
                        Updated {formatDate(note.updatedAt)}
                      </span>

                      <div className="flex gap-2">
                        <button
                          onClick={() => editNote(note)}
                          className="rounded-lg p-2 hover:bg-[#F7F5F2]"
                          aria-label="Edit note"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteNote(note.id)}
                          className="rounded-lg p-2 text-[#A37F81] hover:bg-[#F7F5F2]"
                          aria-label="Delete note"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredNotes.length === 0 && (
                  <div className="col-span-full rounded-xl border border-dashed border-[#D9C9C6] bg-white p-10 text-center">
                    <NotebookPen
                      size={28}
                      className="mx-auto text-[#A37F81]"
                    />
                    <p className="mt-3 text-sm text-[#806C69]">
                      No notes found. Create your first note.
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ================================================= */}
          {/* SETTINGS */}
          {/* ================================================= */}

          {activeTab === "Settings" && (
            <section className="space-y-6">
              <PageHeading
                title="Settings"
                description="Manage your workspace preferences."
              />

              <div className="rounded-2xl border border-[#E7DDDA] bg-white p-6 shadow-sm">
                <h2 className="font-heading text-xl font-medium">
                  Your workspace
                </h2>

                <div className="mt-5 flex items-center gap-3">
                  <div className="rounded-full bg-[#F0E5E3] p-3">
                    <CircleUserRound size={23} className="text-[#A37F81]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">My Jen user</p>
                    <p className="text-xs text-[#806C69]">
                      Personal career workspace
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E7DDDA] bg-white p-6 shadow-sm">
                <h2 className="font-heading text-xl font-medium">
                  Data storage
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#806C69]">
                  Your current prototype stores records in this browser using
                  localStorage. It is not connected to a cloud database yet.
                </p>

                <div className="mt-4 rounded-xl bg-[#F7F5F2] p-4">
                  <p className="text-sm font-medium">
                    Browser storage
                  </p>
                  <p className="mt-1 text-xs text-[#806C69]">
                    Local storage is active. Supabase integration is a future step.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E7DDDA] bg-white p-6 shadow-sm">
                <h2 className="font-heading text-xl font-medium">
                  Data overview
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { label: "Viewed jobs", value: jobs.length },
                    { label: "Applications", value: applications.length },
                    { label: "Notes", value: notes.length },
                    { label: "Activities", value: events.length },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-xs text-[#806C69]">{item.label}</p>
                      <p className="mt-1 font-heading text-2xl">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* FOOTER */}
          <footer className="flex flex-col justify-between gap-2 border-t border-[#E7DDDA] pt-5 text-xs text-[#806C69] sm:flex-row">
            <p>My Jen · Your personal application tracker</p>
            <p>Stay organized. Keep growing.</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
