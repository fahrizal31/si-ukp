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
    <section className="bg-[#f1f1f3] fluid-pad flex-1 flex items-center justify-center">
      <div className="max-w-lg w-full bg-white rounded-[24px] p-7 border border-[#e0e0e5] space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#fbe57a] text-[#8a2413] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#8a2413]">Akses Khusus Peran</span>
            <h1 className="text-lg font-extrabold text-[#232327] mt-0.5">{title}</h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#5e5e66] leading-relaxed">{reason}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-[#f1f1f3] p-3.5">
            <span className="text-[#5e5e66] block">Peran Saat Ini</span>
            <strong className="text-[#232327] mt-0.5 block">
              {formatRoleLabel(user.role)} ({user.status_kepegawaian})
            </strong>
          </div>
          <div className="rounded-2xl bg-[#fff3b8] p-3.5">
            <span className="text-[#5d4e7a] block">Peran Diperlukan</span>
            <strong className="text-[#232327] mt-0.5 block">{requiredSummary}</strong>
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
            className="px-4 py-2 rounded-full bg-[#232327] text-white text-xs font-bold hover:bg-[#27272b] inline-flex items-center gap-1.5 transition"
          >
            <span>Beralih ke {suggestedPersonaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="px-4 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-[#232327] text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ke Beranda</span>
          </button>
        </div>
      </div>
    </section>
  );
}
