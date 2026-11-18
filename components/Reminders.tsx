
"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, CalendarClock, Check, Clock3, Plus, Trash2 } from "lucide-react";

type Job = {
  id: string;
  company: string;
  role: string;
  deadline?: string | null;
};

type Reminder = {
  id: string;
  job_id: string;
  title: string;
  kind: "deadline" | "followup";
  remind_at: string;
  status: "pending" | "completed";
  notified_at: string | null;
  jobs?: {
    company: string;
    role: string;
  } | null;
};

function localDateTime(value: string) {
  const date = new Date(value);
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export default function Reminders() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [jobId, setJobId] = useState("");
  const [kind, setKind] = useState<"deadline" | "followup">("deadline");
  const [title, setTitle] = useState("");
  const [remindAt, setRemindAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [permission, setPermission] = useState("default");

  const loadData = useCallback(async () => {
    try {
      const [jobsResponse, remindersResponse] = await Promise.all([
        fetch("/api/jobs", { cache: "no-store" }),
        fetch("/api/reminders", { cache: "no-store" })
      ]);

      const jobsData = await jobsResponse.json();
      const remindersData = await remindersResponse.json();

      if (!jobsResponse.ok) {
        throw new Error(jobsData.error || "Could not load jobs.");
      }

      if (!remindersResponse.ok) {
        throw new Error(remindersData.error || "Could not load reminders.");
      }

      setJobs(jobsData.jobs || []);
      setReminders(remindersData.reminders || []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load reminders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();

    if ("Notification" in window) {
      setPermission(Notification.permission);
    }
  }, [loadData]);

  // Check every 30 seconds while this dashboard is open.
  useEffect(() => {
    const checkDueReminders = async () => {
      if (!("Notification" in window) || Notification.permission !== "granted") {
        return;
      }

      const now = Date.now();

      const due = reminders.filter(
        reminder =>
          reminder.status === "pending" &&
          !reminder.notified_at &&
          new Date(reminder.remind_at).getTime() <= now
      );

      for (const reminder of due) {
        const company = reminder.jobs?.company || "your job";
        const role = reminder.jobs?.role || "";

        try {
          new Notification("My Jen reminder", {
            body: `${reminder.title} — ${role} at ${company}`
          });

          const response = await fetch("/api/reminders", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: reminder.id,
              action: "notified"
            })
          });

          if (response.ok) {
            setReminders(current =>
              current.map(item =>
                item.id === reminder.id
                  ? { ...item, notified_at: new Date().toISOString() }
                  : item
              )
            );
          }
        } catch (error) {
          console.error("Reminder notification failed:", error);
        }
      }
    };

    void checkDueReminders();

    const timer = window.setInterval(() => {
      void checkDueReminders();
    }, 30000);

    return () => window.clearInterval(timer);
  }, [reminders]);

  async function enableNotifications() {
    if (!("Notification" in window)) {
      setMessage("This browser does not support notifications.");
      return;
    }

    const result = await Notification.requestPermission();
    setPermission(result);

    setMessage(
      result === "granted"
        ? "Notifications enabled! My Jen will alert you while the dashboard is open."
        : "Notification permission was not granted. Check your browser settings."
    );
  }

  async function createReminder() {
    if (!jobId || !title.trim() || !remindAt) {
      setMessage("Choose a job, enter a reminder title and select a date/time.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_id: jobId,
          kind,
          title: title.trim(),
          remind_at: new Date(remindAt).toISOString()
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not save reminder.");
      }

      setTitle("");
      setRemindAt("");
      setMessage("Reminder saved successfully!");
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save reminder.");
    } finally {
      setSaving(false);
    }
  }

  async function completeReminder(id: string) {
    const response = await fetch("/api/reminders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "complete" })
    });

    const result = await response.json();

    if (!response.ok) {
      setMessage(result.error || "Could not complete reminder.");
      return;
    }

    setReminders(current =>
      current.map(item =>
        item.id === id ? { ...item, status: "completed" } : item
      )
    );
  }

  async function deleteReminder(id: string) {
    if (!window.confirm("Delete this reminder?")) return;

    const response = await fetch(`/api/reminders?id=${encodeURIComponent(id)}`, {
      method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
      setMessage(result.error || "Could not delete reminder.");
      return;
    }

    setReminders(current => current.filter(item => item.id !== id));
  }

  const pending = reminders.filter(item => item.status === "pending");
  const completed = reminders.filter(item => item.status === "completed");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl">Reminders</h1>
        <p className="mt-2 text-sm text-[#806C69]">
          Keep track of application deadlines and follow-ups.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7DDDA] bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#F0E5E3] p-2 text-[#765B56]">
            <Bell size={20} />
          </div>
          <div>
            <p className="text-sm font-medium">Browser notifications</p>
            <p className="text-xs text-[#806C69]">
              {permission === "granted"
                ? "Enabled"
                : "Enable to receive reminder alerts"}
            </p>
          </div>
        </div>

        <button
          onClick={enableNotifications}
          className="rounded-lg bg-[#5D4744] px-4 py-2 text-sm text-white"
        >
          {permission === "granted" ? "Enabled" : "Enable notifications"}
        </button>
      </div>

      <div className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Plus size={19} />
          <h2 className="font-heading text-xl">Create a reminder</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span>Reminder type</span>
            <select
              value={kind}
              onChange={e => setKind(e.target.value as "deadline" | "followup")}
              className="w-full rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3"
            >
              <option value="deadline">Application deadline</option>
              <option value="followup">Follow-up</option>
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span>Select job</span>
            <select
              value={jobId}
              onChange={e => {
                const selected = jobs.find(job => job.id === e.target.value);
                setJobId(e.target.value);

                if (kind === "deadline" && selected?.deadline) {
                  setTitle(`Application deadline: ${selected.role}`);
                } else if (kind === "followup" && selected) {
                  setTitle(`Follow up: ${selected.role}`);
                }
              }}
              className="w-full rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3"
            >
              <option value="">Choose a tracked job</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>
                  {job.role} — {job.company}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm sm:col-span-2">
            <span>Reminder title</span>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Follow up with recruiter"
              className="w-full rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3"
            />
          </label>

          <label className="space-y-2 text-sm sm:col-span-2">
            <span>Reminder date and time</span>
            <input
              type="datetime-local"
              value={remindAt}
              min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 16)}
              onChange={e => setRemindAt(e.target.value)}
              className="w-full rounded-lg border border-[#E7DDDA] bg-[#F7F5F2] p-3"
            />
          </label>
        </div>

        {kind === "deadline" && jobId && (
          <p className="mt-2 text-xs text-[#806C69]">
            Choose when you want to be reminded about the job's application deadline.
          </p>
        )}

        {kind === "followup" && (
          <p className="mt-2 text-xs text-[#806C69]">
            Example: set a reminder for three days after submitting an application.
          </p>
        )}

        <button
          onClick={createReminder}
          disabled={saving || jobs.length === 0}
          className="mt-5 rounded-lg bg-[#5D4744] px-5 py-3 text-sm text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save reminder"}
        </button>

        {jobs.length === 0 && (
          <p className="mt-2 text-xs text-[#806C69]">
            Track a job first, then you can create a reminder for it.
          </p>
        )}

        {message && (
          <p className="mt-3 text-sm text-[#765B56]">{message}</p>
        )}
      </div>

      <ReminderSection
        title="Upcoming reminders"
        icon={<CalendarClock size={19} />}
        reminders={pending}
        loading={loading}
        onComplete={completeReminder}
        onDelete={deleteReminder}
      />

      <ReminderSection
        title="Completed reminders"
        icon={<Check size={19} />}
        reminders={completed}
        loading={loading}
        onComplete={completeReminder}
        onDelete={deleteReminder}
      />
    </div>
  );
}

