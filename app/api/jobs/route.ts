
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";


export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available" },
      { status: 404 }
    );
  }

  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .is("archived_at", null)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("SUPABASE QUERY ERROR:", error);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      jobs: data,
    });

  } catch (error) {
    console.error("GET /api/jobs FAILED:", error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : String(error),
      },
      { status: 500 }
    );
  }
}


export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();

    if (!body.company?.trim() || !body.role?.trim()) {
      return NextResponse.json(
        { error: "Company and role are required." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("jobs")
      .insert({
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

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, job: data },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save the job." },
      { status: 500 }
    );
  }
}


export async function PATCH(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();

    if (!body.id || !["viewed", "applied"].includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid job ID or status." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("jobs")
      .update({ status: body.status })
      .eq("id", body.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      job: data,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not update job." },
      { status: 500 }
    );
  }
}


export async function DELETE(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available" },
      { status: 404 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Job ID is required." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("jobs")
      .delete()
      .eq("id", id)
      .eq("status", "applied")
      .select("id");

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: "Applied job not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Applied job deleted successfully."
    });

  } catch (error) {
    console.error("DELETE jobs error:", error);

    return NextResponse.json(
      { error: "Could not delete the job." },
      { status: 500 }
    );
  }
}
