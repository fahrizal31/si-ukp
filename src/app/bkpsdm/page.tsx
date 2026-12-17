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
  ArrowRight,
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

  const detailPaneRef = useRef<HTMLElement>(null);
  const btsDialogRef = useRef<HTMLDialogElement>(null);
  const tmsDialogRef = useRef<HTMLDialogElement>(null);
  const skDialogRef = useRef<HTMLDialogElement>(null);

  const bkpsdmTickets = useMemo(
    () =>
      proposals
        .filter((p) =>
          ["BTS_BKN", "READY_FOR_BKPSDM", "PROSES_SIASN", "TMS", "SK_TERBIT"].includes(p.status),
        )
        .filter((p) => (opdFilter === "all" ? true : p.opd_id === opdFilter))
        .filter((p) => (statusFilter === "all" ? true : p.status === statusFilter))
        .sort((a, b) => (a.status === "BTS_BKN" ? -1 : b.status === "BTS_BKN" ? 1 : 0)),
    [proposals, opdFilter, statusFilter],
  );

  // Kelompokkan antrean Super Admin dalam Card per OPD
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
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <label htmlFor="bkpsdm-opd-filter" className="sr-only">
                Filter OPD
              </label>
              <select
                id="bkpsdm-opd-filter"
                name="opd_filter"
                value={opdFilter}
                onChange={(e) => setOpdFilter(e.target.value)}
                className="appearance-none pl-4 pr-9 py-2 rounded-full bg-[#f1f1f3] border border-[#d6d6dc] text-xs sm:text-sm font-bold text-[#232327]"
              >
                <option value="all">Semua OPD</option>
                {opdOptions.map(([id, nama]) => (
                  <option key={id} value={id}>
                    {nama}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>

            <div className="relative">
              <label htmlFor="bkpsdm-status-filter" className="sr-only">
                Filter Status
              </label>
              <select
                id="bkpsdm-status-filter"
                name="status_filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none pl-4 pr-9 py-2 rounded-full bg-[#fff3b8] text-xs sm:text-sm font-bold text-[#232327]"
              >
                <option value="all">Semua Status</option>
                <option value="BTS_BKN">Perbaikan BTS</option>
                <option value="READY_FOR_BKPSDM">Siap Diperiksa</option>
                <option value="PROSES_SIASN">Proses SIASN</option>
                <option value="SK_TERBIT">SK Terbit</option>
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>

            {user.role === "SUPERADMIN" && (
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="px-4 py-2 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
                <span>Pengaturan</span>
              </button>
            )}
          </div>
        }
      />

      {!activeTicket ? (
        <section className="bg-[#f1f1f3] fluid-pad flex-1 cq-panel">
          <div
            style={{ viewTransitionName: "bkpsdm-master-panel" }}
            className="wide-frame wide-pane-reveal"
          >
            {opdGroups.length === 0 ? (
              <div className="bg-white rounded-[24px] p-10 text-center text-sm text-[#5e5e66] border border-[#e0e0e5]">
                Belum ada surat pengantar OPD yang sesuai dengan filter.
              </div>
            ) : (
              <div className="auto-grid-wide">
                {opdGroups.map((group) => (
                  <article
                    key={group.opd_id}
                    className="rounded-[24px] border border-[#d6d6dc] bg-white overflow-hidden shadow-2xs flex flex-col"
                  >
                    {/* Header Card OPD */}
                    <div className="bg-[#f7f7f8] px-5 py-4 border-b border-[#e8dff7] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-full bg-[#232327] text-white flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h2 className="text-base font-extrabold text-[#232327] truncate">{group.nama_opd}</h2>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white text-[#232327] text-xs font-extrabold shrink-0">
                        {group.totalEmployees} Pengusul
                      </span>
                    </div>

                    <div className="divide-y divide-[#e0e0e5] flex-1">
                      {group.surats.map((batch, idx) => (
                        <div key={batch.surat?.id ?? `${group.opd_id}-batch-${idx}`} className="p-4 sm:p-5 space-y-3">
                          {batch.surat && (
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#f7f7f8] rounded-2xl px-3.5 py-2.5 border border-[#e0e0e5]">
                              <div className="min-w-0">
                                <div className="font-bold text-[#232327]">
                                  Pengantar No. {batch.surat.nomor_surat}
                                </div>
                                <div className="text-[#5e5e66]">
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
                                className="px-3 py-1.5 rounded-full bg-white border border-[#d6d6dc] hover:bg-[#232327] hover:text-white text-[#232327] text-xs font-bold shrink-0 transition"
                              >
                                Pratinjau Pengantar
                              </button>
                            </div>
                          )}

                          <div className="space-y-2.5">
                            {batch.employees.map((ticket) => {
                              const isBts = ticket.status === "BTS_BKN";
                              return (
                                <div
                                  key={ticket.id}
                                  className={`rounded-2xl p-3.5 transition space-y-2 ${
                                    isBts
                                      ? "border border-[#c8503a] bg-[#fff9fa]"
                                      : "border border-[#e0e0e5] bg-white hover:border-[#232327]"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => selectTicketCard(ticket)}
                                    className="text-left w-full space-y-1 group"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="min-w-0">
                                        <h3 className="text-sm font-extrabold text-[#232327] truncate">
                                          {ticket.nama_lengkap}
                                        </h3>
                                        <div className="text-xs text-[#5e5e66] tabular-nums">
                                          NIP {ticket.nip}
                                        </div>
                                      </div>
                                      <span
                                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                                          isBts
                                            ? "bg-[#fbdcd5] text-[#8a2413]"
                                            : ticket.status === "READY_FOR_BKPSDM"
                                              ? "bg-[#fff3b8] text-[#232327]"
                                              : "bg-[#e6e6ea] text-[#232327]"
                                        }`}
                                      >
                                        {formatProposalStatus(ticket.status)}
                                      </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-[#5e5e66] pt-1">
                                      <span>
                                        {ticket.jenis_kp} · {ticket.golongan_asal} → {ticket.golongan_tujuan} ·{" "}
                                        {ticket.periode_label}
                                      </span>
                                      <span className="inline-flex items-center gap-1 font-extrabold text-[#232327]">
                                        <span>Periksa</span>
                                        <ArrowRight
                                          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                                          aria-hidden="true"
                                        />
                                      </span>
                                    </div>
                                  </button>

                                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#f3f3f6]">
                                    {ticket.assigned_bkpsdm_name ? (
                                      <span className="text-[#5e5e66] font-medium">
                                        Pemeriksa: {ticket.assigned_bkpsdm_name}
                                      </span>
                                    ) : (
                                      <>
                                        <span className="text-[#5e5e66]">Belum diklaim</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            claimBkpsdmTicket(ticket.id);
                                            selectTicketCard(ticket);
                                            pushToast("Tiket diklaim", ticket.nama_lengkap);
                                          }}
                                          className="px-3 py-1 rounded-full bg-[#232327] hover:bg-[#27272b] text-white font-bold transition"
                                        >
                                          Klaim &amp; Periksa
                                        </button>
                                      </>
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
        </section>
      ) : (
        <div className="split-master-detail flex-1">
          {/* Antrean Kiri (Ringkas saat memeriksa pegawai) */}
          <section
            style={{ viewTransitionName: "bkpsdm-master-panel" }}
            className="bg-white p-5 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setSelectedId(null))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lihat Semua OPD ({opdGroups.length})</span>
              </button>
              <span className="text-xs font-bold text-[#5e5e66]">{bkpsdmTickets.length} pengusul</span>
            </div>

            <div className="space-y-4 overflow-y-auto max-h-[72vh] pr-0.5">
              {opdGroups.map((group) => (
                <article
                  key={group.opd_id}
                  className="rounded-2xl border border-[#d6d6dc] bg-white overflow-hidden"
                >
                  <div className="bg-[#f7f7f8] px-3.5 py-2.5 border-b border-[#e8dff7] flex items-center justify-between gap-2">
                    <h2 className="text-xs font-extrabold text-[#232327] truncate">{group.nama_opd}</h2>
                    <span className="px-2 py-0.5 rounded-full bg-white text-[#232327] text-[10px] font-bold shrink-0">
                      {group.totalEmployees}
                    </span>
                  </div>

                  <div className="p-2.5 space-y-2">
                    {group.surats.flatMap((batch) =>
                      batch.employees.map((ticket) => {
                        const isSelected = activeTicket.id === ticket.id;
                        const isBts = ticket.status === "BTS_BKN";
                        return (
                          <button
                            key={ticket.id}
                            type="button"
                            onClick={() => selectTicketCard(ticket)}
                            className={`w-full text-left rounded-xl p-3 space-y-1 transition ${
                              isSelected
                                ? "border-2 border-[#232327] bg-[#fdfcfd]"
                                : isBts
                                  ? "border border-[#c8503a] bg-[#fff9fa]"
                                  : "border border-[#e0e0e5] bg-white hover:border-[#9e9ab0]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-extrabold text-[#232327] truncate">
                                {ticket.nama_lengkap}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                  isBts ? "bg-[#fbdcd5] text-[#8a2413]" : "bg-[#fff3b8] text-[#232327]"
                                }`}
                              >
                                {formatProposalStatus(ticket.status)}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#5e5e66]">
                              {formatKpIntentSummary(ticket)} · {ticket.golongan_asal} → {ticket.golongan_tujuan}
                            </div>
                          </button>
                        );
                      }),
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Ruang Pemeriksaan Kanan */}
          <section
            ref={detailPaneRef}
            tabIndex={-1}
            className="bg-[#f1f1f3] fluid-pad flex flex-col gap-4 detail-pane-reveal focus:outline-none cq-panel"
          >
            {/* Header Dinamis Surat Pengantar OPD */}
            <div className="bg-[#fff3b8] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0">
                  <BadgeCheck className="w-5 h-5 text-[#232327]" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#232327]">
                    {activeSurat
                      ? `Surat Pengantar Ber-TTE: No. ${activeSurat.nomor_surat} (${activeSurat.opd_nama})`
                      : `Pengusul dari ${activeTicket.nama_opd}`}
                  </h2>
                  <p className="text-xs text-[#5e5e66]">
                    {activeSurat
                      ? `${activeSurat.penandatangan_jabatan} · Tanggal ${activeSurat.tanggal_surat}`
                      : `Pengantar No. ${activeTicket.surat_pengantar_nomor ?? "-"}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {activeSurat && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewFilename(
                        `SURAT_PENGANTAR_${activeSurat.nomor_surat.replace(/[^\w]+/g, "_")}.pdf`,
                      );
                      setPreviewTitle(`Surat Pengantar ${activeSurat.nomor_surat} (${activeSurat.opd_nama})`);
                    }}
                    className="px-4 py-2 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pratinjau Surat</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setSelectedId(null))}
                  className="px-3.5 py-2 rounded-full bg-white text-xs font-bold text-[#232327]"
                >
                  Tutup
                </button>
              </div>
            </div>

            {/* Detail Lengkap Usulan Pegawai Terpilih */}
            <div className="bg-white rounded-2xl p-4 border border-[#e0e0e5] space-y-3 text-xs">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <div className="text-[#5e5e66]">Nama &amp; NIP</div>
                  <div className="font-bold text-[#232327] mt-0.5">{activeTicket.nama_lengkap}</div>
                  <div className="text-[11px] text-[#5e5e66] tabular-nums">{activeTicket.nip}</div>
                </div>
                <div>
                  <div className="text-[#5e5e66]">OPD &amp; Jabatan</div>
                  <div className="font-bold text-[#232327] mt-0.5">{activeTicket.nama_opd}</div>
                  <div className="text-[11px] text-[#5e5e66]">
                    {activeTicket.jabatan || "-"} ({activeTicket.sub_unit_kerja || "-"})
                  </div>
                </div>
                <div>
                  <div className="text-[#5e5e66]">Jalur &amp; Target KP</div>
                  <div className="font-bold text-[#232327] mt-0.5">
                    {formatKpIntentSummary(activeTicket)}
                  </div>
                  <div className="text-[11px] text-[#5e5e66]">
                    Gol. {activeTicket.golongan_asal} → {activeTicket.golongan_tujuan} · TMT{" "}
                    {activeTicket.tmt_pangkat.slice(0, 10)}
                  </div>
                </div>
                <div>
                  <div className="text-[#5e5e66]">Periode &amp; Pendidikan</div>
                  <div className="font-bold text-[#232327] mt-0.5">{activeTicket.periode_label}</div>
                  <div className="text-[11px] text-[#5e5e66]">{activeTicket.pendidikan}</div>
                </div>
              </div>

              <ProposalIntentSummaryCard proposal={activeTicket} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
              <div className="lg:col-span-5 bg-white rounded-2xl p-4 flex flex-col border border-[#e0e0e5]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-extrabold text-[#232327]">Berkas Usulan</h3>
                  <span className="text-xs font-bold text-[#5e5e66]">{activeTicket.documents.length} file</span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {activeTicket.documents.map((doc) => {
                    const isRejected = doc.status === "REJECTED";
                    const canPromote = doc.source === "REVISED_BTS" && doc.status !== "VALID";

                    return (
                      <div
                        key={doc.id}
                        className={`p-3.5 rounded-xl space-y-2 border ${
                          isRejected
                            ? "bg-[#fbdcd5]/70 border-[#c8503a]"
                            : canPromote
                              ? "bg-[#fff3b8]/60 border-[#d6c5f5]"
                              : "bg-[#f1f1f3] border-transparent"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <FileText className="w-4 h-4 text-[#232327] shrink-0" aria-hidden="true" />
                              <span className="text-xs font-extrabold text-[#232327] truncate">{doc.label}</span>
                            </div>
                            <p className="text-[11px] font-mono text-[#5e5e66] truncate mt-0.5">{doc.filename}</p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              isRejected
                                ? "bg-[#8a2413] text-white"
                                : canPromote
                                  ? "bg-[#232327] text-white"
                                  : "bg-white text-[#232327]"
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
                            className="px-3 py-1 rounded-full bg-white border border-[#d6d6dc] hover:bg-[#e0e0e5] text-[11px] font-bold text-[#232327]"
                          >
                            Pratinjau
                          </button>
                          <button
                            type="button"
                            onClick={() => pushToast("Berkas diunduh", doc.filename)}
                            className="px-3 py-1 rounded-full bg-white border border-[#d6d6dc] hover:bg-[#232327] hover:text-white text-[11px] font-bold text-[#232327] inline-flex items-center gap-1 transition"
                          >
                            <Download className="w-3 h-3" aria-hidden="true" />
                            <span>Unduh</span>
                          </button>
                          {canPromote && (
                            <button
                              type="button"
                              onClick={() => {
                                promoteDocVerifiedOfficial(activeTicket.id, doc.id);
                                pushToast("Berkas disahkan", `${doc.label} sah di Brankas pegawai.`);
                              }}
                              className="px-3 py-1 rounded-full bg-[#232327] text-white text-[11px] font-bold"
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

              <div className="lg:col-span-7 flex flex-col">
                <PdfPreviewMock
                  filename={previewFilename}
                  docTitle={previewTitle}
                  subjectName={activeTicket.nama_lengkap}
                  subjectNip={activeTicket.nip}
                  rankLabel={`${activeTicket.golongan_asal} → ${activeTicket.golongan_tujuan}`}
                  opdLabel={activeTicket.nama_opd}
                  minHeightClass="flex-1 min-h-[380px] lg:min-h-[420px] 2xl:min-h-[540px]"
                />
              </div>
            </div>

            <div className="bg-white rounded-[22px] p-4 border border-[#e0e0e5]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-extrabold text-[#232327]">Keputusan &amp; Status SIASN</h3>
                <span className="text-xs text-[#5e5e66] font-semibold">
                  {isSelfTicket
                    ? "Terkunci (usulan pribadi)"
                    : `${activeTicket.nama_lengkap} · ${formatProposalStatus(activeTicket.status)}`}
                </span>
              </div>

              <div className="auto-grid-kpi">
                <button
                  type="button"
                  disabled={isSelfTicket}
                  onClick={() => {
                    updateProposalStatus(activeTicket.id, "PROSES_SIASN");
                    pushToast("Status: Proses SIASN", activeTicket.nama_lengkap);
                  }}
                  className="text-left p-3.5 rounded-2xl bg-[#fff3b8] hover:brightness-95 transition flex flex-col justify-between min-h-[78px]"
                >
                  <RefreshCw className="w-4 h-4 text-[#232327]" aria-hidden="true" />
                  <span className="text-xs font-extrabold text-[#232327]">Proses SIASN</span>
                </button>

                <button
                  type="button"
                  disabled={isSelfTicket}
                  onClick={() => btsDialogRef.current?.showModal()}
                  className="text-left p-3.5 rounded-2xl bg-[#fbe57a] hover:brightness-95 transition flex flex-col justify-between min-h-[78px]"
                >
                  <Undo2 className="w-4 h-4 text-[#8a2413]" aria-hidden="true" />
                  <span className="text-xs font-extrabold text-[#8a2413]">Kembalikan BTS</span>
                </button>

                <button
                  type="button"
                  disabled={isSelfTicket}
                  onClick={() => {
                    setTmsReason("");
                    tmsDialogRef.current?.showModal();
                  }}
                  className="text-left p-3.5 rounded-2xl bg-[#e8e8eb] hover:bg-[#dcdce1] transition flex flex-col justify-between min-h-[78px]"
                >
                  <XCircle className="w-4 h-4 text-[#8a2413]" aria-hidden="true" />
                  <span className="text-xs font-extrabold text-[#232327]">Tolak (TMS)</span>
                </button>

                <button
                  type="button"
                  disabled={isSelfTicket}
                  onClick={() => skDialogRef.current?.showModal()}
                  className="text-left p-3.5 rounded-2xl bg-[#232327] hover:bg-[#27272b] text-white transition flex flex-col justify-between min-h-[78px]"
                >
                  <UploadCloud className="w-4 h-4 text-[#f7d530]" aria-hidden="true" />
                  <span className="text-xs font-extrabold">Terbitkan SK</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Modal BTS */}
      <dialog
        ref={btsDialogRef}
        aria-labelledby="dlg-bkpsdm-bts-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,440px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-bkpsdm-bts-title" className="text-base font-extrabold text-[#8a2413]">
            Kembalikan Berkas (BTS)
          </h2>
          <div>
            <label htmlFor="bts-deadline-inp" className="block text-xs font-bold text-[#232327] mb-1">
              Tenggat Perbaikan
            </label>
            <input
              id="bts-deadline-inp"
              type="date"
              value={btsDeadline}
              onChange={(e) => setBtsDeadline(e.target.value)}
              className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 text-xs font-semibold"
            />
          </div>
          <div>
            <label htmlFor="bts-note-inp" className="block text-xs font-bold text-[#232327] mb-1">
              Catatan Perbaikan
            </label>
            <textarea
              id="bts-note-inp"
              rows={3}
              value={btsNote}
              onChange={(e) => setBtsNote(e.target.value)}
              className="w-full rounded-xl border border-[#d6d6dc] p-3 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <form method="dialog">
              <button type="submit" className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold">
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
              className="px-4 py-2 rounded-full bg-[#8a2413] text-white text-xs font-bold"
            >
              Kirim Revisi
            </button>
          </div>
        </div>
      </dialog>

      {/* Modal TMS */}
      <dialog
        ref={tmsDialogRef}
        aria-labelledby="dlg-bkpsdm-tms-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,420px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-bkpsdm-tms-title" className="text-base font-extrabold text-[#232327]">
            Tolak Usulan (TMS)
          </h2>
          <div>
            <label htmlFor="tms-reason-inp" className="block text-xs font-bold text-[#232327] mb-1">
              Alasan Penolakan
            </label>
            <textarea
              id="tms-reason-inp"
              rows={3}
              required
              value={tmsReason}
              onChange={(e) => setTmsReason(e.target.value)}
              placeholder="Tuliskan alasan penolakan..."
              className="w-full rounded-xl border border-[#d6d6dc] p-3 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <form method="dialog">
              <button type="submit" className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold">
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
              className="px-4 py-2 rounded-full bg-[#8a2413] text-white text-xs font-bold"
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
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,440px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-bkpsdm-sk-title" className="text-base font-extrabold text-[#232327]">
            Catat SK Kenaikan Pangkat
          </h2>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label htmlFor="sk-no-inp" className="block text-xs font-bold text-[#232327] mb-1">
                Nomor SK
              </label>
              <input
                id="sk-no-inp"
                type="text"
                value={skNomor}
                onChange={(e) => setSkNomor(e.target.value)}
                className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label htmlFor="sk-tmt-inp" className="block text-xs font-bold text-[#232327] mb-1">
                TMT Baru
              </label>
              <input
                id="sk-tmt-inp"
                type="date"
                value={skTmt}
                onChange={(e) => setSkTmt(e.target.value)}
                className="w-full rounded-xl border border-[#d6d6dc] px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <form method="dialog">
              <button type="submit" className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold">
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
              className="px-4 py-2 rounded-full bg-[#232327] text-white text-xs font-bold"
            >
              Simpan SK
            </button>
          </div>
        </div>
      </dialog>
    </AppShell>
  );
}
