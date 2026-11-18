
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    // Development only: this route uses the Supabase service-role key.
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json(
        { error: "Not available" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    if (message.length > 2000) {
      return NextResponse.json(
        { error: "Message is too long." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model =
      process.env.OPENROUTER_MODEL || "openrouter/free";

    if (!apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY is missing from .env.local."
      );
    }

    // Fetch actual jobs from Supabase.
    const supabase = createAdminClient();

    const { data: jobs, error } = await supabase
      .from("jobs")
      .select(
        "company, role, location, portal, job_url, deadline, status, discovered_at"
      )
      .is("archived_at", null)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      throw new Error(
        `Could not read jobs from Supabase: ${error.message}`
      );
    }

    const context = JSON.stringify(jobs || []);

    // Send the user's question and job records to OpenRouter.
    const aiResponse = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "My Jen"
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content: `
You are My Jen, a concise and friendly job-search assistant.

Answer questions using only the user's job database below.

Rules:
- The only job statuses are "viewed" and "applied".
- Never say a viewed job was applied to.
- Never invent company names, roles or deadlines.
- If information is unavailable, say so.
- Give clear and useful answers.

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
