"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Download,
  Eye,
  BadgeCheck,
  RefreshCw,
  Undo2,
  XCircle,
  UploadCloud,
  ChevronDown,
  Settings,
  Building2,
  ArrowLeft,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeaderBar } from "@/components/PageHeaderBar";
import { RbacGuard } from "@/components/RbacGuard";
import { PdfPreviewMock } from "@/components/PdfPreviewMock";
import { ProposalIntentSummaryCard } from "@/components/ProposalIntentSummaryCard";
import { useDemoSession } from "@/lib/demo-session";
import { formatProposalStatus, type KpProposalItem, type SuratPengantarItem } from "@/lib/mock-data";
import { formatKpIntentSummary } from "@/lib/vault-legal-catalog";
import { runSmoothTransition } from "@/lib/view-transition";
import { useToast } from "@/components/ToastRegion";

interface OpdQueueGroup {
  opd_id: string;
  nama_opd: string;
  surats: {
    surat: SuratPengantarItem | null;
    employees: KpProposalItem[];
  }[];
  totalEmployees: number;
}

export default function BkpsdmWorkspacePage() {
  const router = useRouter();
  const {
    user,
    proposals,
    suratList,
    claimBkpsdmTicket,
    promoteDocVerifiedOfficial,
    updateProposalStatus,
  } = useDemoSession();
  const { pushToast } = useToast();

  const [opdFilter, setOpdFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewFilename, setPreviewFilename] = useState("SKP_2025_199004122015032001.pdf");
  const [previewTitle, setPreviewTitle] = useState("SKP e-Kinerja Tahun 2025");

  const [btsDeadline, setBtsDeadline] = useState("2027-02-22");
  const [btsNote, setBtsNote] = useState("Mohon perbaiki lampiran SKP 2025 & Tangkapan Layar MyASN.");
  const [tmsReason, setTmsReason] = useState("");
  const [skNomor, setSkNomor] = useState("823.3/145/BKN-2027");
  const [skTmt, setSkTmt] = useState("2027-04-01");

  const detailPaneRef = useRef<HTMLDivElement>(null);
  const btsDialogRef = useRef<HTMLDialogElement>(null);
  const tmsDialogRef = useRef<HTMLDialogElement>(null);
  const skDialogRef = useRef<HTMLDialogElement>(null);

  const allBkpsdmTickets = useMemo(
    () =>
      proposals.filter((p) =>
        ["BTS_BKN", "READY_FOR_BKPSDM", "PROSES_SIASN", "TMS", "SK_TERBIT"].includes(p.status),
      ),
    [proposals],
  );

  const bkpsdmTickets = useMemo(
    () =>
      allBkpsdmTickets
        .filter((p) => (opdFilter === "all" ? true : p.opd_id === opdFilter))
        .filter((p) => (statusFilter === "all" ? true : p.status === statusFilter))
        .sort((a, b) => (a.status === "BTS_BKN" ? -1 : b.status === "BTS_BKN" ? 1 : 0)),
    [allBkpsdmTickets, opdFilter, statusFilter],
  );

  // Kelompokkan antrean Superadmin dalam Kartu per OPD
  const opdGroups = useMemo<OpdQueueGroup[]>(() => {
    const map = new Map<string, OpdQueueGroup>();

    const sentSurats = suratList.filter(
      (s) => s.status === "SIGNED_UPLOADED" && (opdFilter === "all" || s.opd_id === opdFilter),
    );

    sentSurats.forEach((surat) => {
      const matchedEmployees = bkpsdmTickets.filter(
        (p) =>
          p.opd_id === surat.opd_id &&
          (surat.proposal_ids.includes(p.id) || p.surat_pengantar_id === surat.id),
      );
      if (matchedEmployees.length === 0) return;

      const existing = map.get(surat.opd_id) ?? {
        opd_id: surat.opd_id,
        nama_opd: surat.opd_nama,
        surats: [],
        totalEmployees: 0,
      };
      existing.surats.push({ surat, employees: matchedEmployees });
      existing.totalEmployees += matchedEmployees.length;
      map.set(surat.opd_id, existing);
    });

    const placedIds = new Set<string>();
    map.forEach((g) => g.surats.forEach((s) => s.employees.forEach((e) => placedIds.add(e.id))));
    bkpsdmTickets
      .filter((t) => !placedIds.has(t.id))
      .forEach((orphan) => {
        const existing = map.get(orphan.opd_id) ?? {
          opd_id: orphan.opd_id,
          nama_opd: orphan.nama_opd,
          surats: [],
          totalEmployees: 0,
        };
        existing.surats.push({ surat: null, employees: [orphan] });
        existing.totalEmployees += 1;
        map.set(orphan.opd_id, existing);
      });

    return Array.from(map.values());
  }, [bkpsdmTickets, suratList, opdFilter]);

  const opdOptions = useMemo(() => {
    const seen = new Map<string, string>();
    proposals.forEach((p) => seen.set(p.opd_id, p.nama_opd));
    return Array.from(seen.entries());
  }, [proposals]);

  if (user.role !== "SUPERADMIN" && user.role !== "VERIFIKATOR_BKPSDM") {
    return (
      <AppShell user={user}>
        <RbacGuard
          title="Antrean BKPSDM & Pembaruan SIASN"
          requiredSummary="Superadmin BKPSDM"
          reason="Pemeriksaan pengantar OPD, antrean pengusul lintas OPD, pengembalian perbaikan BKN (BTS), penetapan TMS, dan pencatatan SK dikelola oleh Superadmin BKPSDM."
          suggestedPersonaKey="superadmin"
          suggestedPersonaLabel="Superadmin BKPSDM"
        />
      </AppShell>
    );
  }

  const activeTicket: KpProposalItem | null = selectedId
    ? bkpsdmTickets.find((p) => p.id === selectedId) ??
      proposals.find((p) => p.id === selectedId) ??
      null
    : null;

  const activeSurat: SuratPengantarItem | undefined = activeTicket
    ? suratList.find(
        (s) =>
          s.status === "SIGNED_UPLOADED" &&
          (s.id === activeTicket.surat_pengantar_id || s.proposal_ids.includes(activeTicket.id)),
      )
    : undefined;

  const isSelfTicket = activeTicket?.nip === user.nip;

  const readyCount = allBkpsdmTickets.filter((p) => p.status === "READY_FOR_BKPSDM").length;
  const siasnCount = allBkpsdmTickets.filter((p) => p.status === "PROSES_SIASN").length;
  const btsCount = allBkpsdmTickets.filter((p) => p.status === "BTS_BKN").length;

  function selectTicketCard(
    ticket: KpProposalItem,
    customFilename?: string,
    customTitle?: string,
  ) {
    runSmoothTransition(() => {
      setSelectedId(ticket.id);
      if (customFilename && customTitle) {
        setPreviewFilename(customFilename);
        setPreviewTitle(customTitle);
      } else {
        const firstDoc = ticket.documents[0];
        if (firstDoc) {
          setPreviewFilename(firstDoc.filename);
          setPreviewTitle(firstDoc.label);
        }
      }
    }, detailPaneRef);
  }

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title="Antrean BKPSDM"
        subtitle={`${opdGroups.length} OPD · ${bkpsdmTickets.length} usulan aktif lintas perangkat daerah`}
        actions={
          user.role === "SUPERADMIN" ? (
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="bento-btn bg-[#27272b] text-white"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              <span>Pengaturan sistem</span>
            </button>
          ) : undefined
        }
      />

      <section className="flex-1 cq-panel pb-8">
        {!activeTicket ? (
          <div style={{ viewTransitionName: "bkpsdm-master-panel" }} className="flex flex-col gap-5 wide-pane-reveal">
            {/* 1. 4 Kartu KPI Besar & Mudah Dibaca */}
            <div className="fluid-kpi-row">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className="min-h-[104px] rounded-[20px] px-6 py-4 bg-white text-[#232327] text-left transition hover:brightness-95"
              >
                <div className="text-[14px] font-medium text-[#5e5e66]">Total antrean</div>
                <strong className="block mt-1 text-[28px] font-bold tabular-nums leading-tight">
                  {allBkpsdmTickets.length} usulan
                </strong>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("READY_FOR_BKPSDM")}
                className="min-h-[104px] rounded-[20px] px-6 py-4 bg-white text-[#232327] text-left transition hover:brightness-95"
              >
                <div className="text-[14px] font-medium text-[#5e5e66]">Siap diperiksa</div>
                <strong className="block mt-1 text-[28px] font-bold tabular-nums leading-tight">
                  {readyCount} usulan
                </strong>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("PROSES_SIASN")}
                className="min-h-[104px] rounded-[20px] px-6 py-4 bg-white text-[#232327] text-left transition hover:brightness-95"
              >
                <div className="text-[14px] font-medium text-[#5e5e66]">Proses SIASN</div>
                <strong className="block mt-1 text-[28px] font-bold tabular-nums leading-tight">
                  {siasnCount} usulan
                </strong>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("BTS_BKN")}
                className="min-h-[104px] rounded-[20px] px-6 py-4 bg-[#f7d530] text-[#232327] text-left transition hover:brightness-95"
              >
                <div className="text-[14px] font-medium text-[#232327]">Perbaikan BTS</div>
                <strong className="block mt-1 text-[28px] font-bold tabular-nums leading-tight">
                  {btsCount} berkas
                </strong>
              </button>
            </div>

            {/* 2. Bar Filter Sederhana (Teks Lebih Besar & Jelas) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ["all", `Semua (${allBkpsdmTickets.length})`],
                    ["READY_FOR_BKPSDM", `Siap cek (${readyCount})`],
                    ["BTS_BKN", `BTS (${btsCount})`],
                    ["PROSES_SIASN", `SIASN (${siasnCount})`],
                    ["SK_TERBIT", "SK terbit"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={statusFilter === key}
                    onClick={() => setStatusFilter(key)}
                    className={`bento-btn border text-[14px] ${
                      statusFilter === key
                        ? "bg-[#27272b] border-[#27272b] text-white"
                        : "bg-white border-[#d6d6dc] text-[#232327]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[220px]">
                <label htmlFor="bkpsdm-opd-filter" className="sr-only">
                  Filter OPD
                </label>
                <select
                  id="bkpsdm-opd-filter"
                  name="opd_filter"
                  value={opdFilter}
                  onChange={(e) => setOpdFilter(e.target.value)}
                  className="w-full appearance-none min-h-[44px] pl-4 pr-10 rounded-[12px] bg-white border border-[#d6d6dc] text-[14px] font-bold text-[#232327]"
                >
                  <option value="all">Semua OPD ({opdOptions.length})</option>
                  {opdOptions.map(([id, nama]) => (
                    <option key={id} value={id}>
                      {nama}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* 3. Kartu OPD Bersih dengan Daftar Pegawai Rapi */}
            {opdGroups.length === 0 ? (
              <div className="bg-white rounded-[20px] p-10 text-center text-[15px] text-[#5e5e66]">
                Belum ada usulan OPD yang sesuai dengan filter ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                {opdGroups.map((group) => (
                  <article
                    key={group.opd_id}
                    className="bg-white rounded-[20px] border border-[#e0e0e5] overflow-hidden flex flex-col"
                  >
                    {/* Header OPD */}
                    <div className="px-6 py-4 bg-[#f7f7f8] border-b border-[#e0e0e5] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-full bg-[#232327] text-white flex items-center justify-center shrink-0">
                          <Building2 className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <h2 className="text-[19px] font-bold text-[#232327] truncate m-0">
                          {group.nama_opd}
                        </h2>
                      </div>
                      <span className="px-3.5 py-1 rounded-full bg-white text-[#232327] text-[13px] font-bold shrink-0">
                        {group.totalEmployees} pengusul
                      </span>
                    </div>

                    {/* Daftar Surat Pengantar & Pegawai */}
                    <div className="divide-y divide-[#e0e0e5]">
                      {group.surats.map((batch, idx) => (
                        <div key={batch.surat?.id ?? `${group.opd_id}-batch-${idx}`} className="p-5 sm:p-6 space-y-4">
                          {batch.surat && (
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ebebee]">
                              <div className="min-w-0">
                                <div className="text-[15px] font-bold text-[#232327]">
                                  Surat Pengantar No. {batch.surat.nomor_surat}
                                </div>
                                <div className="text-[13px] text-[#5e5e66] mt-0.5">
                                  {batch.surat.tanggal_surat} · {batch.surat.penandatangan_jabatan}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (batch.employees[0]) {
                                    selectTicketCard(
                                      batch.employees[0],
                                      `SURAT_PENGANTAR_${batch.surat!.nomor_surat.replace(/[^\w]+/g, "_")}.pdf`,
                                      `Surat Pengantar ${batch.surat!.nomor_surat} (${group.nama_opd})`,
                                    );
                                  }
                                }}
                                className="bento-btn bg-[#ececef] text-[#232327] text-[13px] shrink-0"
                              >
                                <Eye className="w-4 h-4" aria-hidden="true" />
                                <span>Pratinjau surat</span>
                              </button>
                            </div>
                          )}

                          {/* Daftar Pegawai Bersih Tanpa Kartu Bertumpuk */}
                          <div className="divide-y divide-[#ebebee]">
                            {batch.employees.map((ticket) => {
                              const isBts = ticket.status === "BTS_BKN";
                              return (
                                <div
                                  key={ticket.id}
                                  className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                      <h3 className="text-[17px] font-bold text-[#232327] m-0">
                                        {ticket.nama_lengkap}
                                      </h3>
                                      <span
                                        className={`px-3 py-1 rounded-full text-[12px] font-bold shrink-0 ${
                                          isBts
                                            ? "bg-[#fbdcd5] text-[#8a2413]"
                                            : ticket.status === "READY_FOR_BKPSDM"
                                              ? "bg-[#fff3b8] text-[#6b4a00]"
                                              : "bg-[#e6e6ea] text-[#27272b]"
                                        }`}
                                      >
                                        {formatProposalStatus(ticket.status)}
                                      </span>
                                    </div>

                                    <div className="text-[14px] text-[#5e5e66] tabular-nums">
                                      NIP {ticket.nip} · {ticket.jenis_kp} ({ticket.golongan_asal} → {ticket.golongan_tujuan}) · {ticket.periode_label}
                                    </div>

                                    <div className="text-[13px] text-[#5e5e66]">
                                      {ticket.assigned_bkpsdm_name
                                        ? `Pemeriksa: ${ticket.assigned_bkpsdm_name}`
                                        : "Belum ada pemeriksa"}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    {!ticket.assigned_bkpsdm_name ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          claimBkpsdmTicket(ticket.id);
                                          selectTicketCard(ticket);
                                          pushToast("Tiket diklaim", ticket.nama_lengkap);
                                        }}
                                        className="bento-btn bg-[#27272b] text-white text-[14px]"
                                      >
                                        Klaim &amp; periksa
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => selectTicketCard(ticket)}
                                        className="bento-btn bg-[#ececef] text-[#232327] text-[14px]"
                                      >
                                        Periksa usulan
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* TAMPILAN PEMERIKSAAN DETAIL PEGAWAI (BESAR, JELAS, TANPA DINDING SIDEBAR) */
          <div ref={detailPaneRef} tabIndex={-1} className="space-y-4 detail-pane-reveal focus:outline-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setSelectedId(null))}
                className="bento-btn bg-white border border-[#d6d6dc] text-[#232327] text-[14px]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Semua OPD ({opdGroups.length})</span>
              </button>

              {activeSurat && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewFilename(
                      `SURAT_PENGANTAR_${activeSurat.nomor_surat.replace(/[^\w]+/g, "_")}.pdf`,
                    );
                    setPreviewTitle(`Surat Pengantar ${activeSurat.nomor_surat} (${activeSurat.opd_nama})`);
                  }}
                  className="bento-btn bg-[#27272b] text-white text-[14px]"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>Pratinjau surat pengantar</span>
                </button>
              )}
            </div>

            {/* Banner Surat Pengantar & Nama Pegawai */}
            <div className="rounded-[20px] bg-[#f7d530] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0">
                  <BadgeCheck className="w-6 h-6 text-[#232327]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[20px] font-bold text-[#232327] m-0 leading-snug">
                    {activeTicket.nama_lengkap} · {activeTicket.nama_opd}
                  </h2>
                  <p className="text-[14px] text-[#232327]/85 mt-0.5 m-0">
                    {activeSurat
                      ? `Surat Pengantar No. ${activeSurat.nomor_surat} (${activeSurat.tanggal_surat} · ${activeSurat.penandatangan_jabatan})`
                      : `Pengantar No. ${activeTicket.surat_pengantar_nomor ?? "-"}`}
                  </p>
                </div>
              </div>

              <span className="px-4 py-1.5 rounded-full bg-white text-[#232327] text-[14px] font-bold shrink-0">
                {formatProposalStatus(activeTicket.status)}
              </span>
            </div>

            {/* Data Lengkap Pegawai (Teks Diperbesar 14px–16px) */}
            <div className="bg-white rounded-[20px] p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-[14px]">
                <div>
                  <div className="text-[#5e5e66]">NIP Pegawai</div>
                  <div className="font-bold text-[16px] text-[#232327] mt-1 tabular-nums">
                    {activeTicket.nip}
                  </div>
                </div>
                <div>
                  <div className="text-[#5e5e66]">Jabatan &amp; Unit Kerja</div>
                  <div className="font-bold text-[16px] text-[#232327] mt-1">
                    {activeTicket.jabatan || "-"}
                  </div>
                  <div className="text-[13px] text-[#5e5e66] mt-0.5">
                    {activeTicket.sub_unit_kerja || activeTicket.nama_opd}
                  </div>
                </div>
                <div>
                  <div className="text-[#5e5e66]">Jalur &amp; Target Pangkat</div>
                  <div className="font-bold text-[16px] text-[#232327] mt-1">
                    {formatKpIntentSummary(activeTicket)}
                  </div>
                  <div className="text-[13px] text-[#5e5e66] mt-0.5">
                    Gol. {activeTicket.golongan_asal} → {activeTicket.golongan_tujuan} · TMT {activeTicket.tmt_pangkat.slice(0, 10)}
                  </div>
                </div>
                <div>
                  <div className="text-[#5e5e66]">Periode &amp; Pendidikan</div>
                  <div className="font-bold text-[16px] text-[#232327] mt-1">
                    {activeTicket.periode_label}
                  </div>
                  <div className="text-[13px] text-[#5e5e66] mt-0.5">{activeTicket.pendidikan}</div>
                </div>
              </div>

              <ProposalIntentSummaryCard proposal={activeTicket} />
            </div>

            {/* 4 Tombol Keputusan BKPSDM yang Jelas & Besar */}
            <div className="bg-white rounded-[20px] p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[18px] font-bold text-[#232327] m-0">Keputusan &amp; Status SIASN</h3>
                <span className="text-[14px] text-[#5e5e66] font-medium">
                  {isSelfTicket ? "Terkunci (usulan milik pribadi)" : "Pilih tindakan lanjutan BKN"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  disabled={isSelfTicket}
                  onClick={() => {
                    updateProposalStatus(activeTicket.id, "PROSES_SIASN");
                    pushToast("Status: Proses SIASN", activeTicket.nama_lengkap);
                  }}
                  className="text-left p-4 rounded-[16px] bg-[#fff3b8] hover:brightness-95 transition flex items-center gap-3 min-h-[72px]"
                >
                  <RefreshCw className="w-5 h-5 text-[#232327] shrink-0" aria-hidden="true" />
                  <span className="text-[15px] font-bold text-[#232327]">Proses SIASN</span>
                </button>

                <button
                  type="button"
                  disabled={isSelfTicket}
                  onClick={() => btsDialogRef.current?.showModal()}
                  className="text-left p-4 rounded-[16px] bg-[#fbe57a] hover:brightness-95 transition flex items-center gap-3 min-h-[72px]"
                >
                  <Undo2 className="w-5 h-5 text-[#8a2413] shrink-0" aria-hidden="true" />
                  <span className="text-[15px] font-bold text-[#8a2413]">Kembalikan BTS</span>
                </button>

                <button
                  type="button"
                  disabled={isSelfTicket}
                  onClick={() => {
                    setTmsReason("");
                    tmsDialogRef.current?.showModal();
                  }}
                  className="text-left p-4 rounded-[16px] bg-[#ececef] hover:brightness-95 transition flex items-center gap-3 min-h-[72px]"
                >
                  <XCircle className="w-5 h-5 text-[#8a2413] shrink-0" aria-hidden="true" />
                  <span className="text-[15px] font-bold text-[#232327]">Tolak (TMS)</span>
                </button>

                <button
                  type="button"
                  disabled={isSelfTicket}
                  onClick={() => skDialogRef.current?.showModal()}
                  className="text-left p-4 rounded-[16px] bg-[#232327] hover:brightness-95 text-white transition flex items-center gap-3 min-h-[72px]"
                >
                  <UploadCloud className="w-5 h-5 text-[#f7d530] shrink-0" aria-hidden="true" />
                  <span className="text-[15px] font-bold">Terbitkan SK</span>
                </button>
              </div>
            </div>

            {/* Daftar Berkas Usulan (Kiri) + Pratinjau PDF (Kanan) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5 bg-white rounded-[20px] p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[18px] font-bold text-[#232327] m-0">
                    Berkas Usulan ({activeTicket.documents.length})
                  </h3>
                </div>

                <div className="divide-y divide-[#ebebee]">
                  {activeTicket.documents.map((doc) => {
                    const isRejected = doc.status === "REJECTED";
                    const canPromote = doc.source === "REVISED_BTS" && doc.status !== "VALID";
                    const isViewing = previewFilename === doc.filename;

                    return (
                      <div key={doc.id} className="py-3.5 first:pt-1 last:pb-0 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-[#232327] shrink-0" aria-hidden="true" />
                              <span
                                className={`text-[15px] font-bold text-[#232327] ${
                                  isViewing ? "underline" : ""
                                }`}
                              >
                                {doc.label}
                              </span>
                            </div>
                            <p className="text-[13px] font-mono text-[#5e5e66] truncate mt-0.5">{doc.filename}</p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[12px] font-bold shrink-0 ${
                              isRejected
                                ? "bg-[#fbdcd5] text-[#8a2413]"
                                : canPromote
                                  ? "bg-[#fff3b8] text-[#6b4a00]"
                                  : "bg-[#e6e6ea] text-[#27272b]"
                            }`}
                          >
                            {isRejected ? "Revisi" : canPromote ? "Baru" : "Sesuai"}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewFilename(doc.filename);
                              setPreviewTitle(doc.label);
                            }}
                            className="px-4 py-2 rounded-[10px] bg-[#ececef] hover:brightness-95 text-[13px] font-bold text-[#232327]"
                          >
                            Pratinjau
                          </button>
                          <button
                            type="button"
                            onClick={() => pushToast("Berkas diunduh", doc.filename)}
                            className="px-4 py-2 rounded-[10px] bg-white border border-[#d6d6dc] hover:bg-[#f1f1f3] text-[13px] font-bold text-[#232327] inline-flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Unduh</span>
                          </button>
                          {canPromote && (
                            <button
                              type="button"
                              onClick={() => {
                                promoteDocVerifiedOfficial(activeTicket.id, doc.id);
                                pushToast("Berkas disahkan", `${doc.label} sah di Brankas pegawai.`);
                              }}
                              className="px-4 py-2 rounded-[10px] bg-[#27272b] text-white text-[13px] font-bold"
                            >
                              Sahkan ke Brankas
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7">
                <PdfPreviewMock
                  filename={previewFilename}
                  docTitle={previewTitle}
                  subjectName={activeTicket.nama_lengkap}
                  subjectNip={activeTicket.nip}
                  rankLabel={`${activeTicket.golongan_asal} → ${activeTicket.golongan_tujuan}`}
                  opdLabel={activeTicket.nama_opd}
                  minHeightClass="min-h-[420px] lg:min-h-[540px]"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Modal BTS */}
      <dialog
        ref={btsDialogRef}
        aria-labelledby="dlg-bkpsdm-bts-title"
        className="m-auto rounded-[20px] p-0 w-[min(92dvw,460px)] bg-white shadow-2xl border border-[#e0e0e5]"
      >
        <div className="p-6 space-y-4">
          <h2 id="dlg-bkpsdm-bts-title" className="text-[18px] font-bold text-[#8a2413]">
            Kembalikan Berkas (BTS)
          </h2>
          <div>
            <label htmlFor="bts-deadline-inp" className="block text-[14px] font-bold text-[#232327] mb-1">
              Tenggat Perbaikan
            </label>
            <input
              id="bts-deadline-inp"
              type="date"
              value={btsDeadline}
              onChange={(e) => setBtsDeadline(e.target.value)}
              className="w-full min-h-[44px] rounded-[12px] border border-[#d0d0d6] px-3.5 text-[14px] font-medium"
            />
          </div>
          <div>
            <label htmlFor="bts-note-inp" className="block text-[14px] font-bold text-[#232327] mb-1">
              Catatan Perbaikan
            </label>
            <textarea
              id="bts-note-inp"
              rows={3}
              value={btsNote}
              onChange={(e) => setBtsNote(e.target.value)}
              className="w-full rounded-[12px] border border-[#d0d0d6] p-3.5 text-[14px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <form method="dialog">
              <button type="submit" className="bento-btn bg-[#ececef] text-[#232327]">
                Batal
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                if (!activeTicket) return;
                updateProposalStatus(activeTicket.id, "BTS_BKN", {
                  bts_deadline_at: btsDeadline,
                  bts_note: btsNote,
                });
                btsDialogRef.current?.close();
                pushToast("Status diubah ke BTS", activeTicket.nama_lengkap, "warning");
              }}
              className="bento-btn bg-[#8a2413] text-white"
            >
              Kirim revisi
            </button>
          </div>
        </div>
      </dialog>

      {/* Modal TMS */}
      <dialog
        ref={tmsDialogRef}
        aria-labelledby="dlg-bkpsdm-tms-title"
        className="m-auto rounded-[20px] p-0 w-[min(92dvw,440px)] bg-white shadow-2xl border border-[#e0e0e5]"
      >
        <div className="p-6 space-y-4">
          <h2 id="dlg-bkpsdm-tms-title" className="text-[18px] font-bold text-[#232327]">
            Tolak Usulan (TMS)
          </h2>
          <div>
            <label htmlFor="tms-reason-inp" className="block text-[14px] font-bold text-[#232327] mb-1">
              Alasan Penolakan
            </label>
            <textarea
              id="tms-reason-inp"
              rows={3}
              required
              value={tmsReason}
              onChange={(e) => setTmsReason(e.target.value)}
              placeholder="Tuliskan alasan penolakan..."
              className="w-full rounded-[12px] border border-[#d0d0d6] p-3.5 text-[14px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <form method="dialog">
              <button type="submit" className="bento-btn bg-[#ececef] text-[#232327]">
                Batal
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                if (!activeTicket || !tmsReason.trim()) return;
                updateProposalStatus(activeTicket.id, "TMS", { bts_note: tmsReason.trim() });
                tmsDialogRef.current?.close();
                pushToast("Status ditetapkan TMS", activeTicket.nama_lengkap, "warning");
              }}
              className="bento-btn bg-[#8a2413] text-white"
            >
              Tetapkan TMS
            </button>
          </div>
        </div>
      </dialog>

      {/* Modal SK Terbit */}
      <dialog
        ref={skDialogRef}
        aria-labelledby="dlg-bkpsdm-sk-title"
        className="m-auto rounded-[20px] p-0 w-[min(92dvw,460px)] bg-white shadow-2xl border border-[#e0e0e5]"
      >
        <div className="p-6 space-y-4">
          <h2 id="dlg-bkpsdm-sk-title" className="text-[18px] font-bold text-[#232327]">
            Catat SK Kenaikan Pangkat
          </h2>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label htmlFor="sk-no-inp" className="block text-[14px] font-bold text-[#232327] mb-1">
                Nomor SK
              </label>
              <input
                id="sk-no-inp"
                type="text"
                value={skNomor}
                onChange={(e) => setSkNomor(e.target.value)}
                className="w-full min-h-[44px] rounded-[12px] border border-[#d0d0d6] px-3.5 text-[14px] font-medium"
              />
            </div>
            <div>
              <label htmlFor="sk-tmt-inp" className="block text-[14px] font-bold text-[#232327] mb-1">
                TMT Baru
              </label>
              <input
                id="sk-tmt-inp"
                type="date"
                value={skTmt}
                onChange={(e) => setSkTmt(e.target.value)}
                className="w-full min-h-[44px] rounded-[12px] border border-[#d0d0d6] px-3.5 text-[14px] font-medium"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <form method="dialog">
              <button type="submit" className="bento-btn bg-[#ececef] text-[#232327]">
                Batal
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                if (!activeTicket) return;
                updateProposalStatus(activeTicket.id, "SK_TERBIT", {
                  bts_note: `SK No. ${skNomor} (TMT ${skTmt})`,
                });
                skDialogRef.current?.close();
                pushToast("SK diterbitkan", activeTicket.nama_lengkap);
              }}
              className="bento-btn bg-[#27272b] text-white"
            >
              Simpan SK
            </button>
          </div>
        </div>
      </dialog>
    </AppShell>
  );
}
