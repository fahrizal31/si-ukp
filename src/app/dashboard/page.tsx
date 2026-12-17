"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeaderBar } from "@/components/PageHeaderBar";
import { useDemoSession } from "@/lib/demo-session";
import {
  formatProposalStatus,
  formatRoleLabel,
  getPersonInitials,
  getPersonalVaultDocs,
} from "@/lib/mock-data";

export default function DashboardPage() {
  const router = useRouter();
  const { user, vaultDocs, proposals, openWelcomeFlow } = useDemoSession();

  const isPns = user.status_kepegawaian === "PNS";
  const isUmpeg = user.role === "ADMIN_UMPEG";
  const isBkpsdm = user.role === "SUPERADMIN" || user.role === "VERIFIKATOR_BKPSDM";

  const firstName = user.nama_lengkap.split(",")[0].split(" ")[0] || user.nama_lengkap;

  const myBtsProposal = isPns
    ? proposals.find((p) => p.nip === user.nip && p.status === "BTS_BKN")
    : undefined;
  const myActiveProposal = isPns ? proposals.find((p) => p.nip === user.nip) : undefined;

  const personalVaultDocs = getPersonalVaultDocs(user, vaultDocs);
  const verifiedVaultCount = personalVaultDocs.filter(
    (d) => d.status_verifikasi === "VERIFIED_OFFICIAL" || d.status_verifikasi === "VERIFIED_UMPEG"
  ).length;
  const vaultPercent = Math.round(
    (verifiedVaultCount / Math.max(personalVaultDocs.length, 1)) * 100
  );
  const remainingPercent = Math.max(0, 100 - vaultPercent);

  const skpDocs = personalVaultDocs.filter(
    (d) =>
      d.category_label.toLowerCase().includes("skp") ||
      d.nama_doc.toLowerCase().includes("skp")
  );
  const skpVerifiedCount = skpDocs.filter(
    (d) => d.status_verifikasi === "VERIFIED_OFFICIAL" || d.status_verifikasi === "VERIFIED_UMPEG"
  ).length;
  const skpTotalDisplay = Math.max(skpDocs.length, 2);

  // Operator antrean (Umpeg / BKPSDM)
  const operatorMetrics = useMemo(() => {
    if (isUmpeg) {
      const myOpd = proposals.filter((p) => p.opd_id === user.opd_id && p.nip !== user.nip);
      const pending = myOpd.filter((p) => p.status === "SUBMITTED" || p.status === "REVISION").length;
      const approved = myOpd.filter((p) => p.status === "APPROVED_UMPEG").length;
      return {
        label: `Antrean ${user.nama_opd}`,
        pending,
        approved,
        href: "/umpeg",
        cta: "Buka Verifikasi Umpeg",
      };
    }
    if (isBkpsdm) {
      const ready = proposals.filter((p) => p.status === "READY_FOR_BKPSDM").length;
      const siasn = proposals.filter((p) => p.status === "PROSES_SIASN").length;
      const bts = proposals.filter((p) => p.status === "BTS_BKN").length;
      return {
        label: "Antrean BKPSDM",
        pending: ready,
        approved: siasn,
        bts,
        href: "/bkpsdm",
        cta: "Buka Antrean BKPSDM",
      };
    }
    return null;
  }, [isUmpeg, isBkpsdm, proposals, user.opd_id, user.nip, user.nama_opd]);

  const kpSteps = [
    { code: "DRAFT", label: "Draf" },
    { code: "SUBMITTED", label: "Umpeg" },
    { code: "APPROVED_UMPEG", label: "Surat" },
    { code: "READY_FOR_BKPSDM", label: "BKPSDM" },
    { code: "PROSES_SIASN", label: "SIASN" },
    { code: "SK_TERBIT", label: "SK" },
  ];

  const st = myActiveProposal?.status;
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

  // Hitung mundur tenggat persis seperti prototipe (15 Jan 2027, 15 Feb 2027, 18 Feb 2027)
  const countdownDates = useMemo(() => {
    const calcDaysLeft = (y: number, m: number, d: number) => {
      const now = new Date();
      return Math.max(
        0,
        Math.round((Date.UTC(y, m, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000)
      );
    };
    return [
      { label: "Usul periode Maret", date: "15 Jan 2027", days: calcDaysLeft(2027, 0, 15), color: "#c8503a" },
      { label: "Usul periode April", date: "15 Feb 2027", days: calcDaysLeft(2027, 1, 15), color: "#f7d530" },
      {
        label: myBtsProposal ? "Perbaikan berkas" : "Batas periode Mei",
        date: myBtsProposal?.bts_deadline_at ?? "18 Feb 2027",
        days: calcDaysLeft(2027, 1, 18),
        color: "#27272b",
      },
    ];
  }, [myBtsProposal]);

  const btsDaysLeft = countdownDates[2].days;

  // Mini bar chart mengikuti setiap dokumen di Brankas (persis template line 197)
  const docBars = useMemo(() => {
    const list = personalVaultDocs.slice(0, 9).reverse();
    return list.map((doc, i) => ({
      h: `${Math.min(48, 22 + i * 3)}px`,
      color:
        doc.status_verifikasi === "REJECTED"
          ? "#c8503a"
          : doc.status_verifikasi === "UNVERIFIED"
            ? "#f7d530"
            : "#27272b",
    }));
  }, [personalVaultDocs]);

  // 3 Dokumen terkini untuk kartu Dokumen terkini (persis template line 115-118)
  const recentDocs = personalVaultDocs.slice(0, 3);

  // 3 item Antrean tindakan untuk kartu gelap #232327 (persis template line 119)
  const actionQueue = useMemo(() => {
    if (isUmpeg && operatorMetrics) {
      return [
        { i: 1, n: `Periksa ${operatorMetrics.pending} usulan OPD`, d: "Menunggu verifikasi Umpeg", href: "/umpeg" },
        { i: 2, n: `Siapkan surat pengantar`, d: `${operatorMetrics.approved} usulan disetujui`, href: "/umpeg?tab=pengantar" },
        { i: 3, n: "Cek Brankas Pribadi", d: `${verifiedVaultCount} dari ${personalVaultDocs.length} sah`, href: "/vault" },
      ];
    }
    if (isBkpsdm && operatorMetrics) {
      return [
        { i: 1, n: `Verifikasi ${operatorMetrics.pending} berkas OPD`, d: "Siap pemeriksaan BKPSDM", href: "/bkpsdm" },
        { i: 2, n: `Pantau ${operatorMetrics.bts ?? 0} revisi BTS`, d: "Menunggu perbaikan pengusul", href: "/bkpsdm" },
        { i: 3, n: "Pengaturan Periode KP", d: "Jadwal & audit sistem", href: "/admin" },
      ];
    }
    if (!isPns) {
      return [
        { i: 1, n: "Unggah SK PPPK & Kontrak", d: "Lengkapi arsip wajib", href: "/vault" },
        { i: 2, n: "Pantau SKP Tahunan", d: "Evaluasi kinerja PPPK", href: "/vault?cat=yearly" },
        { i: 3, n: "Cek Profil Pegawai", d: "Pastikan data unit kerja sesuai", href: "/onboarding" },
      ];
    }
    if (myBtsProposal) {
      return [
        { i: 1, n: "Unggah profil MyASN", d: `Batas ${myBtsProposal.bts_deadline_at ?? "18 Feb 2027"}`, href: "/kp?tab=bts" },
        { i: 2, n: "Perbaiki PAK Konversi", d: "Ditandai perlu perbaikan", href: "/vault" },
        { i: 3, n: "Pantau SKP 2025", d: "Menunggu verifikasi", href: "/vault?cat=yearly" },
      ];
    }
    return [
      { i: 1, n: "Lanjutkan Usul KP", d: myActiveProposal ? myActiveProposal.periode_label : "Pilih periode & jalur", href: "/kp" },
      { i: 2, n: "Cek Brankas Dokumen", d: `${verifiedVaultCount} dari ${personalVaultDocs.length} dokumen sah`, href: "/vault" },
      { i: 3, n: "Periksa Profil Pegawai", d: `Gol. ${user.current_rank?.kode_golongan ?? "-"}`, href: "/onboarding" },
    ];
  }, [
    isUmpeg,
    isBkpsdm,
    isPns,
    operatorMetrics,
    verifiedVaultCount,
    personalVaultDocs.length,
    myBtsProposal,
    myActiveProposal,
    user.current_rank?.kode_golongan,
  ]);

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title={`Halo, ${firstName}!`}
        subtitle={
          isPns
            ? "Pantau kenaikan pangkat dan arsip kepegawaian Anda"
            : isUmpeg
              ? `Pantau usulan kenaikan pangkat ${user.nama_opd} dan arsip kepegawaian`
              : isBkpsdm
                ? "Pantau antrean verifikasi lintas OPD dan integrasi SIASN"
                : "Pantau arsip kepegawaian PPPK dan profil Anda"
        }
      />

      <div className="flex flex-col gap-4 pb-6 cq-panel">
        {/* ROW 1 — 4 KPI Cards (Responsif Ponsel -> Tablet -> Desktop -> iMac) */}
        <div className="fluid-kpi-row">
          <button
            type="button"
            onClick={() => router.push("/vault")}
            className="min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] flex items-center justify-between gap-3 text-left transition hover:brightness-95 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(35,35,39,0.12)]"
          >
            <span>
              <span className="block text-[13px] text-[#5e5e66]">Dokumen terverifikasi</span>
              <strong className="block mt-1.5 text-[24px] font-bold leading-tight tabular-nums">
                {verifiedVaultCount} dari {personalVaultDocs.length}
              </strong>
            </span>
            <span aria-hidden="true" className="flex items-end gap-1 h-12 shrink-0">
              {docBars.map((b, idx) => (
                <span
                  key={idx}
                  className="w-[6px] rounded-[6px]"
                  style={{ height: b.h, backgroundColor: b.color }}
                />
              ))}
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push(operatorMetrics ? operatorMetrics.href : isPns ? "/kp" : "/vault")}
            className="min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] flex items-center justify-between gap-3 text-left transition hover:brightness-95 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(35,35,39,0.12)]"
          >
            <span>
              <span className="block text-[13px] text-[#5e5e66]">
                {operatorMetrics ? operatorMetrics.label : isPns ? "Kelengkapan usul KP" : "Kelengkapan Brankas"}
              </span>
              <strong className="block mt-1.5 text-[24px] font-bold leading-tight tabular-nums">
                {operatorMetrics ? `${operatorMetrics.pending} usul` : `${vaultPercent}%`}
              </strong>
            </span>
            <span className="text-[13px] font-bold px-3 py-1.5 rounded-full bg-[#ececef] text-[#232327] shrink-0">
              {operatorMetrics
                ? "Menunggu"
                : myActiveProposal
                  ? formatProposalStatus(myActiveProposal.status)
                  : "Draf"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/vault?cat=yearly")}
            className="min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] flex items-center justify-between gap-3 text-left transition hover:brightness-95 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(35,35,39,0.12)]"
          >
            <span>
              <span className="block text-[13px] text-[#5e5e66]">SKP terverifikasi</span>
              <strong className="block mt-1.5 text-[24px] font-bold leading-tight tabular-nums">
                {skpVerifiedCount} dari {skpTotalDisplay}
              </strong>
            </span>
            <span
              className={`text-[13px] font-bold px-3 py-1.5 rounded-full shrink-0 ${
                skpVerifiedCount >= skpTotalDisplay
                  ? "bg-[#e6e6ea] text-[#27272b]"
                  : "bg-[#fff3b8] text-[#6b4a00]"
              }`}
            >
              {skpVerifiedCount >= skpTotalDisplay ? "Lengkap" : "2025 menunggu"}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              router.push(
                myBtsProposal
                  ? "/kp?tab=bts"
                  : operatorMetrics
                    ? operatorMetrics.href
                    : isPns
                      ? "/kp"
                      : "/vault"
              )
            }
            className="min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-[#f7d530] text-[#232327] flex items-center justify-between gap-3 text-left transition hover:brightness-95 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(35,35,39,0.12)]"
          >
            <span>
              <span className="block text-[13px] text-[#232327]">
                {myBtsProposal
                  ? "Sisa waktu perbaikan"
                  : operatorMetrics
                    ? "Siap tindak lanjut"
                    : isPns
                      ? "Periode usul berikutnya"
                      : "Status kepegawaian"}
              </span>
              <strong className="block mt-1.5 text-[24px] font-bold leading-tight tabular-nums">
                {myBtsProposal
                  ? `${btsDaysLeft} hari`
                  : operatorMetrics
                    ? `${operatorMetrics.approved} usulan`
                    : isPns
                      ? "1 Apr 2027"
                      : "PPPK Aktif"}
              </strong>
            </span>
            <span className="text-[13px] tabular-nums shrink-0">
              {myBtsProposal?.bts_deadline_at ?? "18 Feb 2027"}
            </span>
          </button>
        </div>

        {/* ROW 2 — Usulan Periode (6 cols) + Kesiapan Berkas SVG (3 cols) + Profil Card (3 cols) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
          <section className="md:col-span-2 xl:col-span-6 min-w-0 bg-white rounded-[20px] p-5 sm:p-[22px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-bold text-[#232327]">
                {isPns
                  ? myActiveProposal
                    ? `Usulan ${myActiveProposal.periode_label}`
                    : "Usulan 1 April 2027"
                  : "Arsip Digital PPPK"}
              </h2>
              <button
                type="button"
                onClick={() => openWelcomeFlow()}
                className="bento-btn bg-[#ececef] text-[#232327]"
              >
                Lihat alur
              </button>
            </div>
            <p className="mt-1.5 mb-[26px] text-[13px] text-[#5e5e66]">
              {isPns
                ? "Batas pengajuan 15 Februari 2027"
                : "Kelengkapan SK pengangkatan, kontrak kerja, dan SKP tahunan"}
            </p>

            {isPns ? (
              <>
                <ol className="grid grid-cols-3 sm:grid-cols-6 gap-y-4 sm:gap-y-0 list-none m-0 p-0">
                  {kpSteps.map((step, idx) => {
                    const isError = (st === "BTS_BKN" || st === "TMS") && idx === 4;
                    const active = myActiveProposal ? idx <= stageIndex : idx === 0;
                    const dotColor = isError
                      ? "#c8503a"
                      : active
                        ? "#27272b"
                        : "#ececef";
                    return (
                      <li
                        key={step.code}
                        className="flex flex-col items-center gap-2.5 text-[13px] font-bold text-[#232327]"
                      >
                        <span className="self-stretch flex justify-center bento-step-line">
                          <span
                            className="w-[22px] h-[22px] rounded-full bg-white border-[5px]"
                            style={{ borderColor: dotColor }}
                          />
                        </span>
                        <span>{step.label}</span>
                      </li>
                    );
                  })}
                </ol>

                <div className="mt-[22px] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {countdownDates.map((d) => (
                    <div
                      key={d.label}
                      className="pt-2.5 border-t-4"
                      style={{ borderColor: d.color }}
                    >
                      <div className="text-[24px] font-bold text-[#232327] tabular-nums leading-tight">
                        {d.days} hari
                      </div>
                      <div className="mt-0.5 text-[13px] text-[#5e5e66] leading-snug">
                        {d.label}
                        <br />
                        <span className="tabular-nums">{d.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-[14px] bg-[#f7f7f8] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                <div>
                  <div className="text-[#5e5e66]">Unit Kerja</div>
                  <div className="font-bold text-[#232327] mt-0.5">{user.nama_opd}</div>
                </div>
                <div>
                  <div className="text-[#5e5e66]">Golongan / Jabatan</div>
                  <div className="font-bold text-[#232327] mt-0.5">
                    {user.current_rank?.kode_golongan ?? "-"} · {user.nama_jabatan}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-[18px] px-4 py-3.5 rounded-[14px] bg-[#f7f7f8] flex flex-wrap items-center justify-between gap-2.5 text-[14px]">
              <span className="text-[#232327]">
                {myBtsProposal
                  ? "Selesaikan berkas BTS sebelum dikirim ke Umpeg."
                  : isPns
                    ? "Siapkan dokumen Brankas dan lanjutkan pengajuan usulan KP."
                    : "Buka Brankas untuk melengkapi atau memperbarui berkas PPPK."}
              </span>
              <button
                type="button"
                onClick={() =>
                  router.push(
                    operatorMetrics
                      ? operatorMetrics.href
                      : myBtsProposal
                        ? "/kp"
                        : isPns
                          ? "/kp"
                          : "/vault"
                  )
                }
                className="bento-btn bg-[#27272b] text-white"
              >
                {operatorMetrics ? operatorMetrics.cta : isPns ? "Lanjutkan usulan" : "Buka Brankas"}
              </button>
            </div>
          </section>

          {/* Card 2B: Kesiapan Berkas SVG Gauge */}
          <section className="xl:col-span-3 min-w-0 bg-white rounded-[20px] p-5 sm:p-[22px] flex flex-col items-center justify-between text-center gap-3">
            <h2 className="m-0 text-[18px] font-bold text-[#232327] self-start">
              Kesiapan berkas
            </h2>
            <svg
              role="img"
              aria-label={`Kelengkapan ${vaultPercent} persen`}
              viewBox="0 0 200 115"
              className="w-full max-w-[220px]"
            >
              <path
                d="M20 100 A80 80 0 0 1 180 100"
                fill="none"
                stroke="#e4e4e8"
                strokeWidth="26"
              />
              <path
                d="M20 100 A80 80 0 0 1 180 100"
                fill="none"
                stroke="#f7d530"
                strokeWidth="26"
                pathLength={100}
                strokeDasharray={`${vaultPercent} 100`}
              />
              <text
                x="100"
                y="100"
                textAnchor="middle"
                fontSize="32"
                fontWeight="700"
                fill="#232327"
              >
                {vaultPercent}%
              </text>
            </svg>
            <p className="m-0 text-[13px] text-[#5e5e66]">
              {remainingPercent > 0
                ? `Sisa ${remainingPercent}% perlu dilengkapi sebelum usulan dikirim.`
                : "Seluruh berkas Brankas telah terverifikasi."}
            </p>
          </section>

          {/* Card 2C: Profil Ringkas (72x72 #fbe57a, 20px bold values) */}
          <section className="xl:col-span-3 min-w-0 bg-white rounded-[20px] p-5 sm:p-[22px] flex flex-col items-center text-center gap-1.5">
            <div
              aria-hidden="true"
              className="w-[72px] h-[72px] rounded-full bg-[#fbe57a] text-[#232327] flex items-center justify-center font-bold text-[22px]"
            >
              {getPersonInitials(user.nama_lengkap)}
            </div>
            <h2 className="mt-2 mb-0 text-[18px] font-bold text-[#232327]">
              {user.nama_lengkap}
            </h2>
            <span className="text-[13px] text-[#5e5e66]">
              {user.nama_jabatan || formatRoleLabel(user.role)}
            </span>

            <dl className="my-3.5 self-stretch grid grid-cols-3">
              <div>
                <dt className="text-[13px] text-[#5e5e66]">Golongan</dt>
                <dd className="mt-1 text-[20px] font-bold text-[#232327]">
                  {user.current_rank?.kode_golongan ?? "-"}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#5e5e66]">Pendidikan</dt>
                <dd className="mt-1 text-[20px] font-bold text-[#232327]">
                  {user.education_level?.kode_pendidikan ?? "-"}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#5e5e66]">TMT</dt>
                <dd className="mt-1 text-[20px] font-bold text-[#232327] tabular-nums">
                  {user.tmt_pangkat_terakhir ? user.tmt_pangkat_terakhir.slice(0, 4) : "-"}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => router.push("/onboarding")}
              className="bento-btn bg-[#ececef] text-[#232327] self-stretch mt-auto"
            >
              Lihat profil
            </button>
          </section>
        </div>

        {/* ROW 3 — Perbaikan Berkas BKN + Stacked Tray (6 cols) + Dokumen Terkini (3 cols) + Antrean Tindakan (3 cols) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
          {/* Card 3A: Two-Column Split inside White Bento Card */}
          <section className="md:col-span-2 xl:col-span-6 min-w-0 bg-white rounded-[20px] p-5 sm:p-[22px] flex flex-col sm:flex-row gap-5 items-stretch sm:items-center">
            <div className="flex-[1_1_220px]">
              <h2 className="m-0 text-[18px] font-bold text-[#232327]">
                {operatorMetrics
                  ? operatorMetrics.label
                  : myBtsProposal
                    ? "Perbaikan berkas BKN"
                    : "Kesiapan usulan & arsip"}
              </h2>
              <p className="mt-2.5 mb-[18px] text-[14px] leading-[1.55] text-[#5e5e66]">
                {operatorMetrics
                  ? `${operatorMetrics.pending} berkas menunggu pemeriksaan dan ${operatorMetrics.approved} usulan siap proses berjenjang.`
                  : myBtsProposal
                    ? myBtsProposal.bts_note ||
                      "Tangkapan layar profil MyASN masih menampilkan TMT lama. Unggah versi terbaru."
                    : "Pastikan dokumen Brankas terverifikasi agar pengajuan KP berjalan lancar."}
              </p>
              <button
                type="button"
                onClick={() =>
                  router.push(
                    operatorMetrics
                      ? operatorMetrics.href
                      : myBtsProposal
                        ? "/kp?tab=bts"
                        : isPns
                          ? "/kp"
                          : "/vault"
                  )
                }
                className="bento-btn bg-[#27272b] text-white"
              >
                {operatorMetrics
                  ? operatorMetrics.cta
                  : myBtsProposal
                    ? "Unggah perbaikan"
                    : isPns
                      ? "Buka Usul KP"
                      : "Kelola Brankas"}
              </button>
            </div>

            {/* Right Recessed #ececef Tray with 3 Stacked Layered Cards */}
            <div
              aria-hidden="true"
              className="flex-1 min-w-0 sm:min-w-[230px] bg-[#ececef] rounded-[16px] px-4 sm:px-[26px] py-5 sm:py-[22px] flex flex-col"
            >
              <div className="px-3.5 sm:px-4 py-3 rounded-[12px] bg-[#fbe57a] text-[13px] font-bold text-[#232327] mx-3 sm:mx-[18px] -mb-1.5 truncate">
                {personalVaultDocs[3]?.nama_doc ?? "SK KP III/c"} · terverifikasi
              </div>
              <div className="relative px-3.5 sm:px-4 py-3 rounded-[12px] bg-[#f7d530] text-[13px] font-bold text-[#232327] mx-1.5 sm:mx-[9px] -mb-1.5 truncate">
                {personalVaultDocs[1]?.nama_doc ?? "SKP 2025"} · menunggu
              </div>
              <div className="relative px-3.5 sm:px-4 pt-4 pb-6 rounded-[12px] bg-[#232327] text-white text-[14px] font-bold">
                {personalVaultDocs[0]?.nama_doc ?? "PAK Konversi Fungsional"}
                <br />
                <span className="font-normal text-[13px] text-white/90">
                  {myBtsProposal ? "Perlu perbaikan" : "Prioritas dokumen"}
                </span>
              </div>
            </div>
          </section>

          {/* Card 3B: Dokumen Terkini (3 items with left 4px bar + badge BELOW title) */}
          <section className="xl:col-span-3 min-w-0 bg-white rounded-[20px] p-5 sm:p-[22px] flex flex-col">
            <h2 className="m-0 mb-3 text-[18px] font-bold text-[#232327]">Dokumen terkini</h2>

            <div className="flex-1">
              {recentDocs.map((doc) => {
                const isVerified =
                  doc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                  doc.status_verifikasi === "VERIFIED_UMPEG";
                const isRejected = doc.status_verifikasi === "REJECTED";
                const badgeText = isRejected
                  ? "Perlu Perbaikan"
                  : doc.status_verifikasi === "VERIFIED_OFFICIAL"
                    ? "Sah BKN"
                    : doc.status_verifikasi === "VERIFIED_UMPEG"
                      ? "Terverifikasi Umpeg"
                      : "Menunggu Verifikasi";
                const badgeStyle = isRejected
                  ? { backgroundColor: "#fbdcd5", color: "#8a2413" }
                  : isVerified
                    ? { backgroundColor: "#e6e6ea", color: "#27272b" }
                    : { backgroundColor: "#fff3b8", color: "#6b4a00" };

                return (
                  <div
                    key={doc.id}
                    onClick={() => router.push(`/vault?doc=${encodeURIComponent(doc.id)}`)}
                    className="flex gap-3 mt-3.5 cursor-pointer group"
                  >
                    <span aria-hidden="true" className="w-1 rounded-[4px] bg-[#27272b] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-[#232327] group-hover:underline truncate">
                        {doc.nama_doc}
                      </div>
                      <span
                        style={badgeStyle}
                        className="inline-block mt-1.5 text-[12px] font-bold px-[9px] py-[3px] rounded-full"
                      >
                        {badgeText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => router.push("/vault")}
              className="bento-btn bg-[#ececef] text-[#232327] w-full mt-[18px]"
            >
              Semua dokumen
            </button>
          </section>

          {/* Card 3C: Antrean Tindakan (#232327 Dark Card, #f7d530 index, #34343a rows) */}
          <section className="xl:col-span-3 min-w-0 bg-[#232327] text-white rounded-[20px] p-5 sm:p-[22px]">
            <h2 className="m-0 text-[18px] font-bold text-white">Antrean tindakan</h2>
            <p className="mt-1 mb-1.5 text-[13px] text-[#c9c9d0]">Urut dari yang paling mendesak</p>

            <div>
              {actionQueue.map((item) => (
                <button
                  key={item.i}
                  type="button"
                  onClick={() => router.push(item.href)}
                  className="flex gap-3 w-full mt-2.5 p-3 rounded-[14px] bg-[#34343a] text-white text-left hover:brightness-95 transition"
                >
                  <strong className="text-[22px] leading-none text-[#f7d530] tabular-nums shrink-0">
                    {item.i}
                  </strong>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold leading-snug">{item.n}</span>
                    <span className="block mt-0.5 text-[12px] text-[#c9c9d0]">{item.d}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
