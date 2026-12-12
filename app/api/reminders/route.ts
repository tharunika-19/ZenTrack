
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function getAuthenticatedClient() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  const userId = error ? null : data?.claims?.sub ?? null;

  return {
    supabase,
    userId: typeof userId === "string" ? userId : null,
  };
}

export async function GET() {
  try {
    const { supabase, userId } = await getAuthenticatedClient();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("reminders")
      .select(`
        id,
        job_id,
        title,
        kind,
        remind_at,
        status,
        notified_at,
        created_at,
        jobs (
          company,
          role
        )
      `)
      .order("remind_at", { ascending: true });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      reminders: data || [],
    });
  } catch (error) {
    console.error("GET reminders:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not load reminders.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, userId } = await getAuthenticatedClient();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const job_id =
      typeof body.job_id === "string" ? body.job_id : "";

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const kind = body.kind;

    const remind_at =
      typeof body.remind_at === "string" ? body.remind_at : "";

    if (!job_id || !title || !remind_at) {
      return NextResponse.json(
        { error: "Job, reminder title and date/time are required." },
        { status: 400 }
      );
    }

    if (kind !== "deadline" && kind !== "followup") {
      return NextResponse.json(
        { error: "Reminder type must be deadline or followup." },
        { status: 400 }
      );
    }

    const date = new Date(remind_at);

    if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "Choose a future date and time." },
        { status: 400 }
      );
    }

    // Verify that this job belongs to the logged-in user.
    const { data: job, error: jobError } = await supabase
      .from("jobs")
      .select("id")
      .eq("id", job_id)
      .eq("user_id", userId)
      .maybeSingle();

    if (jobError) throw jobError;

    if (!job) {
      return NextResponse.json(
        { error: "The selected job was not found." },
        { status: 404 }
      );
    }

    const { data, error } = await supabase
      .from("reminders")
      .insert({
        job_id,
        title,
        kind,
        remind_at: date.toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      reminder: data,
    });
  } catch (error) {
    console.error("POST reminders:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not create reminder.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { supabase, userId } = await getAuthenticatedClient();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const id = typeof body.id === "string" ? body.id : "";

    if (!id) {
      return NextResponse.json(
        { error: "Reminder ID is required." },
        { status: 400 }
      );
    }

    const updates: Record<string, string | null> = {};

    if (body.action === "complete") {
      updates.status = "completed";
    } else if (body.action === "notified") {
      updates.notified_at = new Date().toISOString();
    } else {
      return NextResponse.json(
        { error: "Invalid reminder action." },
        { status: 400 }
      );
    }

    // RLS ensures that only the owner's reminder can be updated.
    const { data, error } = await supabase
      .from("reminders")
      .update(updates)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Reminder not found or access denied." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      reminder: data,
    });
  } catch (error) {
    console.error("PATCH reminders:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not update reminder.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase, userId } = await getAuthenticatedClient();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Reminder ID is required." },
        { status: 400 }
      );
    }

    // RLS ensures that only the owner's reminder can be deleted.
    const { data, error } = await supabase
      .from("reminders")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Reminder not found or access denied." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE reminders:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not delete reminder.",
      },
      { status: 500 }
    );
  }
}