function ReminderSection({
  title,
  icon,
  reminders,
  loading,
  onComplete,
  onDelete
}: {
  title: string;
  icon: React.ReactNode;
  reminders: Reminder[];
  loading: boolean;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-[#E7DDDA] bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        {icon}
        <h2 className="font-heading text-xl">{title}</h2>
        <span className="rounded-full bg-[#F0E5E3] px-2 py-1 text-xs">
          {reminders.length}
        </span>
      </div>

      {loading ? (
        <p className="py-6 text-sm text-[#806C69]">Loading reminders...</p>
      ) : reminders.length === 0 ? (
        <p className="py-6 text-center text-sm text-[#806C69]">
          No reminders here yet.
        </p>
      ) : (
        <div className="space-y-3">
          {reminders.map(reminder => (
            <div
              key={reminder.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[#E7DDDA] p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F0E5E3] px-2 py-1 text-xs text-[#765B56]">
                    {reminder.kind === "deadline" ? "Deadline" : "Follow-up"}
                  </span>
                </div>

                <p className="font-medium">{reminder.title}</p>
                <p className="mt-1 text-xs text-[#806C69]">
                  {reminder.jobs?.role || "Job"} at {reminder.jobs?.company || "Company"}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#806C69]">
                  <Clock3 size={13} />
                  {localDateTime(reminder.remind_at)}
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                {reminder.status === "pending" && (
                  <button
                    onClick={() => onComplete(reminder.id)}
                    className="rounded-lg bg-[#E5EEE5] px-3 py-2 text-xs text-[#536D53]"
                  >
                    <Check size={13} className="mr-1 inline" />
                    Complete
                  </button>
                )}

                <button
                  onClick={() => onDelete(reminder.id)}
                  aria-label="Delete reminder"
                  className="rounded-lg border border-[#E7DDDA] p-2 text-[#806C69]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
