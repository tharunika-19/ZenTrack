
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Eye, BriefcaseBusiness, Search, Plus, ExternalLink,
  Menu, X, CheckCircle2, MessageCircle, Bell, Send, Sparkles, RefreshCw,
  Trash2,LogOut,ChevronDown, UserRound
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Reminders from "@/components/Reminders";

type JobStatus = "viewed" | "applied";

type DatabaseJob = {
  id: string;
  company: string;
  role: string;
  location: string | null;
  portal: string | null;
  deadline: string | null;
  job_url: string | null;
  status: JobStatus;
  discovered_at: string;
};

type Job = {
  id: string;
  company: string;
  role: string;
  location: string;
  portal: string;
  deadline: string;
  url: string;
  status: JobStatus;
  viewedDate: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const emptyForm = {
  company: "",
  role: "",
  location: "",
  portal: "",
  deadline: "",
  url: ""
};

function mapJob(job: DatabaseJob): Job {
  return {
    id: job.id,
    company: job.company,
    role: job.role,
    location: job.location || "Not specified",
    portal: job.portal || "Other",
    deadline: job.deadline || "",
    url: job.job_url || "",
    status: job.status === "applied" ? "applied" : "viewed",
    viewedDate: job.discovered_at || ""
  };
}

function formatDate(value: string) {
  if (!value) return "Not set";

  const date = new Date(value.slice(0, 10) + "T00:00:00");

  if (Number.isNaN(date.getTime())) return "Not set";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function daysUntil(value: string) {
  const target = new Date(value.slice(0, 10) + "T23:59:59");

  return Math.ceil(
    (target.getTime() - new Date().setHours(0, 0, 0, 0)) /
      86400000
  );
}

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loggingOut, setLoggingOut] = useState(false);

  const [profileName, setProfileName] = useState("Loading...");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your My Jen assistant. Ask me about your viewed jobs, applications, companies or deadlines."
    }
  ]);

  async function loadJobs() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/jobs", {
        cache: "no-store"
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || "Could not load jobs.");
      }

      setJobs((result?.jobs || []).map(mapJob));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load jobs."
      );
    } finally {
      setLoading(false);
    }
  }
  async function loadProfile() {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    console.error("Could not load user profile:", error);
    return;
  }

  const user = data.user;

  const displayName =
    user.user_metadata?.display_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "User";

  setProfileName(displayName);
  setProfileEmail(user.email || "");
}
  async function handleLogout() {
  if (loggingOut) return;

  setLoggingOut(true);

  try {
    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    window.location.replace("/login");
  } catch (err) {
    alert(
      err instanceof Error
        ? err.message
        : "Could not log out. Please try again."
    );

    setLoggingOut(false);
  }
}

  useEffect(() => {
  void loadJobs();
  void loadProfile();
}, []);

  const viewedJobs = useMemo(
    () => jobs.filter(j => j.status === "viewed"),
    [jobs]
  );

  const appliedJobs = useMemo(
    () => jobs.filter(j => j.status === "applied"),
    [jobs]
  );

  const upcomingJobs = useMemo(
    () =>
      jobs
        .filter(
          j =>
            j.deadline &&
            daysUntil(j.deadline) >= 0 &&
            daysUntil(j.deadline) <= 7
        )
        .sort((a, b) => a.deadline.localeCompare(b.deadline)),
    [jobs]
  );

  const displayedJobs = useMemo(() => {
    let list = jobs;

    if (activeTab === "Viewed Jobs") list = viewedJobs;
    if (activeTab === "Applied Jobs") list = appliedJobs;

    const q = search.trim().toLowerCase();

    return q
      ? list.filter(j =>
          `${j.company} ${j.role} ${j.location} ${j.portal}`
            .toLowerCase()
            .includes(q)
        )
      : list;
  }, [activeTab, jobs, search, viewedJobs, appliedJobs]);

  // Browser notifications while My Jen is open.
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    const notifiedKey = "myjen-notified-deadlines";

    let notified: string[] = [];

    try {
      notified = JSON.parse(
        localStorage.getItem(notifiedKey) || "[]"
      );
    } catch {
      notified = [];
    }

    const due = upcomingJobs.filter(
      j => j.status === "viewed" && !notified.includes(j.id)
    );

    due.forEach(j => {
      const days = daysUntil(j.deadline);

      new Notification("My Jen deadline reminder", {
        body: `${j.role} at ${j.company} — ${
          days === 0 ? "deadline today" : `deadline in ${days} day(s)`
        }.`
      });

      notified.push(j.id);
    });

    if (due.length) {
      localStorage.setItem(notifiedKey, JSON.stringify(notified));
    }
  }, [upcomingJobs]);

  async function enableNotifications() {
    if (!("Notification" in window)) {
      alert("This browser does not support notifications.");
      return;
    }

    const permission = await Notification.requestPermission();

    alert(
      permission === "granted"
        ? "Deadline notifications enabled while My Jen is open."
        : "Notifications were not enabled. You can change this in browser settings."
    );
  }

  async function addJob() {
    if (!form.company.trim() || !form.role.trim()) {
      alert("Enter the company and job role.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          company: form.company.trim(),
          role: form.role.trim(),
          location: form.location,
          portal: form.portal,
          deadline: form.deadline || null,
          url: form.url,
          status: "viewed"
        })
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || "Could not save job.");
      }

      if (result?.job) {
        setJobs(current => [mapJob(result.job), ...current]);
      } else {
        await loadJobs();
      }

      setForm(emptyForm);
      setShowForm(false);
      setActiveTab("Viewed Jobs");
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Could not save job."
      );
    } finally {
      setSaving(false);
    }
  }

  async function markApplied(job: Job) {
    const confirmed = window.confirm(
      `Have you submitted your application to ${job.company} for ${job.role}?`
    );

    if (!confirmed) return;

    setUpdatingId(job.id);

    try {
      const response = await fetch("/api/jobs", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id: job.id,
          status: "applied"
        })
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || "Could not update job.");
      }

      setJobs(current =>
        current.map(item =>
          item.id === job.id
            ? { ...item, status: "applied" }
            : item
        )
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Could not update job."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // Permanently delete an individual applied job.
  async function deleteAppliedJob(job: Job) {
    const confirmed = window.confirm(
      `Permanently delete ${job.role} at ${job.company}? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(job.id);

    try {
      const response = await fetch(
        `/api/jobs?id=${encodeURIComponent(job.id)}`,
        { method: "DELETE" }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || "Could not delete job.");
      }

      if (!result?.success) {
        throw new Error("Unexpected server response.");
      }

      setJobs(current =>
        current.filter(item => item.id !== job.id)
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Could not delete job."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function sendChat() {
    const message = chatInput.trim();

    if (!message || chatLoading) return;

    setChatMessages(current => [
      ...current,
      { role: "user", content: message }
    ]);

    setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || "Chat request failed.");
      }

      setChatMessages(current => [
        ...current,
        { role: "assistant", content: result.reply }
      ]);
    } catch (err) {
      setChatMessages(current => [
        ...current,
        {
          role: "assistant",
          content: `I couldn't answer just now: ${
            err instanceof Error ? err.message : "Please try again."
          }`
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  const greeting =
    new Date().getHours() < 12
      ? "Good morning!"
      : new Date().getHours() < 17
        ? "Good afternoon!"
        : "Good evening!";

  const navigation = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Viewed Jobs", icon: Eye },
    { label: "Applied Jobs", icon: BriefcaseBusiness },
    { label: "Reminders", icon: Bell }
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#5D4744]">

      <button
        onClick={() => setMobileMenu(!mobileMenu)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-white p-2 shadow md:hidden"
      >
        {mobileMenu ? <X size={21} /> : <Menu size={21} />}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col bg-[#A37F81] p-6 text-white transition-transform ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="mb-12">
          <h1 className="font-heading text-3xl">My Jen</h1>
          <p className="mt-1 text-sm text-white/75">
            Your career companion
          </p>
        </div>

        <p className="mb-4 text-xs uppercase tracking-widest text-white/65">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                onClick={() => {
                  setActiveTab(item.label);
                  setMobileMenu(false);
                  setSearch("");
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm ${
                  activeTab === item.label
                    ? "bg-[#F7F5F2] text-[#5D4744]"
                    : "text-white/90 hover:bg-white/15"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
  <div className="rounded-xl border border-white/25 bg-white/10 p-4">
    <p className="text-sm font-medium">Keep moving forward!</p>
    <p className="mt-1 text-xs text-white/75">
      Every opportunity starts with one step.
    </p>
  </div>

  <button
    onClick={handleLogout}
    disabled={loggingOut}
    className="mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/90 transition hover:bg-white/15 disabled:opacity-60"
  >
    <LogOut size={19} />
    {loggingOut ? "Logging out..." : "Logout"}
  </button>
</div>
      </aside>

      <main className="min-h-screen md:ml-64">
        <header className="flex items-center justify-between border-b border-[#E7DDDA] px-5 py-5 pl-16 md:px-10">
          <div>
            <p className="text-xs text-[#806C69]">
              Your personal career workspace
            </p>
            <h2 className="mt-1 font-heading text-2xl">
              {greeting}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setChatOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-[#5D4744] px-3 py-2 text-sm text-white"
            >
              <MessageCircle size={17} />
              Ask My Jen
            </button>

            <div className="relative">
  <button
    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
    className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-[#F0E5E3]"
  >
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A37F81] text-white font-semibold">
      {profileName.charAt(0).toUpperCase()}
    </div>

    <div className="hidden text-left sm:block">
      <p className="text-sm font-medium text-[#5D4744]">
        {profileName}
      </p>
      <p className="text-xs text-[#806C69]">
        My account
      </p>
    </div>

    <ChevronDown size={16} className="text-[#806C69]" />
  </button>

  {profileMenuOpen && (
    <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-xl border border-[#E7DDDA] bg-white shadow-lg">
      <div className="border-b border-[#E7DDDA] p-4">
        <p className="font-medium text-sm">{profileName}</p>
        <p className="mt-1 break-all text-xs text-[#806C69]">
          {profileEmail}
        </p>
      </div>

      <button
        onClick={() => {
          setProfileMenuOpen(false);
          setActiveTab("Profile");
        }}
        className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-[#F7F5F2]"
      >
        <UserRound size={17} />
        My Profile
      </button>

      <button
        onClick={() => {
          setProfileMenuOpen(false);
          void handleLogout();
        }}
        disabled={loggingOut}
        className="flex w-full items-center gap-3 border-t border-[#E7DDDA] px-4 py-3 text-sm text-red-600 hover:bg-red-50"
      >
        <LogOut size={17} />
        {loggingOut ? "Logging out..." : "Logout"}
      </button>
    </div>
  )}
</div>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-8">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {activeTab === "Dashboard" && (
            <>
              <div>
                <h1 className="font-heading text-3xl">
                  Your overview
                </h1>
                <p className="mt-2 text-sm text-[#806C69]">
                  Your job-search activity at a glance.
                </p>
              </div>

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <StatCard
                  label="Jobs Viewed"
                  value={viewedJobs.length}
                  icon={<Eye size={20} />}
                />

                <StatCard
                  label="Jobs Applied"
                  value={appliedJobs.length}
                  icon={<BriefcaseBusiness size={20} />}
                />
              </section>

              <section className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-2xl">
                      Deadline reminders
                    </h2>
                    <p className="mt-1 text-sm text-[#806C69]">
                      Viewed jobs with deadlines in the next 7 days.
                    </p>
                  </div>

                  <button
                    onClick={enableNotifications}
                    className="rounded-lg border border-[#E7DDDA] px-3 py-2 text-xs"
                  >
                    <Bell size={14} className="mr-1 inline" />
                    Enable notifications
                  </button>
                </div>

                <ReminderList jobs={upcomingJobs} />
              </section>

              <section className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-heading text-2xl">
                      Recent opportunities
                    </h2>
                    <p className="mt-1 text-sm text-[#806C69]">
                      Your latest stored jobs.
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveTab("Viewed Jobs")}
                    className="text-sm text-[#A37F81]"
                  >
                    View all →
                  </button>
                </div>

                <JobList
                  jobs={jobs.slice(0, 5)}
                  loading={loading}
                  updatingId={updatingId}
                  onMarkApplied={markApplied}
                  onDeleteApplied={deleteAppliedJob}
                  deletingId={deletingId}
                />
              </section>
            </>
          )}

          {activeTab === "Reminders" && <Reminders />}

          {(activeTab === "Viewed Jobs" ||
            activeTab === "Applied Jobs") && (
            <section className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="font-heading text-3xl">
                    {activeTab}
                  </h1>
                  <p className="mt-2 text-sm text-[#806C69]">
                    {activeTab === "Viewed Jobs"
                      ? "Opportunities you have explored."
                      : "Opportunities you have submitted applications for."}
                  </p>
                </div>

                {activeTab === "Viewed Jobs" && (
                  <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#5D4744] px-4 py-3 text-sm text-white"
                  >
                    <Plus size={17} />
                    Add job manually
                  </button>
                )}
              </div>

              {showForm && activeTab === "Viewed Jobs" && (
                <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                  <h2 className="font-heading text-xl">
                    Add an opportunity
                  </h2>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      placeholder="Company name *"
                      value={form.company}
                      onChange={e =>
                        setForm({ ...form, company: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <input
                      placeholder="Job role *"
                      value={form.role}
                      onChange={e =>
                        setForm({ ...form, role: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <input
                      placeholder="Location"
                      value={form.location}
                      onChange={e =>
                        setForm({ ...form, location: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <input
                      placeholder="Portal"
                      value={form.portal}
                      onChange={e =>
                        setForm({ ...form, portal: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <input
                      type="date"
                      value={form.deadline}
                      onChange={e =>
                        setForm({ ...form, deadline: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />

                    <input
                      placeholder="Job URL"
                      value={form.url}
                      onChange={e =>
                        setForm({ ...form, url: e.target.value })
                      }
                      className="rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3 text-sm"
                    />
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={addJob}
                      disabled={saving}
                      className="rounded-lg bg-[#5D4744] px-4 py-2.5 text-sm text-white disabled:opacity-60"
                    >
                      {saving ? "Saving..." : "Save job"}
                    </button>

                    <button
                      onClick={() => {
                        setShowForm(false);
                        setForm(emptyForm);
                      }}
                      className="rounded-lg border border-[#E7DDDA] px-4 py-2.5 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A37F81]"
                  />

                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search company, role or portal..."
                    className="w-full rounded-xl border border-[#E7DDDA] bg-[#F7F5F2] py-3 pl-10 pr-3 text-sm outline-none"
                  />
                </div>

                <JobList
                  jobs={displayedJobs}
                  loading={loading}
                  updatingId={updatingId}
                  onMarkApplied={markApplied}
                  onDeleteApplied={deleteAppliedJob}
                  deletingId={deletingId}
                />
              </div>
            </section>
          )}

          <footer className="border-t border-[#E7DDDA] pt-5 text-xs text-[#806C69]">
            My Jen · Your personal application tracker
          </footer>
        </div>
      </main>

      {chatOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-end bg-black/20 p-3 sm:items-end sm:p-6"
          onClick={() => setChatOpen(false)}
        >
          <section
            className="flex h-[min(650px,90vh)] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#E7DDDA] bg-[#FFFEFD] shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <header className="flex items-center justify-between bg-[#A37F81] px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-white/15 p-2">
                  <Sparkles size={18} />
                </div>

                <div>
                  <h2 className="font-semibold">My Jen AI</h2>
                  <p className="text-xs text-white/75">
                    Your job-search assistant
                  </p>
                </div>
              </div>

              <button
                onClick={() => setChatOpen(false)}
                aria-label="Close chat"
              >
                <X size={20} />
              </button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {chatMessages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${
                    m.role === "user"
                      ? "ml-auto bg-[#5D4744] text-white"
                      : "bg-[#F0E5E3] text-[#5D4744]"
                  }`}
                >
                  {m.content}
                </div>
              ))}

              {chatLoading && (
                <p className="text-xs text-[#806C69]">
                  <RefreshCw
                    size={13}
                    className="mr-1 inline animate-spin"
                  />
                  Thinking...
                </p>
              )}
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                void sendChat();
              }}
              className="flex gap-2 border-t border-[#E7DDDA] p-3"
            >
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask about your jobs..."
                className="min-w-0 flex-1 rounded-xl border border-[#E7DDDA] bg-[#F7F5F2] px-3 py-3 text-sm outline-none"
              />

              <button
                disabled={chatLoading || !chatInput.trim()}
                className="rounded-xl bg-[#5D4744] px-4 text-white disabled:opacity-50"
              >
                <Send size={17} />
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between text-[#A37F81]">
        <p className="text-sm text-[#806C69]">{label}</p>
        {icon}
      </div>
      <p className="mt-2 font-heading text-3xl">{value}</p>
    </div>
  );
}

