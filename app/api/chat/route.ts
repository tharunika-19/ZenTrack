
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate the current user
    const supabase = await createClient();

    const {
      data: authData,
      error: authError
    } = await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || typeof userId !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized. Please log in."
        },
        { status: 401 }
      );
    }

    // 2. Validate the user's message
    const body = await request.json();

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a message."
        },
        { status: 400 }
      );
    }

    if (message.length > 2000) {
      return NextResponse.json(
        {
          success: false,
          error: "Message is too long."
        },
        { status: 400 }
      );
    }

    // 3. Get OpenRouter configuration
    const apiKey = process.env.OPENROUTER_API_KEY;

    const model =
      process.env.OPENROUTER_MODEL || "openrouter/free";

    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY is missing.");
    }

    // 4. Fetch only the authenticated user's jobs
    const { data: jobs, error } = await supabase
      .from("jobs")
      .select(
        "company, role, location, portal, job_url, deadline, status, discovered_at"
      )
      .eq("user_id", userId)
      .is("archived_at", null)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      throw new Error(
        `Could not read jobs from Supabase: ${error.message}`
      );
    }

    // 5. Calculate job counts in the backend
    const allJobs = jobs || [];

    const appliedJobs = allJobs.filter(
      (job) => job.status === "applied"
    );

    const viewedJobs = allJobs.filter(
      (job) => job.status === "viewed"
    );

    const jobSummary = {
      totalJobs: allJobs.length,
      appliedCount: appliedJobs.length,
      viewedCount: viewedJobs.length,
      appliedJobs,
      viewedJobs
    };

    const context = JSON.stringify(jobSummary);

    // 6. Send the user's question and job data to OpenRouter
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    const aiResponse = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": siteUrl,
          "X-Title": "My Jen"
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content: `
You are My Jen, a reliable and concise personal job-search assistant.

You answer questions using only the authenticated user's job database provided below.

STRICT RULES:

1. Use ONLY the job information provided below.
2. Never invent or assume company names, roles, deadlines, dates, portals or URLs.
3. A job with status "applied" is an applied job.
4. A job with status "viewed" is only a viewed job. Never describe it as applied.
5. Use the backend-provided counts. Never recalculate or change them.
6. When asked for applied jobs, list ONLY appliedJobs.
7. When asked for viewed jobs, list ONLY viewedJobs.
8. When asked for all jobs, clearly separate applied and viewed jobs.
9. If a field is missing, display "Not available".
10. Never confuse a job title with a company name.
11. If a record appears to contain navigation text, advertisements, or unrelated page content, flag it as potentially incorrectly extracted. Do not present it as a verified opportunity.
12. Keep responses organized, concise and easy to read.

FORMATTING:

- Use headings when appropriate.
- Use numbered lists or tables for multiple jobs.
- Include company, role and status.
- Include portal or URL only when requested.
- Clearly distinguish between viewed and applied jobs.
- When asked for counts, report the supplied backend counts exactly.

USER'S JOB DATABASE:

${context}
`
            },
            {
              role: "user",
              content: message
            }
          ]
        })
      }
    );

    const result = await aiResponse.json();

    if (!aiResponse.ok) {
      const detail =
        result?.error?.message ||
        `OpenRouter returned HTTP ${aiResponse.status}.`;

      throw new Error(detail);
    }

    // 7. Validate the AI response
    const reply = result?.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      throw new Error("The AI returned an empty reply.");
    }

    return NextResponse.json({
      success: true,
      reply: reply.trim()
    });

  } catch (error) {
    console.error("My Jen chat error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong."
      },
      { status: 500 }
    );
  }
}
