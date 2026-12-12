
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Fetch only the logged-in user's active jobs
export async function GET() {
  try {
    console.log("STEP 1: GET jobs API started");

    const supabase = await createClient();

    console.log("STEP 2: Supabase client created");

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    console.log("STEP 3: Authentication check", {
      hasClaims: !!authData?.claims,
      hasUserId: typeof userId === "string",
      authError: authError?.message,
    });

    if (authError || typeof userId !== "string") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    console.log("STEP 4: Authenticated user confirmed");

    const { data: jobs, error: jobsError } = await supabase
      .from("jobs")
      .select("*")
      .eq("user_id", userId)
      .is("archived_at", null)
      .order("created_at", { ascending: false });

    if (jobsError) {
      console.error("SUPABASE QUERY ERROR:", jobsError);

      return NextResponse.json(
        { error: "Could not fetch jobs." },
        { status: 500 }
      );
    }

    console.log("STEP 5: Jobs fetched successfully");

    return NextResponse.json({
      success: true,
      jobs,
    });

  } catch (error) {
    console.error("GET /api/jobs FAILED:", error);

    return NextResponse.json(
      { error: "Could not fetch jobs." },
      { status: 500 }
    );
  }
}


// POST: Create a job for the logged-in user
export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || typeof userId !== "string") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (
      typeof body.company !== "string" ||
      typeof body.role !== "string" ||
      !body.company.trim() ||
      !body.role.trim()
    ) {
      return NextResponse.json(
        { error: "Company and role are required." },
        { status: 400 }
      );
    }

    if (
      body.status !== undefined &&
      !["viewed", "applied"].includes(body.status)
    ) {
      return NextResponse.json(
        { error: "Invalid job status." },
        { status: 400 }
      );
    }

    const { data: job, error: insertError } = await supabase
      .from("jobs")
      .insert({
        user_id: userId,
        company: body.company.trim(),
        role: body.role.trim(),
        location: body.location || null,
        portal: body.portal || null,
        job_url: body.url || null,
        deadline: body.deadline || null,
        status: body.status || "viewed",
      })
      .select()
      .single();

    if (insertError) {
      console.error("CREATE JOB ERROR:", insertError);

      return NextResponse.json(
        { error: "Could not save the job." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, job },
      { status: 201 }
    );

  } catch (error) {
    console.error("POST /api/jobs FAILED:", error);

    return NextResponse.json(
      { error: "Could not save the job." },
      { status: 500 }
    );
  }
}


// PATCH: Update only the logged-in user's job
export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || typeof userId !== "string") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (
      !body.id ||
      !["viewed", "applied"].includes(body.status)
    ) {
      return NextResponse.json(
        { error: "Invalid job ID or status." },
        { status: 400 }
      );
    }

    const { data: job, error: updateError } = await supabase
      .from("jobs")
      .update({ status: body.status })
      .eq("id", body.id)
      .eq("user_id", userId)
      .select()
      .maybeSingle();

    if (updateError) {
      console.error("UPDATE JOB ERROR:", updateError);

      return NextResponse.json(
        { error: "Could not update job." },
        { status: 500 }
      );
    }

    if (!job) {
      return NextResponse.json(
        { error: "Job not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      job,
    });

  } catch (error) {
    console.error("PATCH /api/jobs FAILED:", error);

    return NextResponse.json(
      { error: "Could not update job." },
      { status: 500 }
    );
  }
}


// DELETE: Delete only the logged-in user's applied job
export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || typeof userId !== "string") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Job ID is required." },
        { status: 400 }
      );
    }

    const { data: deletedJobs, error: deleteError } = await supabase
      .from("jobs")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .eq("status", "applied")
      .select("id");

    if (deleteError) {
      console.error("DELETE JOB ERROR:", deleteError);

      return NextResponse.json(
        { error: "Could not delete the job." },
        { status: 500 }
      );
    }

    if (!deletedJobs || deletedJobs.length === 0) {
      return NextResponse.json(
        { error: "Applied job not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Applied job deleted successfully.",
    });

  } catch (error) {
    console.error("DELETE /api/jobs FAILED:", error);

    return NextResponse.json(
      { error: "Could not delete the job." },
      { status: 500 }
    );
  }
}
