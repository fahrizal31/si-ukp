"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, Lock, ArrowLeft, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeaderBar } from "@/components/PageHeaderBar";
import { useDemoSession } from "@/lib/demo-session";
import { BENDAHARA_COMING_SOON_TASKS } from "@/lib/mock-data";
import { runSmoothTransition } from "@/lib/view-transition";

export default function KeuanganComingSoonPage() {
  const router = useRouter();
  const { user } = useDemoSession();
  const [selectedStep, setSelectedStep] = useState<string | null>(null);
  const detailPaneRef = useRef<HTMLElement>(null);

  const activeTask = BENDAHARA_COMING_SOON_TASKS.find((t) => t.step === selectedStep) ?? null;

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title="Modul Bendahara Gaji OPD"
        subtitle="Tahap pembaruan daftar gaji dan tunjangan setelah SK kenaikan pangkat terbit"
        actions={
          <button
            type="button"
            onClick={() => router.push(user.role === "SUPERADMIN" ? "/bkpsdm" : "/dashboard")}
            className="bento-btn bg-[#27272b] text-white"
          >
            {user.role === "SUPERADMIN" ? "Antrean BKPSDM" : "Kembali ke Beranda"}
          </button>
        }
      />

      {!activeTask ? (
        <section className="bg-[#f1f1f3] fluid-pad flex-1 flex flex-col justify-center cq-panel">
          <div
            style={{ viewTransitionName: "keuangan-master-panel" }}
            className="wide-frame space-y-5 wide-pane-reveal"
          >
            <div className="bg-white rounded-[26px] p-6 sm:p-8 border border-[#e0e0e5] flex flex-wrap items-start justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <h2 className="text-lg font-extrabold text-[#232327]">Rencana Alur Pasca-SK Terbit</h2>
                <p className="text-xs sm:text-sm text-[#5e5e66] leading-relaxed">
                  Peran Bendahara Gaji disiapkan pada tahap berikutnya agar peluncuran awal memfokuskan alur pengusulan kenaikan pangkat (Pegawai → Admin Umpeg OPD → Superadmin BKPSDM).
                </p>
              </div>

              <div className="w-14 h-14 rounded-2xl bg-[#fff3b8] text-[#232327] flex items-center justify-center shrink-0">
                <Landmark className="w-7 h-7" aria-hidden="true" />
              </div>
            </div>

            <div className="bg-white rounded-[26px] p-6 sm:p-8 border border-[#e0e0e5] space-y-5">
              <div>
                <h3 className="text-base font-extrabold text-[#232327]">Catatan Tugas Pasca-SK Terbit</h3>
                <p className="text-xs sm:text-sm text-[#5e5e66] mt-0.5">
                  Klik salah satu kartu untuk melihat rincian hak akses di samping:
                </p>
              </div>

              <div className="auto-grid-cards">
                {BENDAHARA_COMING_SOON_TASKS.map((task) => (
                  <button
                    key={task.step}
                    type="button"
                    onClick={() => runSmoothTransition(() => setSelectedStep(task.step), detailPaneRef)}
                    className="text-left rounded-2xl bg-[#f1f1f3] hover:bg-white p-5 border border-[#e0e0e5] hover:border-[#232327] hover:shadow-md flex flex-col justify-between gap-3 transition group"
                  >
                    <div className="space-y-2.5">
                      <span className="w-7 h-7 rounded-full bg-[#232327] text-white text-xs font-bold inline-flex items-center justify-center">
                        {task.step}
                      </span>
                      <h4 className="text-sm font-extrabold text-[#232327] leading-snug">{task.title}</h4>
                      <p className="text-xs text-[#5e5e66] leading-relaxed">{task.detail}</p>
                    </div>
                    <span className="text-xs font-extrabold text-[#232327] inline-flex items-center gap-1 pt-2 border-t border-[#d6d6dc]">
                      <span>Detail Tahap</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                ))}
              </div>

              <div className="rounded-2xl bg-[#fbe57a]/60 p-4 flex items-start gap-3 border border-[#f2c0ca] text-xs text-[#6b4a00]">
                <Lock className="w-4 h-4 text-[#8a2413] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="text-[#2c141a]">Batasan Akses Data:</strong> Bendahara Gaji hanya melihat daftar pegawai berstatus SK Terbit di unit kerjanya dan hanya dapat mengunduh file SK KP final.
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="split-master-detail flex-1">
          <section
            style={{ viewTransitionName: "keuangan-master-panel" }}
            className="bg-white p-5 sm:p-6 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] space-y-4"
          >
            <button
              type="button"
              onClick={() => runSmoothTransition(() => setSelectedStep(null))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lihat Semua Tahap</span>
            </button>

            <div className="space-y-2.5">
              {BENDAHARA_COMING_SOON_TASKS.map((task) => {
                const active = task.step === activeTask.step;
                return (
                  <button
                    key={task.step}
                    type="button"
                    onClick={() => runSmoothTransition(() => setSelectedStep(task.step), detailPaneRef)}
                    className={`w-full text-left rounded-2xl p-4 space-y-1 transition ${
                      active
                        ? "bg-white border-2 border-[#232327] shadow-sm"
                        : "bg-white border border-[#d6d6dc] hover:border-[#9e9ab0]"
                    }`}
                  >
                    <div className="text-xs font-bold text-[#5e5e66]">Tahap {task.step}</div>
                    <div className="text-sm font-extrabold text-[#232327]">{task.title}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            ref={detailPaneRef}
            tabIndex={-1}
            className="bg-[#f1f1f3] fluid-pad space-y-5 detail-pane-reveal focus:outline-none"
          >
            <div className="bg-white rounded-[24px] p-6 border border-[#e0e0e5] space-y-4 max-w-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#fff3b8] text-[#232327] text-xs font-extrabold">
                  Tahap {activeTask.step} · Bendahara Gaji OPD
                </span>
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setSelectedStep(null))}
                  className="px-3.5 py-1.5 rounded-full bg-[#f1f1f3] text-xs font-bold text-[#232327]"
                >
                  Tutup
                </button>
              </div>
              <h2 className="text-lg font-extrabold text-[#232327]">{activeTask.title}</h2>
              <p className="text-sm text-[#5e5e66] leading-relaxed">{activeTask.detail}</p>
              <div className="rounded-2xl bg-[#fbe57a]/60 p-4 flex items-start gap-3 border border-[#f2c0ca] text-xs text-[#6b4a00]">
                <Lock className="w-4 h-4 text-[#8a2413] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="text-[#2c141a]">Batasan Akses:</strong> Hanya dapat mengakses SK KP final yang sudah berstatus SK Terbit pada OPD terkait.
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
