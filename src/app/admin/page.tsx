"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  SlidersHorizontal,
  Building2,
  CalendarDays,
  Users,
  GitBranch,
  FolderCog,
  BellRing,
  ShieldCheck,
  Plus,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeaderBar } from "@/components/PageHeaderBar";
import { RbacGuard } from "@/components/RbacGuard";
import { useDemoSession } from "@/lib/demo-session";
import { OPD_MS_BTS_STATS, OPD_SAMPLE_LIST } from "@/lib/mock-data";
import { runSmoothTransition } from "@/lib/view-transition";
import { useToast } from "@/components/ToastRegion";

type AdminSection =
  | "rules"
  | "opd"
  | "periode"
  | "pegawai"
  | "binaan"
  | "vault_taxonomy"
  | "notif_logs"
  | "audit_pdp";

const ADMIN_TILES: {
  id: AdminSection;
  title: string;
  desc: string;
  pastel: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "rules",
    title: "Aturan Syarat KP",
    desc: "Kelola syarat wajib, jalur KP, dan analitik MS/BTS.",
    pastel: "bg-[#fff3b8]/60",
    icon: <SlidersHorizontal className="w-5 h-5" />,
  },
  {
    id: "opd",
    title: "Master 37 OPD",
    desc: "Kelola daftar unit kerja dan status kop surat.",
    pastel: "bg-[#e6e6ea]/60",
    icon: <Building2 className="w-5 h-5" />,
  },
  {
    id: "periode",
    title: "12 Periode KP",
    desc: "Atur jadwal buka-tutup periode kenaikan pangkat 2027.",
    pastel: "bg-[#fff3b8]/65",
    icon: <CalendarDays className="w-5 h-5" />,
  },
  {
    id: "pegawai",
    title: "Pegawai & Mutasi",
    desc: "Lihat daftar pegawai, mutasi OPD, dan reset kata sandi.",
    pastel: "bg-[#fbe57a]/55",
    icon: <Users className="w-5 h-5" />,
  },
  {
    id: "binaan",
    title: "OPD Binaan",
    desc: "Tetapkan penanggung jawab pemeriksa BKPSDM per OPD.",
    pastel: "bg-[#f7f7f8]",
    icon: <GitBranch className="w-5 h-5" />,
  },
  {
    id: "vault_taxonomy",
    title: "Jenis Dokumen",
    desc: "Aturan penamaan baku & penyimpanan brankas digital.",
    pastel: "bg-[#f3f2f8]",
    icon: <FolderCog className="w-5 h-5" />,
  },
  {
    id: "notif_logs",
    title: "Log Notifikasi",
    desc: "Pantau pengiriman WhatsApp & email beserta kirim ulang.",
    pastel: "bg-[#d9f2e6]/65",
    icon: <BellRing className="w-5 h-5" />,
  },
  {
    id: "audit_pdp",
    title: "Audit Akses",
    desc: "Catatan keamanan akses unduh & pratinjau dokumen ASN.",
    pastel: "bg-[#fbdcd5]/65",
    icon: <ShieldCheck className="w-5 h-5" />,
  },
];

