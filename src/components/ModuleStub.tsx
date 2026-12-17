"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { apiFetch, type EmployeeSession } from "@/lib/api";

interface ModuleStubProps {
  title: string;
  subtitle: string;
  stageLabel: string;
  description: string;
}

export function ModuleStub({ title, subtitle, stageLabel, description }: ModuleStubProps) {
  const router = useRouter();
  const [user, setUser] = useState<EmployeeSession | null>(null);

  useEffect(() => {
    apiFetch<{ user: EmployeeSession }>("/api/auth/me")
      .then(({ user: u }) => {
        if (u.must_change_password || !u.is_profile_completed) {
          router.replace("/onboarding");
          return;
        }
        setUser(u);
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  if (!user) {
    return (
      <div className="max-w-[1340px] mx-auto bg-white rounded-[28px] p-12 text-center text-sm text-[#5e5e66]">
        Memuat modul...
      </div>
    );
  }

  return (
    <AppShell user={user}>
      <section className="bg-[#f1f1f3] p-6 sm:p-8 flex-1 flex flex-col justify-center">
        <div className="max-w-xl bg-white rounded-[24px] p-7 shadow-sm border border-[#e0e0e5] space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-[#fbe57a] text-xs font-semibold text-[#232327]">
            {stageLabel}
          </span>
          <h1 className="text-2xl font-bold text-[#232327]">{title}</h1>
          <p className="text-sm text-[#5e5e66]">{subtitle}</p>
          <div className="rounded-2xl bg-[#f7f7f8] p-4 text-xs text-[#27272b]">{description}</div>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="px-5 py-2.5 rounded-full bg-[#232327] text-white text-xs font-semibold"
          >
            Kembali ke Beranda
          </button>
        </div>
      </section>
    </AppShell>
  );
}
