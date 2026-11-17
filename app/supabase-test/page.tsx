//this is supabase test
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SupabaseTest() {
  const [status, setStatus] = useState("Testing connection...");

  useEffect(() => {
    async function testConnection() {
      try {
        const supabase = createClient();
        const { error } = await supabase.auth.getSession();

        if (error) {
          setStatus("Connection failed: " + error.message);
        } else {
          setStatus("Supabase connected successfully!");
        }
      } catch (err) {
        setStatus("Something went wrong. Check your configuration.");
      }
    }

    testConnection();
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">My Jen — Connection Test</h1>
      <p className="mt-4">{status}</p>
    </main>
  );
}