export default function SuperadminPage() {
  const router = useRouter();
  const {
    user,
    proposals,
    kpRules,
    toggleKpRule,
    addKpRule,
    kpPeriods,
    togglePeriodStatus,
    notifications,
    retryNotification,
    auditLogs,
  } = useDemoSession();
  const { pushToast } = useToast();

  const [activeSection, setActiveSection] = useState<AdminSection | null>(null);

  const [ruleJenis, setRuleJenis] = useState("REGULER");
  const [ruleTargetRank, setRuleTargetRank] = useState("Semua Golongan");
  const [ruleContext, setRuleContext] = useState("Selalu Berlaku");
  const [ruleGroup, setRuleGroup] = useState("Pilih Salah Satu (OR)");
  const [ruleDocs, setRuleDocs] = useState("SK Jabatan Fungsional / Sertifikat");
  const [ruleCount, setRuleCount] = useState(1);

  const detailPaneRef = useRef<HTMLElement>(null);
  const addRuleDialogRef = useRef<HTMLDialogElement>(null);

  if (user.role !== "SUPERADMIN") {
    return (
      <AppShell user={user}>
        <RbacGuard
          title="Pengaturan & Analitik Sistem"
          requiredSummary="Superadmin BKPSDM"
          reason="Pengelolaan data 37 OPD, 12 periode KP, aturan persyaratan, data pegawai, dan log aktivitas hanya terbuka untuk Superadmin BKPSDM."
          suggestedPersonaKey="superadmin"
          suggestedPersonaLabel="Superadmin BKPSDM"
        />
      </AppShell>
    );
  }

  const pendingBkpsdmCount = proposals.filter((p) =>
    ["BTS_BKN", "READY_FOR_BKPSDM"].includes(p.status),
  ).length;

  function selectAdminSection(section: AdminSection) {
    runSmoothTransition(() => setActiveSection(section), detailPaneRef);
  }

  function handleSaveNewRule(e: React.FormEvent) {
    e.preventDefault();
    addKpRule({
      id: `r-${Date.now()}`,
      jenis_kp: ruleJenis,
      target_rank: ruleTargetRank,
      condition_context: ruleContext,
      requirement_group: ruleGroup,
      doc_names: ruleDocs,
      required_count: ruleCount,
      is_mandatory: true,
    });
    addRuleDialogRef.current?.close();
    pushToast("Aturan ditambahkan", `${ruleJenis} · ${ruleGroup}`);
  }

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title="Pengaturan Sistem"
        subtitle="Pengaturan periode kenaikan pangkat, master aturan, dan riwayat audit"
        actions={
          <button
            type="button"
            onClick={() => router.push("/bkpsdm")}
            className="bento-btn bg-[#27272b] text-white"
          >
            <span>Antrean BKPSDM ({pendingBkpsdmCount})</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        }
      />

      {!activeSection ? (
        <section className="bg-[#f1f1f3] fluid-pad flex-1 cq-panel">
          <div
            style={{ viewTransitionName: "admin-master-panel" }}
            className="wide-frame space-y-6 wide-pane-reveal"
          >
            {/* 4 Kartu KPI Pastel Bento */}
            <div className="auto-grid-kpi">
              <div className="p-4 rounded-2xl bg-[#fff3b8]">
                <div className="text-xs font-bold text-[#6b4a00]">Pakai Ulang Arsip</div>
                <div className="text-2xl font-extrabold text-[#232327] mt-1">88%</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#d9f2e6]">
                <div className="text-xs font-bold text-[#1c5439]">Rasio Revisi</div>
                <div className="text-2xl font-extrabold text-[#232327] mt-1">3,8%</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#fff3b8]">
                <div className="text-xs font-bold text-[#5e5e66]">Berkas Digital</div>
                <div className="text-2xl font-extrabold text-[#232327] mt-1">100%</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#e6e6ea]">
                <div className="text-xs font-bold text-[#5e5e66]">Notifikasi Terkirim</div>
                <div className="text-2xl font-extrabold text-[#232327] mt-1">99,4%</div>
              </div>
            </div>

            {/* 8 Menu Lebar */}
            <div className="bg-white rounded-[24px] p-5 sm:p-7 border border-[#e0e0e5] space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#232327]">Pilih Menu Pengaturan</h2>
                <p className="text-xs sm:text-sm text-[#5e5e66]">
                  Klik kartu menu di bawah untuk membuka detail pengelolaannya di sebelah kanan.
                </p>
              </div>

              <div className="auto-grid-cards">
                {ADMIN_TILES.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => selectAdminSection(tile.id)}
                    className={`group text-left p-5 rounded-[22px] border border-[#e3e2eb] hover:border-[#232327] hover:shadow-md flex flex-col justify-between gap-4 transition ${tile.pastel}`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-white text-[#232327] group-hover:bg-[#232327] group-hover:text-white flex items-center justify-center shadow-2xs transition">
                      {tile.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#232327] leading-snug">{tile.title}</h3>
                      <p className="text-xs text-[#5e5e66] mt-1 leading-relaxed">{tile.desc}</p>
                    </div>
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#232327] pt-2 border-t border-black/10">
                      <span>Buka Menu</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="split-master-detail flex-1">
          {/* Menu Kiri Ringkas */}
          <section
            style={{ viewTransitionName: "admin-master-panel" }}
            className="bg-white p-5 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setActiveSection(null))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lihat Semua Menu</span>
              </button>

              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2.5">
                {ADMIN_TILES.map((tile) => {
                  const active = activeSection === tile.id;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => selectAdminSection(tile.id)}
                      className={`p-3.5 rounded-2xl flex flex-col items-center justify-center text-center gap-2 transition ${
                        active
                          ? "border-2 border-[#232327] bg-white shadow-sm"
                          : "border border-[#e0e0e5] bg-white hover:border-[#b7b4c4]"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center ${
                          active ? "bg-[#232327] text-white" : "bg-[#f1f1f3] text-[#232327]"
                        }`}
                      >
                        {tile.icon}
                      </div>
                      <span className="text-[13px] font-bold text-[#232327] leading-tight">{tile.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/bkpsdm")}
              className="p-4 rounded-2xl bg-[#fff3b8]/75 border border-[#d6c5f5] hover:border-[#232327] flex items-center justify-between gap-3 text-left transition"
            >
              <div>
                <div className="text-xs font-extrabold text-[#232327]">Antrean BKPSDM</div>
                <div className="text-[11px] text-[#5e5e66] mt-0.5">{pendingBkpsdmCount} tiket menunggu</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#232327] shrink-0" aria-hidden="true" />
            </button>
          </section>

          {/* Detail Pengelolaan Kanan */}
          <section
            ref={detailPaneRef}
            tabIndex={-1}
            className="bg-[#f1f1f3] fluid-pad flex flex-col gap-5 detail-pane-reveal focus:outline-none cq-panel"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-[#232327]">
                {ADMIN_TILES.find((t) => t.id === activeSection)?.title ?? "Pengelolaan"}
              </h2>
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setActiveSection(null))}
                className="px-4 py-1.5 rounded-full bg-white border border-[#d6d6dc] text-xs font-bold text-[#232327]"
              >
                Tutup Detail
              </button>
            </div>

            {activeSection === "rules" && (
              <>
                <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5]">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h3 id="rules-caption" className="text-sm font-extrabold text-[#232327]">
                      Aturan Syarat Kenaikan Pangkat
                    </h3>
                    <button
                      type="button"
                      onClick={() => addRuleDialogRef.current?.showModal()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs font-bold transition"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tambah Aturan</span>
                    </button>
                  </div>

                  <div tabIndex={0} role="region" aria-labelledby="rules-caption" className="table-wrapper">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#e0e0e5] text-[11px] font-bold text-[#5e5e66]">
                          <th className="py-2.5 pr-2">Jalur KP</th>
                          <th className="py-2.5 px-2">Target Gol.</th>
                          <th className="py-2.5 px-2">Kondisi</th>
                          <th className="py-2.5 px-2">Syarat Berkas</th>
                          <th className="py-2.5 px-2 text-center">Jml</th>
                          <th className="py-2.5 pl-2 text-right">Wajib</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f3f3f6]">
                        {kpRules.map((rule) => (
                          <tr key={rule.id} className="hover:bg-[#f7f7f8]">
                            <td className="py-3 pr-2">
                              <span className="px-2 py-0.5 rounded-full bg-[#fff3b8] text-[#232327] text-[10px] font-bold">
                                {rule.jenis_kp}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-[#5e5e66]">{rule.target_rank}</td>
                            <td className="py-3 px-2 font-semibold text-[#232327]">{rule.condition_context}</td>
                            <td className="py-3 px-2">
                              <div className="font-bold text-[#232327]">{rule.requirement_group}</div>
                              <div className="text-[11px] text-[#5e5e66]">{rule.doc_names}</div>
                            </td>
                            <td className="py-3 px-2 text-center font-bold text-[#232327]">{rule.required_count}</td>
                            <td className="py-3 pl-2 text-right">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={rule.is_mandatory}
                                aria-label={`Wajibkan aturan ${rule.doc_names}`}
                                onClick={() => {
                                  toggleKpRule(rule.id);
                                  pushToast(
                                    "Aturan diperbarui",
                                    `${rule.jenis_kp}: ${!rule.is_mandatory ? "Wajib" : "Opsional"}`,
                                    "info",
                                  );
                                }}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  rule.is_mandatory ? "bg-[#232327]" : "bg-[#cfcdd9]"
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                                    rule.is_mandatory ? "translate-x-6 bg-[#f7d530]" : "translate-x-1 bg-white"
                                  }`}
                                />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <h3 className="text-sm font-extrabold text-[#232327]">Kelayakan Berkas per OPD</h3>
                        <div className="flex items-center gap-3 text-[11px] font-bold shrink-0">
                          <span className="inline-flex items-center gap-1 text-[#232327]">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#232327]" /> MS
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#76565c]">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#fbe57a]" /> BTS
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {OPD_MS_BTS_STATS.map((row) => (
                          <div key={row.nama}>
                            <div className="flex justify-between text-[11px] font-semibold mb-1">
                              <span className="text-[#232327]">{row.nama}</span>
                              <span className="text-[#5e5e66]">
                                {row.ms}% MS · {row.bts}% BTS
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-[#f0eff5] flex overflow-hidden">
                              <div className="bg-[#232327] h-full" style={{ width: `${row.ms}%` }} />
                              <div className="bg-[#fbe57a] h-full" style={{ width: `${row.bts}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 pt-3 border-t border-[#e0e0e5]">
                      <button
                        type="button"
                        onClick={() => pushToast("Laporan Excel diunduh")}
                        className="px-4 py-2 rounded-full bg-[#e6e6ea] hover:brightness-95 text-[#232327] text-xs font-bold transition"
                      >
                        Ekspor Excel
                      </button>
                      <button
                        type="button"
                        onClick={() => pushToast("Laporan PDF diunduh")}
                        className="px-4 py-2 rounded-full bg-[#fbe57a] hover:brightness-95 text-[#2c141a] text-xs font-bold transition"
                      >
                        Ekspor PDF
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <h3 className="text-sm font-extrabold text-[#232327]">Riwayat Akses Terbaru</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#d9f2e6] text-[11px] font-bold text-[#1c5439]">
                          Aman
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {auditLogs.map((log) => (
                          <div key={log.id} className="p-3 rounded-xl bg-[#f1f1f3] space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#232327]">{log.document_name}</span>
                              <span className="px-2 py-0.5 rounded-full bg-[#fff3b8] text-[#232327] text-[10px] font-bold shrink-0">
                                {log.action}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#5e5e66]">
                              <span>
                                {log.actor_role} · IP {log.ip_address}
                              </span>
                              <span className="font-semibold text-[#232327]">{log.timestamp}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#f7f7f8] rounded-2xl px-5 py-3.5 border border-[#e0e0e5] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#27272b]">
                    <strong className="text-[#232327]">Modul Bendahara Gaji OPD</strong> — Segera hadir pada fase berikutnya.
                  </span>
                  <button
                    type="button"
                    onClick={() => router.push("/keuangan")}
                    className="px-4 py-1.5 rounded-full bg-white hover:bg-[#f1f1f3] border border-[#d6d6dc] text-[#232327] text-xs font-bold transition"
                  >
                    Catatan Tugas →
                  </button>
                </div>
              </>
            )}

            {activeSection === "opd" && (
              <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#232327]">Perangkat Daerah &amp; Kop Surat</h3>
                  <span className="text-xs font-semibold text-[#5e5e66]">Menampilkan 5 dari 37 OPD</span>
                </div>
                <div tabIndex={0} role="region" aria-label="Tabel Master OPD" className="table-wrapper">
                  <table className="text-left text-xs w-full">
                    <thead>
                      <tr className="border-b border-[#e0e0e5] text-[11px] font-bold text-[#5e5e66]">
                        <th className="py-2 pr-3">Kode</th>
                        <th className="py-2 px-3">Perangkat Daerah</th>
                        <th className="py-2 px-3">Pegawai</th>
                        <th className="py-2 px-3">Kop Surat</th>
                        <th className="py-2 pl-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f3f3f6]">
                      {OPD_SAMPLE_LIST.map((opd) => (
                        <tr key={opd.id}>
                          <td className="py-3 pr-3 font-bold text-[#232327]">{opd.kode}</td>
                          <td className="py-3 px-3 text-[#232327]">{opd.nama}</td>
                          <td className="py-3 px-3 tabular-nums text-[#5e5e66]">{opd.totalAsn}</td>
                          <td className="py-3 px-3">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#e6e6ea] text-[#232327] text-[11px] font-bold">
                              {opd.kopStatus}
                            </span>
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <button
                              type="button"
                              onClick={() => pushToast("Kop surat dibuka", opd.nama)}
                              className="px-3 py-1 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-[11px] font-bold"
                            >
                              Kelola Kop
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeSection === "periode" && (
              <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#232327]">Jadwal 12 Periode KP (2027)</h3>
                  <span className="text-xs text-[#5e5e66]">Klik status untuk mengubah</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {kpPeriods.map((per) => (
                    <div key={per.id} className="rounded-2xl bg-[#f1f1f3] p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#232327]">{per.label}</div>
                        <div className="text-[11px] text-[#5e5e66] mt-0.5">
                          OPD {per.cutoffOpd} · BKPSDM {per.cutoffBkpsdm}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          togglePeriodStatus(per.id);
                          pushToast("Status periode diubah", per.label, "info");
                        }}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                          per.status === "AKTIF"
                            ? "bg-[#232327] text-white"
                            : per.status === "TUTUP"
                              ? "bg-[#d6d6dc] text-[#595666]"
                              : "bg-[#fff3b8] text-[#232327]"
                        }`}
                      >
                        {per.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === "pegawai" && (
              <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] space-y-4">
                <h3 className="text-sm font-extrabold text-[#232327]">Pegawai, Peran &amp; Mutasi</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {[
                    { nama: "Rina Kusuma, S.Kom", nip: "199004122015032001", status: "PNS · III/c", role: "Pegawai", opd: "Dinas Kesehatan" },
                    { nama: "Ahmad Rizal, A.Md.Kep", nip: "199608142024021003", status: "PPPK · II/c", role: "Pegawai", opd: "Dinas Kesehatan" },
                    { nama: "Dewi Anggraini, S.AP", nip: "198506102011012008", status: "PNS · III/c", role: "Admin Umpeg OPD", opd: "Dinas Kesehatan" },
                    { nama: "Drs. Wahyu Pratama, M.AP", nip: "199001012020011001", status: "PNS · IV/b", role: "Superadmin BKPSDM", opd: "BKPSDM" },
                  ].map((emp) => (
                    <div key={emp.nip} className="rounded-2xl bg-[#f1f1f3] p-4 space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className="font-extrabold text-[#232327]">{emp.nama}</div>
                          <div className="text-[11px] text-[#5e5e66] tabular-nums">
                            {emp.nip} · {emp.status} · {emp.opd}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#232327] shrink-0">
                          {emp.role}
                        </span>
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => pushToast("Mutasi unit kerja", emp.nama, "info")}
                          className="px-3 py-1 rounded-full bg-white border border-[#d6d6dc] text-[11px] font-bold"
                        >
                          Mutasi OPD
                        </button>
                        <button
                          type="button"
                          onClick={() => pushToast("Kata sandi disetel ulang", emp.nama)}
                          className="px-3 py-1 rounded-full bg-[#232327] text-white text-[11px] font-bold"
                        >
                          Reset Sandi
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === "binaan" && (
              <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] space-y-3">
                <h3 className="text-sm font-extrabold text-[#232327]">Pemetaan OPD Binaan</h3>
                <div className="space-y-2 text-xs">
                  {OPD_SAMPLE_LIST.map((opd) => (
                    <div key={opd.id} className="rounded-xl bg-[#f1f1f3] p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <strong className="text-[#232327]">{opd.nama}</strong>
                        <div className="text-[11px] text-[#5e5e66]">Penanggung jawab: {opd.binaanBy}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => pushToast("Penugasan diperbarui", opd.kode)}
                        className="px-3 py-1.5 rounded-full bg-white border border-[#d6d6dc] font-bold text-[11px]"
                      >
                        Ubah
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === "vault_taxonomy" && (
              <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] space-y-3">
                <h3 className="text-sm font-extrabold text-[#232327]">Jenis &amp; Format Nama Dokumen</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {[
                    { kode: "SK_CPNS", label: "SK Pengangkatan CPNS", behavior: "Sekali unggah", format: "SK_CPNS_{NIP}.pdf" },
                    { kode: "SK_KP_TERAKHIR", label: "SK Kenaikan Pangkat", behavior: "Kronologis", format: "SK_KP_{NIP}.pdf" },
                    { kode: "SKP_TAHUNAN", label: "SKP e-Kinerja Tahunan", behavior: "Per tahun", format: "SKP_{TAHUN}_{NIP}.pdf" },
                    { kode: "SS_MYASN", label: "Tangkapan Layar MyASN", behavior: "Per periode", format: "SS_MYASN_{NIP}.png" },
                  ].map((dt) => (
                    <div key={dt.kode} className="rounded-2xl bg-[#f1f1f3] p-3.5 space-y-1">
                      <div className="flex justify-between gap-2">
                        <strong className="text-[#232327]">{dt.label}</strong>
                        <span className="px-2 py-0.5 rounded-full bg-[#fff3b8] text-[10px] font-bold">
                          {dt.behavior}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5e5e66]">
                        Format: <code>{dt.format}</code>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(activeSection === "notif_logs" || activeSection === "audit_pdp") && (
              <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] space-y-3">
                <h3 className="text-sm font-extrabold text-[#232327]">
                  {activeSection === "notif_logs" ? "Log Notifikasi WhatsApp & Email" : "Log Akses Dokumen"}
                </h3>
                <div className="space-y-2.5 text-xs">
                  {activeSection === "notif_logs"
                    ? notifications.map((n) => (
                        <div key={n.id} className="rounded-xl bg-[#f1f1f3] p-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-[#232327]">{n.subject}</div>
                            <div className="text-[11px] text-[#5e5e66]">
                              {n.recipient_name} · {n.channel} · {n.timestamp}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                n.status === "FAILED"
                                  ? "bg-[#fbdcd5] text-[#8a2413]"
                                  : "bg-[#e6e6ea] text-[#232327]"
                              }`}
                            >
                              {n.status === "FAILED" ? "Gagal" : "Terkirim"}
                            </span>
                            {n.status === "FAILED" && (
                              <button
                                type="button"
                                onClick={() => {
                                  retryNotification(n.id);
                                  pushToast("Dikirim ulang via email", n.recipient_name);
                                }}
                                className="px-3 py-1 rounded-full bg-[#232327] text-white text-[11px] font-bold inline-flex items-center gap-1"
                              >
                                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                                <span>Kirim Ulang</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    : auditLogs.map((log) => (
                        <div key={log.id} className="rounded-xl bg-[#f1f1f3] p-3.5 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#232327]">{log.document_name}</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#fff3b8] text-[10px] font-bold shrink-0">
                              {log.action}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#5e5e66]">
                            {log.actor_role} · IP {log.ip_address} · {log.timestamp}
                          </div>
                        </div>
                      ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Add Rule Modal */}
      <dialog
        ref={addRuleDialogRef}
        aria-labelledby="dlg-add-rule-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,460px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 border-b border-[#e0e0e5] flex items-center justify-between">
          <h2 id="dlg-add-rule-title" className="text-base font-extrabold text-[#232327]">
            Tambah Aturan Syarat KP
          </h2>
          <form method="dialog">
            <button type="submit" className="px-3.5 py-1.5 rounded-full bg-[#f1f1f3] text-xs font-bold">
              Batal
            </button>
          </form>
        </div>

        <form onSubmit={handleSaveNewRule} className="p-5 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rule-jenis" className="block font-bold text-[#232327] mb-1">
                Jalur KP
              </label>
              <select
                id="rule-jenis"
                value={ruleJenis}
                onChange={(e) => setRuleJenis(e.target.value)}
                className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 font-semibold"
              >
                <option value="REGULER">REGULER</option>
                <option value="STRUKTURAL">STRUKTURAL</option>
                <option value="FUNGSIONAL">FUNGSIONAL</option>
                <option value="PENYESUAIAN IJAZAH">PENYESUAIAN IJAZAH</option>
                <option value="TUGAS BELAJAR">TUGAS BELAJAR</option>
              </select>
            </div>
            <div>
              <label htmlFor="rule-ctx" className="block font-bold text-[#232327] mb-1">
                Kondisi
              </label>
              <select
                id="rule-ctx"
                value={ruleContext}
                onChange={(e) => setRuleContext(e.target.value)}
                className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 font-semibold"
              >
                <option value="Selalu Berlaku">Selalu Berlaku</option>
                <option value="Saat Naik Jenjang">Saat Naik Jenjang</option>
                <option value="Sedang Tugas Belajar">Sedang Tugas Belajar</option>
                <option value="Selesai Tugas Belajar">Selesai Tugas Belajar</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="rule-rank" className="block font-bold text-[#232327] mb-1">
              Target Pangkat / Golongan
            </label>
            <input
              id="rule-rank"
              type="text"
              value={ruleTargetRank}
              onChange={(e) => setRuleTargetRank(e.target.value)}
              className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rule-group" className="block font-bold text-[#232327] mb-1">
                Kelompok Aturan
              </label>
              <select
                id="rule-group"
                value={ruleGroup}
                onChange={(e) => setRuleGroup(e.target.value)}
                className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 font-semibold"
              >
                <option value="Wajib Semua (AND)">Wajib Semua (AND)</option>
                <option value="Pilih Salah Satu (OR)">Pilih Salah Satu (OR)</option>
              </select>
            </div>
            <div>
              <label htmlFor="rule-cnt" className="block font-bold text-[#232327] mb-1">
                Jumlah Minimum
              </label>
              <input
                id="rule-cnt"
                type="number"
                min={1}
                value={ruleCount}
                onChange={(e) => setRuleCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 font-semibold"
              />
            </div>
          </div>

          <div>
            <label htmlFor="rule-docs" className="block font-bold text-[#232327] mb-1">
              Berkas Persyaratan
            </label>
            <input
              id="rule-docs"
              type="text"
              value={ruleDocs}
              onChange={(e) => setRuleDocs(e.target.value)}
              className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 font-semibold"
            />
          </div>

          <button type="submit" className="w-full py-2.5 rounded-full bg-[#232327] text-white font-bold">
            Simpan Aturan
          </button>
        </form>
      </dialog>
    </AppShell>
  );
}
