"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowDown,
  UserCheck,
  FolderOpen,
  CalendarClock,
  Send,
  ClipboardCheck,
  Award,
  CheckCircle2,
  SlidersHorizontal,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import type { FlowchartTone, RoleFlowchartConfig } from "@/lib/mock-data";

const TONE_CLASSES: Record<FlowchartTone, { card: string; badge: string; chip: string }> = {
  blush: {
    card: "bg-[#f9dce2]/65 border-[#efbcc7]",
    badge: "bg-[#1e1b29] text-white",
    chip: "bg-white/90 text-[#6b1027]",
  },
  lavender: {
    card: "bg-[#eadcf8]/70 border-[#d8c4f3]",
    badge: "bg-[#1e1b29] text-white",
    chip: "bg-white/90 text-[#3c2d5c]",
  },
  sky: {
    card: "bg-[#eaf6f8] border-[#c5e4ec]",
    badge: "bg-[#1e1b29] text-white",
    chip: "bg-white/90 text-[#1e4c57]",
  },
  peach: {
    card: "bg-[#fdebd2]/85 border-[#f2d2a4]",
    badge: "bg-[#1e1b29] text-white",
    chip: "bg-white/90 text-[#5d4b32]",
  },
  mint: {
    card: "bg-[#e3f5e6]/85 border-[#bfe2c6]",
    badge: "bg-[#1e1b29] text-white",
    chip: "bg-white/90 text-[#1c5439]",
  },
  sand: {
    card: "bg-[#f4f3f8] border-[#dcd9ea]",
    badge: "bg-[#1e1b29] text-white",
    chip: "bg-white/90 text-[#1e1b29]",
  },
};

function getStepIcon(title: string, stepNumber: number) {
  const lower = title.toLowerCase();
  if (lower.includes("profil")) return <UserCheck className="w-4 h-4" aria-hidden="true" />;
  if (lower.includes("brankas") || lower.includes("berkas") || lower.includes("dokumen")) {
    return <FolderOpen className="w-4 h-4" aria-hidden="true" />;
  }
  if (lower.includes("periode") || lower.includes("aturan")) {
    return lower.includes("aturan") ? (
      <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
    ) : (
      <CalendarClock className="w-4 h-4" aria-hidden="true" />
    );
  }
  if (lower.includes("kirim") || lower.includes("pengantar")) {
    return <Send className="w-4 h-4" aria-hidden="true" />;
  }
  if (lower.includes("verifikasi") || lower.includes("antrean") || lower.includes("tinjau")) {
    return <ClipboardCheck className="w-4 h-4" aria-hidden="true" />;
  }
  if (lower.includes("siasn") || lower.includes("tindak")) {
    return <RefreshCw className="w-4 h-4" aria-hidden="true" />;
  }
  if (lower.includes("sk")) return <Award className="w-4 h-4" aria-hidden="true" />;
  if (lower.includes("klaim")) return <ShieldCheck className="w-4 h-4" aria-hidden="true" />;
  return stepNumber >= 5 ? (
    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
  ) : (
    <ArrowRight className="w-4 h-4" aria-hidden="true" />
  );
}

interface RoleFlowchartProps {
  config: RoleFlowchartConfig;
  variant?: "login" | "modal";
  onStepNavigate?: (href: string) => void;
}

export function RoleFlowchart({
  config,
  variant = "modal",
  onStepNavigate,
}: RoleFlowchartProps) {
  const isLogin = variant === "login";

  if (isLogin && config.steps.length === 6) {
    const firstRow = config.steps.slice(0, 3);
    const secondRow = config.steps.slice(3, 6);

    const renderLoginCard = (step: RoleFlowchartConfig["steps"][number], idxInRow: number) => {
      const style = TONE_CLASSES[step.tone];
      const showRightArrow = idxInRow < 2;
      return (
        <div key={step.stepNumber} className="relative flex items-stretch gap-2.5">
          <div
            className={`flex-1 rounded-[22px] border p-4 sm:p-5 flex flex-col justify-between gap-2.5 shadow-2xs ${style.card}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-extrabold ${style.badge}`}
                >
                  <span>Langkah {step.stepNumber}</span>
                </span>
                <span className={`w-8 h-8 rounded-full inline-flex items-center justify-center ${style.chip}`}>
                  {getStepIcon(step.title, step.stepNumber)}
                </span>
              </div>
              <h3 className="text-sm sm:text-[15px] font-extrabold text-[#1e1b29] leading-snug">
                {step.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#3f3c49] leading-relaxed mt-1.5">
                {step.description}
              </p>
            </div>
          </div>

          {showRightArrow && (
            <div className="hidden lg:flex items-center justify-center shrink-0 text-[#4b4858]" aria-hidden="true">
              <ArrowRight className="w-5 h-5" />
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#4b4858]">
            Tahap A · Persiapan Dokumen &amp; Pengajuan Pegawai
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {firstRow.map((step, i) => renderLoginCard(step, i))}
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 py-0.5 text-xs font-bold text-[#4b4858]">
          <span className="h-px flex-1 bg-[#e3e2eb]" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#f6f6f9] border border-[#dfdde8] text-[#1e1b29]">
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Diteruskan Berjenjang ke Unit Kerja &amp; BKN</span>
          </span>
          <span className="h-px flex-1 bg-[#e3e2eb]" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#4b4858]">
            Tahap B · Pemeriksaan Umpeg OPD, BKPSDM &amp; Terbit SK
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {secondRow.map((step, i) => renderLoginCard(step, i))}
          </div>
        </div>

        <p className="text-xs text-[#4b4858] leading-relaxed pt-1">{config.summaryNote}</p>
      </div>
    );
  }

  const gridColsClass =
    config.steps.length === 3
      ? "grid-cols-1 md:grid-cols-3"
      : config.steps.length === 4
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="space-y-3.5">
      <div>
        <h2 className={`${isLogin ? "text-lg" : "text-lg"} font-extrabold text-[#1e1b29]`}>
          {config.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#575468] mt-0.5 leading-relaxed">{config.subtitle}</p>
      </div>

      <ol className={`grid ${gridColsClass} gap-3`}>
        {config.steps.map((step) => {
          const style = TONE_CLASSES[step.tone];
          return (
            <li
              key={step.stepNumber}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-2.5 ${style.card}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-6 w-6 rounded-full inline-flex items-center justify-center text-[11px] font-bold shrink-0 ${style.badge}`}
                    >
                      {step.stepNumber}
                    </span>
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#1e1b29] leading-snug">
                      {step.title}
                    </h3>
                  </div>
                  <span className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 ${style.chip}`}>
                    {getStepIcon(step.title, step.stepNumber)}
                  </span>
                </div>
                <p className="text-xs text-[#3f3c49] leading-relaxed pl-8">{step.description}</p>
              </div>

              {!isLogin && (
                <div className="pl-8">
                  {onStepNavigate ? (
                    <button
                      type="button"
                      onClick={() => onStepNavigate(step.targetPath)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1e1b29] hover:underline underline-offset-4"
                    >
                      <span>{step.targetLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <Link
                      href={step.targetPath}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1e1b29] hover:underline underline-offset-4"
                    >
                      <span>{step.targetLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <p className="text-xs text-[#575468] leading-relaxed">{config.summaryNote}</p>
    </div>
  );
}