function ReminderList({ jobs }: { jobs: Job[] }) {
  if (!jobs.length) {
    return (
      <p className="py-8 text-center text-sm text-[#806C69]">
        No upcoming deadlines in the next 7 days. Add a deadline to a job to see a reminder here.
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      {jobs.map(job => {
        const days = daysUntil(job.deadline);

        return (
          <div
            key={job.id}
            className="flex flex-col justify-between gap-2 rounded-xl border border-[#E7DDDA] p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-medium">{job.role}</p>
              <p className="text-sm text-[#806C69]">{job.company}</p>
              <p className="mt-1 text-xs text-[#806C69]">
                Deadline: {formatDate(job.deadline)}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1 text-xs ${
                days === 0
                  ? "bg-red-100 text-red-700"
                  : "bg-[#F0E5E3] text-[#765B56]"
              }`}
            >
              {days === 0 ? "Due today" : `${days} day(s) left`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function JobList({
  jobs,
  loading,
  updatingId,
  onMarkApplied,
  onDeleteApplied,
  deletingId
}: {
  jobs: Job[];
  loading: boolean;
  updatingId: string | null;
  onMarkApplied: (job: Job) => void;
  onDeleteApplied: (job: Job) => void;
  deletingId: string | null;
}) {
  if (loading) {
    return (
      <p className="py-10 text-center text-sm text-[#806C69]">
        Loading jobs...
      </p>
    );
  }

  if (!jobs.length) {
    return (
      <div className="py-10 text-center">
        <BriefcaseBusiness
          className="mx-auto text-[#A37F81]"
          size={28}
        />
        <p className="mt-3 text-sm text-[#806C69]">
          No jobs found yet.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      {jobs.map(job => (
        <article
          key={job.id}
          className="rounded-xl border border-[#E7DDDA] p-5 transition hover:border-[#C0ACA9]"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-heading text-xl">{job.role}</h3>

                <span
                  className={`rounded-full px-3 py-1 text-xs ${
                    job.status === "applied"
                      ? "bg-[#E5EEE5] text-[#536D53]"
                      : "bg-[#F0E5E3] text-[#765B56]"
                  }`}
                >
                  {job.status === "applied" ? "Applied" : "Viewed"}
                </span>
              </div>

              <p className="text-sm font-medium">{job.company}</p>

              <div className="flex flex-wrap gap-4 text-xs text-[#806C69]">
                <span>{job.location}</span>
                <span>{job.portal}</span>
                <span>Added: {formatDate(job.viewedDate)}</span>

                {job.deadline && (
                  <span>Deadline: {formatDate(job.deadline)}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {job.url && (
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#E7DDDA] px-3 py-2 text-xs"
                >
                  Open link{" "}
                  <ExternalLink size={13} className="ml-1 inline" />
                </a>
              )}

              {job.status === "viewed" && (
                <button
                  onClick={() => onMarkApplied(job)}
                  disabled={updatingId === job.id}
                  className="rounded-lg bg-[#5D4744] px-3 py-2 text-xs text-white disabled:opacity-60"
                >
                  <CheckCircle2 size={14} className="mr-1 inline" />
                  {updatingId === job.id
                    ? "Updating..."
                    : "Mark as Applied"}
                </button>
              )}

              {job.status === "applied" && (
                <button
                  onClick={() => onDeleteApplied(job)}
                  disabled={deletingId === job.id}
                  className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  <Trash2 size={14} className="mr-1 inline" />
                  {deletingId === job.id ? "Deleting..." : "Delete"}
                </button>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
