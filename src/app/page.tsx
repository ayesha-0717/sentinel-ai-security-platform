import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import DashboardClient from "./dashboard-client";

async function HomeContent() {
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/login");
  }

  return <DashboardClient />;
}

export default function Home() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-[#070B14] p-10 text-white">
        Loading SentinelAI dashboard...
      </main>
    }>
      <HomeContent />
    </Suspense>
  );
}
