"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FilePlus2,
  FolderOpen,
  UserCheck,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  ShieldCheck,
  Settings,
  Eye,
  Pencil,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoSession } from "@/lib/demo-session";
import {
  formatProposalStatus,
  formatRoleLabel,
  getPersonInitials,
  getPersonalVaultDocs,
} from "@/lib/mock-data";
import { runSmoothTransition } from "@/lib/view-transition";

export default function DashboardPage() {
  const router = useRouter();
  const { user, vaultDocs, proposals } = useDemoSession();
  const [showProfileDetail, setShowProfileDetail] = useState(false);
  const detailPaneRef = useRef<HTMLElement>(null);

  const isPns = user.status_kepegawaian === "PNS";
  const isStruktural = user.jenis_jabatan === "STRUKTURAL";
  const myBtsProposal = isPns
    ? proposals.find((p) => p.nip === user.nip && p.status === "BTS_BKN")
    : undefined;
  const myActiveProposal = isPns ? proposals.find((p) => p.nip === user.nip) : undefined;

  const personalVaultDocs = getPersonalVaultDocs(user, vaultDocs);
  const verifiedVaultCount = personalVaultDocs.filter(
    (d) => d.status_verifikasi === "VERIFIED_OFFICIAL" || d.status_verifikasi === "VERIFIED_UMPEG",
  ).length;
  const vaultPercent = Math.round((verifiedVaultCount / Math.max(personalVaultDocs.length, 1)) * 100);

  const operatorSummary = (() => {
    if (user.role === "ADMIN_UMPEG") {
      const myOpd = proposals.filter((p) => p.opd_id === user.opd_id && p.nip !== user.nip);
      const pending = myOpd.filter((p) => p.status === "SUBMITTED" || p.status === "REVISION").length;
      const ready = myOpd.filter((p) => p.status === "APPROVED_UMPEG").length;
      return {
        label: `Antrean ${user.nama_opd}`,
        title: `${pending} Perlu Cek · ${ready} Siap Pengantar`,
        href: "/umpeg",
        cta: "Buka Ruang Umpeg",
        pastel: "#ebe1fc",
      };
    }
    if (user.role === "SUPERADMIN" || user.role === "VERIFIKATOR_BKPSDM") {
      const bts = proposals.filter((p) => p.status === "BTS_BKN").length;
      const ready = proposals.filter((p) => p.status === "READY_FOR_BKPSDM").length;
      return {
        label: "Antrean BKPSDM",
        title: `${ready} Siap Diperiksa · ${bts} Revisi BTS`,
        href: "/bkpsdm",
        cta: "Buka Antrean BKPSDM",
        pastel: "#fdebd2",
      };
    }
    return null;
  })();

  const serviceTiles = isPns
    ? [
        { id: "kp", label: "Usul KP", icon: <FilePlus2 className="w-5 h-5" />, href: "/kp", primary: true },
        {
          id: "bts",
          label: myBtsProposal ? "Revisi BTS" : "Pantau Usulan",
          icon: <AlertTriangle className="w-5 h-5" />,
          href: myBtsProposal ? "/kp?tab=bts" : "/kp",
        },
        { id: "vault", label: "Brankas", icon: <FolderOpen className="w-5 h-5" />, href: "/vault" },
        { id: "skp", label: "SKP Tahunan", icon: <FileText className="w-5 h-5" />, href: "/vault" },
        { id: "syarat", label: "Cek Syarat", icon: <CheckCircle2 className="w-5 h-5" />, href: "/kp" },
        { id: "profil", label: "Profil", icon: <UserCheck className="w-5 h-5" />, href: "/onboarding" },
      ]
    : [
        { id: "vault", label: "Brankas", icon: <FolderOpen className="w-5 h-5" />, href: "/vault", primary: true },
        { id: "skp", label: "SKP Tahunan", icon: <FileText className="w-5 h-5" />, href: "/vault" },
        { id: "dasar", label: "SK & Ijazah", icon: <CheckCircle2 className="w-5 h-5" />, href: "/vault" },
        { id: "profil", label: "Profil", icon: <UserCheck className="w-5 h-5" />, href: "/onboarding" },
      ];

  const operatorTile =
    user.role === "ADMIN_UMPEG"
      ? { label: "Ruang Umpeg OPD", icon: <ClipboardCheck className="w-4 h-4" />, href: "/umpeg" }
      : user.role === "SUPERADMIN" || user.role === "VERIFIKATOR_BKPSDM"
        ? { label: "Pengaturan Sistem", icon: <Settings className="w-4 h-4" />, href: "/admin" }
        : null;

  const kpSteps = [
    { code: "DRAFT", label: "Draf" },
    { code: "SUBMITTED", label: "Umpeg" },
    { code: "APPROVED_UMPEG", label: "Surat" },
    { code: "READY_FOR_BKPSDM", label: "BKPSDM" },
    { code: "PROSES_SIASN", label: "SIASN" },
    { code: "SK_TERBIT", label: "SK" },
  ];

  return (
    <AppShell user={user}>
      {myBtsProposal && (
        <div
          role="alert"
          className="bg-[#ffe6eb] border-b border-[#f5b4c1] px-6 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#6b1027]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Perbaikan Berkas BKN · Periode {myBtsProposal.periode_label}</strong>
              <span className="ml-2">
                Batas: {myBtsProposal.bts_deadline_at} — {myBtsProposal.bts_note}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push("/kp?tab=bts")}
            className="px-4 py-1.5 rounded-full bg-[#93000a] hover:bg-[#720007] text-white text-xs font-bold shrink-0 transition"
          >
            Perbaiki Sekarang
          </button>
        </div>
      )}

      <div
        className={`grid grid-cols-1 ${
          showProfileDetail
            ? "xl:grid-cols-[minmax(0,1fr)_clamp(360px,28dvw,460px)] flex-1"
            : "lg:grid-cols-[clamp(310px,27dvw,420px)_minmax(0,1fr)] flex-1"
        }`}
      >
        {/* Kolom Layanan Kiri */}
        {!showProfileDetail && (
          <section
            style={{ viewTransitionName: "dashboard-master-panel" }}
            className="bg-white p-5 sm:p-7 2xl:p-8 border-b lg:border-b-0 lg:border-r border-[#f1f0f6] flex flex-col justify-between gap-5 wide-pane-reveal"
          >
            <div className="space-y-5">
              <div>
                <h1 className="fluid-h1 font-extrabold text-[#1e1b29]">Layanan ASN</h1>
                <p className="text-sm text-[#575468] mt-0.5">Pilih layanan sesuai kebutuhan.</p>
              </div>

              {!isPns && (
                <div className="rounded-2xl bg-[#d7eff5] px-4 py-3 text-sm text-[#22505a] leading-relaxed">
                  Akun <strong>{user.status_kepegawaian}</strong> difokuskan pada Brankas Arsip dan Profil Pegawai.
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {serviceTiles.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => router.push(tile.href)}
                    className="rounded-2xl p-4 bg-white border border-[#ecebf2] hover:border-[#1e1b29] hover:shadow-sm flex flex-col items-center justify-center gap-2.5 text-center min-h-[112px] transition group"
                  >
                    <span
                      className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
                        tile.primary
                          ? "bg-[#1e1b29] text-white"
                          : "bg-[#f6f6f9] group-hover:bg-[#1e1b29] text-[#1e1b29] group-hover:text-white"
                      }`}
                    >
                      {tile.icon}
                    </span>
                    <span className="text-[13px] font-extrabold text-[#1e1b29] leading-snug">{tile.label}</span>
                  </button>
                ))}

                {operatorTile && (
                  <button
                    type="button"
                    onClick={() => router.push(operatorTile.href)}
                    className="col-span-2 rounded-2xl px-4 py-3.5 bg-[#ebe1fc]/75 border border-[#d8c4f3] hover:border-[#1e1b29] flex items-center justify-between gap-3 text-left transition"
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-full bg-[#1e1b29] text-white flex items-center justify-center shrink-0">
                        {operatorTile.icon}
                      </span>
                      <span className="text-sm font-extrabold text-[#1e1b29]">{operatorTile.label}</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#1e1b29] shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {operatorSummary ? (
              <div
                style={{ backgroundColor: operatorSummary.pastel }}
                className="rounded-2xl p-4 space-y-2.5 border border-black/5"
              >
                <div className="text-xs font-bold text-[#4b4858]">{operatorSummary.label}</div>
                <div className="text-sm font-extrabold text-[#1e1b29]">{operatorSummary.title}</div>
                <button
                  type="button"
                  onClick={() => router.push(operatorSummary.href)}
                  className="w-full py-2.5 px-4 rounded-full bg-[#1e1b29] text-white text-sm font-bold flex items-center justify-center gap-1.5 hover:bg-[#312d42] transition"
                >
                  <span>{operatorSummary.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#f6f6f9] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-extrabold text-[#1e1b29]">Skor Brankas</div>
                  <div className="text-xs text-[#575468]">
                    {verifiedVaultCount} dari {personalVaultDocs.length} terverifikasi
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/vault")}
                  className="px-4 py-2.5 rounded-full bg-[#1e1b29] text-white text-xs font-bold shrink-0"
                >
                  Buka Brankas
                </button>
              </div>
            )}
          </section>
        )}

        {/* Kanvas Pastel Bento (Ringkasan Pegawai & Progres) */}
        <section
          style={{ viewTransitionName: "dashboard-bento-panel" }}
          className="bg-[#f6f6f9] fluid-pad flex flex-col gap-6 cq-panel"
        >
          <div className="wide-frame space-y-6">
          {/* Bento Grid Ringkasan */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
              <div>
                <h2 className="fluid-h2 font-extrabold text-[#1e1b29]">Ringkasan Pegawai</h2>
                <p className="text-xs sm:text-sm text-[#575468] mt-0.5">
                  {isPns ? "Data kepegawaian & kesiapan syarat KP." : "Data kepegawaian & status brankas."}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  runSmoothTransition(
                    () => setShowProfileDetail((prev) => !prev),
                    showProfileDetail ? undefined : detailPaneRef,
                  )
                }
                className="px-4 py-1.5 rounded-full bg-white border border-[#dfdde8] hover:border-[#1e1b29] text-xs font-bold text-[#1e1b29] inline-flex items-center gap-1.5 transition"
              >
                {showProfileDetail ? (
                  <>
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kembali Tampilan Layanan</span>
                  </>
                ) : (
                  <>
                    <span>Detail Profil</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 2xl:gap-4 auto-rows-[minmax(84px,auto)]">
              <button
                type="button"
                onClick={() => router.push("/vault")}
                className="rounded-2xl bg-[#fdebd2] p-3 flex flex-col items-center justify-center text-center hover:brightness-95 transition relative group"
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6d5b42] opacity-0 group-hover:opacity-100 absolute top-2.5 right-2.5 transition" />
                <span className="text-[11px] font-semibold text-[#6d5b42]">
                  {isPns ? "Golongan" : "SK PPPK"}
                </span>
                <span className="text-sm font-extrabold text-[#1e1b29] mt-0.5">
                  {user.current_rank?.kode_golongan ?? "-"}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  runSmoothTransition(() => setShowProfileDetail(true), detailPaneRef)
                }
                className="row-span-2 rounded-2xl bg-[#ffd4db] p-3.5 flex flex-col items-center justify-center text-center gap-1.5 hover:brightness-95 transition"
              >
                <span className="w-11 h-11 rounded-full bg-white text-[#1e1b29] font-extrabold text-sm flex items-center justify-center shadow-sm">
                  {getPersonInitials(user.nama_lengkap)}
                </span>
                <div className="text-xs font-extrabold text-[#1e1b29] line-clamp-2">
                  {user.nama_lengkap}
                </div>
                <div className="text-[11px] font-semibold text-[#5d3f44]">
                  {user.status_kepegawaian} · {user.is_profile_verified ? "Terverifikasi" : "Menunggu Umpeg"}
                </div>
              </button>

              <button
                type="button"
                onClick={() => router.push("/vault")}
                className="col-span-2 rounded-2xl bg-[#ebe1fc] px-4 py-3 flex items-center justify-center gap-3 hover:brightness-95 transition relative group"
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-[#4a4359] opacity-0 group-hover:opacity-100 absolute top-2.5 right-2.5 transition" />
                <FileText className="w-5 h-5 text-[#1e1b29] shrink-0" aria-hidden="true" />
                <div className="text-left">
                  <div className="text-xs sm:text-sm font-extrabold text-[#1e1b29]">
                    {isPns ? "SKP e-Kinerja 2 Tahun" : "SKP Tahunan"}
                  </div>
                  <div className="text-[11px] text-[#4a4359]">Arsip penilaian kinerja</div>
                </div>
              </button>

              <div className="rounded-2xl bg-[#d7eff5] p-3 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-[#2b5c67]">Pendidikan</span>
                <span className="text-sm font-extrabold text-[#1e1b29] mt-0.5">
                  {user.education_level?.kode_pendidikan ?? "-"}
                </span>
              </div>

              <div className="rounded-2xl bg-white p-3 flex flex-col items-center justify-center text-center border border-[#ecebf2]">
                <span className="text-[11px] font-semibold text-[#575468]">
                  {!isPns ? "Dokumen" : isStruktural ? "SK Lantik" : "PAK"}
                </span>
                <span className="text-xs font-extrabold text-[#1e1b29] mt-0.5">
                  {!isPns ? "Kontrak" : isStruktural ? "Struktural" : "Fungsional"}
                </span>
              </div>

              <div className="rounded-2xl bg-[#ffd4db]/65 p-3 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-[#6f4852]">
                  {isPns ? "MyASN" : "Profil"}
                </span>
                <span className="text-xs font-extrabold text-[#2c141a] mt-0.5">
                  {isPns ? "Siap" : user.is_profile_completed ? "Lengkap" : "Belum"}
                </span>
              </div>

              <div className="col-span-2 rounded-2xl bg-[#ebe1fc]/75 px-4 py-2.5 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-[#4a4359]">Jabatan</span>
                <span className="text-xs sm:text-sm font-extrabold text-[#1e1b29] line-clamp-1 mt-0.5">
                  {user.nama_jabatan || "-"}
                </span>
              </div>

              <div className="rounded-2xl bg-[#e6e6eb] p-3 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-[#4b4858]">
                  {isPns ? "Hukdis" : "Jenis"}
                </span>
                <span className="text-xs font-extrabold text-[#1e1b29] mt-0.5">
                  {isPns ? "Bersih" : user.jenis_jabatan ?? "Pelaksana"}
                </span>
              </div>

              <div className="rounded-2xl bg-[#fdebd2] p-3 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-[#6d5b42]">Unit Kerja</span>
                <span className="text-xs font-extrabold text-[#1e1b29] truncate max-w-full mt-0.5">
                  {user.nama_opd}
                </span>
              </div>
            </div>
          </div>

          {/* Kartu Ganda Status Bawah */}
          <div>
            <h2 className="fluid-h2 font-extrabold text-[#1e1b29] mb-4">
              {isPns ? "Status & Progres KP" : "Status & Kelengkapan Arsip"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 2xl:gap-6">
              <article className="bg-white rounded-[22px] p-5 border border-[#ecebf2] flex flex-col justify-between text-center gap-4">
                <div>
                  <div className="w-11 h-11 rounded-full bg-[#f5f5f8] text-[#1e1b29] flex items-center justify-center mx-auto mb-2.5">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#1e1b29]">{user.nama_opd}</h3>
                  <p className="text-xs text-[#575468] mt-0.5">{user.sub_unit_kerja || "Perangkat Daerah"}</p>

                  <div className="w-full rounded-xl bg-[#fde7ec] py-2.5 px-3 my-3.5">
                    <div className="text-xs sm:text-sm font-bold text-[#1e1b29]">
                      {user.is_profile_verified ? "Terverifikasi Umpeg" : "Menunggu Verifikasi"}
                    </div>
                    <div className="text-[11px] text-[#6f4852] mt-0.5">
                      {formatRoleLabel(user.role)} · {user.status_kepegawaian}
                    </div>
                  </div>

                  <div className="w-full grid grid-cols-2 gap-2.5 text-left">
                    <div className="rounded-xl bg-[#eaf6f8] px-3 py-2">
                      <div className="text-[11px] text-[#2b5c67] font-semibold">Golongan</div>
                      <div className="text-xs font-extrabold text-[#1e1b29] mt-0.5">
                        {user.current_rank?.kode_golongan ?? "-"}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#eaf6f8] px-3 py-2">
                      <div className="text-[11px] text-[#2b5c67] font-semibold">TMT Terakhir</div>
                      <div className="text-xs font-extrabold text-[#1e1b29] mt-0.5 tabular-nums">
                        {user.tmt_pangkat_terakhir ? user.tmt_pangkat_terakhir.slice(0, 10) : "-"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-2 border-t border-[#f3f3f6]">
                  <button
                    type="button"
                    onClick={() =>
                      runSmoothTransition(
                        () => setShowProfileDetail((v) => !v),
                        showProfileDetail ? undefined : detailPaneRef,
                      )
                    }
                    className="flex-1 py-2.5 px-3 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showProfileDetail ? "Tutup Detail" : "Detail"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/onboarding")}
                    className="flex-1 py-2.5 px-3 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ubah Profil</span>
                  </button>
                </div>
              </article>

              <article className="bg-white rounded-[22px] p-5 border border-[#ecebf2] flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#1e1b29]">
                      {isPns ? "Kelengkapan & Progres KP" : "Kelengkapan Brankas"}
                    </h3>
                    <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e1b29] text-xs font-extrabold shrink-0">
                      {vaultPercent}%
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#575468] mb-1.5">
                      <span>{verifiedVaultCount} dari {personalVaultDocs.length} berkas sah</span>
                      <button
                        type="button"
                        onClick={() => router.push("/vault")}
                        className="font-bold text-[#1e1b29] hover:underline"
                      >
                        Brankas →
                      </button>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#f0eff5] overflow-hidden">
                      <div className="h-full rounded-full bg-[#1e1b29]" style={{ width: `${vaultPercent}%` }} />
                    </div>
                  </div>

                  {isPns ? (
                    <div className="rounded-2xl bg-[#f6f6f9] p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <strong className="text-[#1e1b29]">
                          {myActiveProposal ? `Periode ${myActiveProposal.periode_label}` : "Belum Ada Usulan"}
                        </strong>
                        {myActiveProposal && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              myActiveProposal.status === "BTS_BKN"
                                ? "bg-[#ffe6eb] text-[#6b1027]"
                                : "bg-[#d7eff5] text-[#1e1b29]"
                            }`}
                          >
                            {formatProposalStatus(myActiveProposal.status)}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-6 gap-1.5 text-center">
                        {kpSteps.map((step, idx) => {
                          const st = myActiveProposal?.status;
                          const isErrorStep = (st === "BTS_BKN" || st === "TMS") && idx === 4;
                          const stageIndex =
                            st === "SK_TERBIT"
                              ? 5
                              : st === "PROSES_SIASN" || st === "BTS_BKN" || st === "TMS"
                                ? 4
                                : st === "READY_FOR_BKPSDM"
                                  ? 3
                                  : st === "APPROVED_UMPEG"
                                    ? 2
                                    : st === "SUBMITTED" || st === "REVISION"
                                      ? 1
                                      : 0;
                          const done = myActiveProposal ? idx <= stageIndex : false;
                          return (
                            <div key={step.code} className="space-y-1">
                              <div
                                className={`h-2 rounded-full ${
                                  isErrorStep
                                    ? "bg-[#e11d48]"
                                    : done
                                      ? "bg-[#1e1b29]"
                                      : "bg-[#dcdbe4]"
                                }`}
                              />
                              <span
                                className={`block text-[10px] font-bold ${
                                  isErrorStep ? "text-[#93000a]" : "text-[#4b4858]"
                                }`}
                              >
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-[#eaf6f8] p-3.5 text-xs text-[#246673]">
                      Simpan SK PPPK, kontrak, dan SKP tahunan di Brankas Dokumen.
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => router.push(isPns ? (myBtsProposal ? "/kp?tab=bts" : "/kp") : "/vault")}
                  className="w-full py-2.5 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs font-bold transition"
                >
                  {isPns ? (myBtsProposal ? "Perbaiki Berkas BTS" : "Kelola Usulan KP") : "Buka Brankas"}
                </button>
              </article>
            </div>
          </div>
          </div>
        </section>

        {/* Panel Detail Profil Samping (Muncul lembut saat kartu/tombol Detail diklik) */}
        {showProfileDetail && (
          <aside
            ref={detailPaneRef}
            tabIndex={-1}
            className="bg-white border-t xl:border-t-0 xl:border-l border-[#ecebf2] p-6 sm:p-7 flex flex-col justify-between gap-5 detail-pane-reveal focus:outline-none"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#1e1b29]">Detail Profil Kepegawaian</h2>
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setShowProfileDetail(false))}
                  className="px-3.5 py-1.5 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] text-xs font-bold"
                >
                  Tutup
                </button>
              </div>

              <div className="rounded-2xl bg-[#ffd4db] p-5 space-y-1">
                <div className="text-base font-extrabold text-[#1e1b29]">{user.nama_lengkap}</div>
                <div className="text-xs text-[#6f4852] tabular-nums font-semibold">
                  NIP {user.nip} · {formatRoleLabel(user.role)} ({user.status_kepegawaian})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-[#f6f6f9] p-4 rounded-2xl">
                <div>
                  <span className="text-[#575468] block">Pangkat / Golongan</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">
                    {user.current_rank?.kode_golongan ?? "-"}
                  </strong>
                </div>
                <div>
                  <span className="text-[#575468] block">Pendidikan</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">
                    {user.education_level?.kode_pendidikan ?? "-"}
                  </strong>
                </div>
                <div>
                  <span className="text-[#575468] block">Jenis Jabatan</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">{user.jenis_jabatan ?? "-"}</strong>
                </div>
                <div>
                  <span className="text-[#575468] block">Eselon</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">
                    {user.eselon?.kode_eselon ?? "Non-Eselon"}
                  </strong>
                </div>
                <div className="col-span-2 pt-2 border-t border-[#e5e4ec]">
                  <span className="text-[#575468] block">Jabatan &amp; Unit Kerja</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">
                    {user.nama_jabatan || "-"} · {user.nama_opd}
                  </strong>
                </div>
                <div>
                  <span className="text-[#575468] block">WhatsApp</span>
                  <strong className="text-[#1e1b29] mt-0.5 block tabular-nums">
                    {user.no_whatsapp || "-"}
                  </strong>
                </div>
                <div>
                  <span className="text-[#575468] block">Email</span>
                  <strong className="text-[#1e1b29] mt-0.5 block break-all">{user.email || "-"}</strong>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#ecebf2]">
              <button
                type="button"
                onClick={() => router.push("/onboarding")}
                className="w-full py-2.5 px-4 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
                <span>Ubah Data Profil</span>
              </button>
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setShowProfileDetail(false))}
                className="w-full py-2.5 px-4 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] text-xs font-bold"
              >
                Kembali ke Ringkasan
              </button>
            </div>
          </aside>
        )}
      </div>
    </AppShell>
  );
}
