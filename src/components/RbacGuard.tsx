"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ArrowRight, Home } from "lucide-react";
import { useDemoSession } from "@/lib/demo-session";
import { DEMO_PERSONAS, formatRoleLabel, type PersonaKey } from "@/lib/mock-data";

interface RbacGuardProps {
  title: string;
  requiredSummary: string;
  reason: string;
  suggestedPersonaKey: PersonaKey;
  suggestedPersonaLabel: string;
}

export function RbacGuard({
  title,
  requiredSummary,
  reason,
  suggestedPersonaKey,
  suggestedPersonaLabel,
}: RbacGuardProps) {
  const router = useRouter();
  const { user, switchPersona } = useDemoSession();

  return (
    <section className="bg-[#f6f6f9] fluid-pad flex-1 flex items-center justify-center">
      <div className="max-w-lg w-full bg-white rounded-[24px] p-7 border border-[#ecebf2] space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#ffd4db] text-[#6b1027] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#93000a]">Akses Khusus Peran</span>
            <h1 className="text-lg font-extrabold text-[#1e1b29] mt-0.5">{title}</h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#4b4858] leading-relaxed">{reason}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-[#f6f6f9] p-3.5">
            <span className="text-[#7b7889] block">Peran Saat Ini</span>
            <strong className="text-[#1e1b29] mt-0.5 block">
              {formatRoleLabel(user.role)} ({user.status_kepegawaian})
            </strong>
          </div>
          <div className="rounded-2xl bg-[#ebe1fc] p-3.5">
            <span className="text-[#5d4e7a] block">Peran Diperlukan</span>
            <strong className="text-[#1e1b29] mt-0.5 block">{requiredSummary}</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const chosen = DEMO_PERSONAS.find((p) => p.key === suggestedPersonaKey);
              switchPersona(suggestedPersonaKey);
              if (chosen) router.push(chosen.defaultRoute);
            }}
            className="px-4 py-2 rounded-full bg-[#1e1b29] text-white text-xs font-bold hover:bg-[#312d42] inline-flex items-center gap-1.5 transition"
          >
            <span>Beralih ke {suggestedPersonaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="px-4 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ke Beranda</span>
          </button>
        </div>
      </div>
    </section>
  );
}
