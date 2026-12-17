"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Lock,
  Download,
  UploadCloud,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  CheckSquare,
  Plus,
  FileText,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeaderBar } from "@/components/PageHeaderBar";
import { RbacGuard } from "@/components/RbacGuard";
import { PdfPreviewMock } from "@/components/PdfPreviewMock";
import { ProposalIntentSummaryCard } from "@/components/ProposalIntentSummaryCard";
import { useDemoSession } from "@/lib/demo-session";
import {
  formatProposalStatus,
  formatVaultStatus,
  getPersonInitials,
  type KpProposalItem,
  type ProposalDocumentItem,
} from "@/lib/mock-data";
import { formatKpIntentSummary } from "@/lib/vault-legal-catalog";
import { runSmoothTransition } from "@/lib/view-transition";
import { useToast } from "@/components/ToastRegion";

type UmpegTab = "kp" | "vault" | "surat";
type SuratPanelMode = { type: "none" } | { type: "create" } | { type: "detail"; id: string };

export default function UmpegWorkspacePage() {
  const {
    user,
    proposals,
    vaultDocs,
    suratList,
    verifyProposalDoc,
    verifyVaultDocUmpeg,
    toggleProfileVerified,
    updateProposalStatus,
    addSuratPengantar,
    updateSuratStatus,
  } = useDemoSession();
  const { pushToast } = useToast();

  const [activeTab, setActiveTab] = useState<UmpegTab>("kp");
  const [kpStatusFilter, setKpStatusFilter] = useState<"all" | "pending" | "ready" | "sent">("all");
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);
  const [focusedDocId, setFocusedDocId] = useState<string>("");
  const [revisionNote, setRevisionNote] = useState("");
  const [vaultFilter, setVaultFilter] = useState<"all" | "pending" | "verified">("all");
  const [selectedVaultDocId, setSelectedVaultDocId] = useState<string | null>(null);

  // State Surat Pengantar khusus OPD milik Admin Umpeg
  const [suratPanelMode, setSuratPanelMode] = useState<SuratPanelMode>({ type: "none" });
  const [selectedForSuratIds, setSelectedForSuratIds] = useState<string[]>([]);
  const [nomorSurat, setNomorSurat] = useState("823/055/DINKES");
  const [tanggalSurat, setTanggalSurat] = useState("2027-02-14");
  const [penandatanganStatus, setPenandatanganStatus] = useState<"DEFINITIF" | "PLT" | "PLH">("DEFINITIF");
  const [revokeReason, setRevokeReason] = useState("");
  const [revokeTargetId, setRevokeTargetId] = useState<string | null>(null);

  const detailKpRef = useRef<HTMLElement>(null);
  const detailVaultRef = useRef<HTMLElement>(null);
  const detailSuratRef = useRef<HTMLElement>(null);
  const revokeDialogRef = useRef<HTMLDialogElement>(null);

  // Scoped strictly to Admin Umpeg's own OPD
  const opdProposals = useMemo(
    () => proposals.filter((p) => p.opd_id === user.opd_id),
    [proposals, user.opd_id],
  );

  const opdVaultDocs = useMemo(
    () => vaultDocs.filter((d) => (d.owner_opd_id ?? "opd-dinkes") === user.opd_id),
    [vaultDocs, user.opd_id],
  );

  const opdSuratList = useMemo(
    () => suratList.filter((s) => s.opd_id === user.opd_id),
    [suratList, user.opd_id],
  );

  const activeSuratProposalIds = useMemo(() => {
    const ids = new Set<string>();
    opdSuratList
      .filter((s) => s.status !== "REVOKED")
      .forEach((s) => s.proposal_ids.forEach((id) => ids.add(id)));
    return ids;
  }, [opdSuratList]);

  const readyForPengantarProposals = useMemo(
    () =>
      opdProposals.filter(
        (p) =>
          p.status === "APPROVED_UMPEG" &&
          p.nip !== user.nip &&
          !p.surat_pengantar_id &&
          !activeSuratProposalIds.has(p.id),
      ),
    [opdProposals, user.nip, activeSuratProposalIds],
  );

  const effectiveSelectedIds = useMemo(() => {
    const eligibleSet = new Set(readyForPengantarProposals.map((p) => p.id));
    const validManual = selectedForSuratIds.filter((id) => eligibleSet.has(id));
    if (validManual.length > 0) return validManual;
    return readyForPengantarProposals.map((p) => p.id);
  }, [readyForPengantarProposals, selectedForSuratIds]);

  if (user.role !== "ADMIN_UMPEG") {
    return (
      <AppShell user={user}>
        <RbacGuard
          title="Verifikasi Kepegawaian OPD"
          requiredSummary="Admin Umpeg OPD"
          reason="Pemeriksaan usulan pegawai di unit kerja sendiri, validasi berkas brankas OPD, dan penerbitan Surat Pengantar hanya tersedia bagi Admin Umpeg OPD."
          suggestedPersonaKey="admin_umpeg"
          suggestedPersonaLabel="Admin Umpeg OPD"
        />
      </AppShell>
    );
  }

  const filteredOpdProposals = opdProposals.filter((p) => {
    if (kpStatusFilter === "pending") return p.status === "SUBMITTED" || p.status === "REVISION" || p.status === "DRAFT";
    if (kpStatusFilter === "ready") return p.status === "APPROVED_UMPEG";
    if (kpStatusFilter === "sent")
      return ["READY_FOR_BKPSDM", "PROSES_SIASN", "BTS_BKN", "TMS", "SK_TERBIT"].includes(p.status);
    return true;
  });

  const selectedProposal: KpProposalItem | null = selectedProposalId
    ? filteredOpdProposals.find((p) => p.id === selectedProposalId) ??
      opdProposals.find((p) => p.id === selectedProposalId) ??
      null
    : null;

  const isSelfProposal = selectedProposal?.nip === user.nip;
  const isAlreadySentToBkpsdm = selectedProposal
    ? ["READY_FOR_BKPSDM", "PROSES_SIASN", "BTS_BKN", "TMS", "SK_TERBIT"].includes(selectedProposal.status)
    : false;

  const activeDoc: ProposalDocumentItem | undefined =
    selectedProposal?.documents.find((d) => d.id === focusedDocId) ?? selectedProposal?.documents[0];

  const filteredVaultDocs = opdVaultDocs.filter((doc) => {
    const needsReview = doc.status_verifikasi === "UNVERIFIED" || doc.status_verifikasi === "REJECTED";
    if (vaultFilter === "pending") return needsReview;
    if (vaultFilter === "verified") return !needsReview;
    return true;
  });

  const selectedVaultDoc = selectedVaultDocId
    ? filteredVaultDocs.find((d) => d.id === selectedVaultDocId) ??
      opdVaultDocs.find((d) => d.id === selectedVaultDocId) ??
      null
    : null;

  const activeSuratDetail =
    suratPanelMode.type === "detail"
      ? opdSuratList.find((s) => s.id === suratPanelMode.id) ?? null
      : null;

  function openProposalDetail(prop: KpProposalItem) {
    if (prop.nip === user.nip) {
      pushToast("Usulan pribadi terkunci", "Usulan milik akun Admin Umpeg harus diperiksa petugas lain.", "warning");
      return;
    }
    runSmoothTransition(() => {
      setSelectedProposalId(prop.id);
      setFocusedDocId(prop.documents[0]?.id ?? "");
    }, detailKpRef);
  }

  function handleDocDecision(doc: ProposalDocumentItem, status: "VALID" | "REJECTED") {
    if (!selectedProposal || isSelfProposal || isAlreadySentToBkpsdm) return;
    if (status === "REJECTED" && !revisionNote.trim()) {
      pushToast("Catatan revisi wajib diisi", "Tulis alasan penolakan agar pegawai dapat memperbaikinya.", "warning");
      return;
    }
    verifyProposalDoc(selectedProposal.id, doc.id, status, revisionNote.trim());
    pushToast(
      status === "VALID" ? "Berkas dinyatakan sesuai" : "Berkas perlu revisi",
      `${doc.label} · ${selectedProposal.nama_lengkap}`,
      status === "VALID" ? "success" : "warning",
    );
    if (status === "REJECTED") setRevisionNote("");
  }

  function handleFinalUmpegDecision(decision: "APPROVED_UMPEG" | "REVISION") {
    if (!selectedProposal || isSelfProposal || isAlreadySentToBkpsdm) return;
    updateProposalStatus(selectedProposal.id, decision);
    if (decision === "APPROVED_UMPEG") {
      setSelectedForSuratIds((prev) => Array.from(new Set([...prev, selectedProposal.id])));
      pushToast(
        "Usulan disetujui Umpeg",
        `${selectedProposal.nama_lengkap} siap dimasukkan ke Surat Pengantar OPD.`,
      );
    } else {
      pushToast(
        "Dikembalikan ke pegawai",
        `${selectedProposal.nama_lengkap} diminta memperbaiki berkas.`,
        "warning",
      );
    }
  }

  function handleToggleProposalForSurat(id: string) {
    setSelectedForSuratIds((prev) => {
      const base = prev.length > 0 ? prev : readyForPengantarProposals.map((p) => p.id);
      return base.includes(id) ? base.filter((x) => x !== id) : [...base, id];
    });
  }

  function handleGenerateDraftSurat() {
    if (effectiveSelectedIds.length === 0) {
      pushToast("Pilih minimal 1 pegawai", "Setujui usulan pegawai terlebih dahulu di tab Usulan.", "warning");
      return;
    }
    const chosenProposals = opdProposals.filter((p) => effectiveSelectedIds.includes(p.id));
    const periodLabel = chosenProposals[0]?.periode_label ?? "1 April 2027";
    const newId = `sp-${Date.now()}`;
    addSuratPengantar({
      id: newId,
      opd_id: user.opd_id,
      opd_nama: user.nama_opd,
      periode_label: periodLabel,
      nomor_surat:
        nomorSurat.trim() ||
        `823/${Date.now().toString().slice(-3)}/${user.opd_id.replace("opd-", "").toUpperCase()}`,
      tanggal_surat: tanggalSurat,
      penandatangan_status: penandatanganStatus,
      penandatangan_jabatan:
        penandatanganStatus === "DEFINITIF"
          ? `Kepala ${user.nama_opd}`
          : penandatanganStatus === "PLT"
            ? `Plt. Sekretaris ${user.nama_opd}`
            : `Plh. Kabag Umum ${user.nama_opd}`,
      status: "DRAFT",
      proposal_count: chosenProposals.length,
      proposal_ids: chosenProposals.map((p) => p.id),
    });
    setSelectedForSuratIds([]);
    pushToast("Draf pengantar dibuat", `Mencakup ${chosenProposals.length} pegawai ${user.nama_opd}.`);
    runSmoothTransition(() => {
      setSuratPanelMode({ type: "detail", id: newId });
    }, detailSuratRef);
  }

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title="Verifikasi Umpeg OPD"
        subtitle={`Pemeriksaan berkas dan surat pengantar ${user.nama_opd}`}
        tabListLabel="Area Kerja Admin Umpeg"
        activeTab={activeTab}
        onTabChange={(nextId) => {
          runSmoothTransition(() => {
            setActiveTab(nextId as UmpegTab);
          });
        }}
        tabs={[
          { id: "kp", label: "Usulan Pegawai", badge: opdProposals.length },
          { id: "vault", label: "Brankas OPD", badge: opdVaultDocs.length },
          { id: "surat", label: "Surat Pengantar", badge: opdSuratList.length },
        ]}
      />

      {/* TAB 1: USULAN PEGAWAI — LEBAR DULU -> KLIK PEGAWAI -> DETAIL MUNCUL DI SAMPING */}
      {activeTab === "kp" && (
        <>
          {!selectedProposal ? (
            <section className="bg-[#f1f1f3] fluid-pad flex-1 cq-panel">
              <div
                style={{ viewTransitionName: "umpeg-kp-master" }}
                className="wide-frame space-y-5 wide-pane-reveal"
              >
                <div className="bg-white rounded-[22px] p-4 sm:p-5 border border-[#e0e0e5] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-[#232327]">
                      Daftar Usulan Masuk ({filteredOpdProposals.length})
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5e5e66]">
                      Pilih kartu pegawai untuk memeriksa isi usulan dan keabsahan berkas di samping.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-56">
                    <label htmlFor="umpeg-kp-filter-wide" className="sr-only">
                      Filter status usulan
                    </label>
                    <select
                      id="umpeg-kp-filter-wide"
                      value={kpStatusFilter}
                      onChange={(e) => setKpStatusFilter(e.target.value as "all" | "pending" | "ready" | "sent")}
                      className="w-full appearance-none rounded-full border border-[#d6d6dc] bg-[#f1f1f3] pl-4 pr-9 py-2.5 text-xs sm:text-sm font-bold text-[#232327]"
                    >
                      <option value="all">Semua ({opdProposals.length})</option>
                      <option value="pending">Perlu Cek Umpeg</option>
                      <option value="ready">Siap Pengantar</option>
                      <option value="sent">Sudah Dikirim</option>
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="auto-grid-cards">
                  {filteredOpdProposals.map((prop) => {
                    const selfOwned = prop.nip === user.nip;
                    const validDocs = prop.documents.filter((d) => d.status === "VALID").length;

                    if (selfOwned) {
                      return (
                        <div
                          key={prop.id}
                          className="rounded-[22px] p-5 bg-[#fbdcd5] border border-[#f2c0ca] flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-base font-extrabold text-[#8a2413]">{prop.nama_lengkap}</div>
                                <p className="text-xs text-[#6b4a00] tabular-nums">
                                  NIP {prop.nip} · {prop.jenis_kp}
                                </p>
                              </div>
                              <Lock className="w-4 h-4 text-[#8a2413] shrink-0 mt-1" aria-hidden="true" />
                            </div>
                            <p className="text-xs text-[#8a2413] pt-1">
                              Usulan milik sendiri dikunci agar verifikasi dilakukan oleh petugas lain.
                            </p>
                          </div>
                          <span className="inline-block w-fit px-3 py-1 rounded-full bg-white text-xs font-bold text-[#8a2413]">
                            Terkunci
                          </span>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() => openProposalDetail(prop)}
                        className="text-left bg-white rounded-[22px] p-5 border border-[#e0e0e5] hover:border-[#232327] hover:shadow-md flex flex-col justify-between gap-4 transition group"
                      >
                        <div className="space-y-2.5 w-full">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-base font-extrabold text-[#232327] truncate">{prop.nama_lengkap}</h3>
                              <p className="text-xs text-[#5e5e66] tabular-nums">NIP {prop.nip}</p>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                                prop.status === "APPROVED_UMPEG"
                                  ? "bg-[#fff3b8] text-[#232327]"
                                  : prop.status === "READY_FOR_BKPSDM" || prop.status === "PROSES_SIASN"
                                    ? "bg-[#e6e6ea] text-[#232327]"
                                    : prop.status === "BTS_BKN" || prop.status === "REVISION"
                                      ? "bg-[#fbdcd5] text-[#8a2413]"
                                      : "bg-[#fff3b8] text-[#6b4a00]"
                              }`}
                            >
                              {formatProposalStatus(prop.status)}
                            </span>
                          </div>

                          <div className="text-xs text-[#5e5e66]">
                            <strong>{formatKpIntentSummary(prop)}</strong> · {prop.golongan_asal} → {prop.golongan_tujuan} ·{" "}
                            {prop.periode_label}
                          </div>

                          <div className="text-xs text-[#5e5e66]">
                            Kelengkapan Berkas:{" "}
                            <strong className="text-[#232327]">
                              {validDocs}/{prop.documents.length} Valid
                            </strong>
                          </div>
                        </div>

                        <div className="w-full flex items-center justify-between text-xs font-extrabold text-[#232327] pt-3 border-t border-[#f3f3f6]">
                          <span>Periksa Detail &amp; Berkas</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : (
            <div className="split-master-detail flex-1">
              {/* Daftar Kiri */}
              <section
                style={{ viewTransitionName: "umpeg-kp-master" }}
                className="bg-white p-5 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => runSmoothTransition(() => setSelectedProposalId(null))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Lihat Semua Usulan</span>
                  </button>
                  <span className="text-xs font-bold text-[#5e5e66]">{filteredOpdProposals.length} item</span>
                </div>

                <div className="space-y-2.5 max-h-[70vh] overflow-y-auto pr-0.5">
                  {filteredOpdProposals.map((prop) => {
                    const selfOwned = prop.nip === user.nip;
                    const active = selectedProposal.id === prop.id;
                    const validDocs = prop.documents.filter((d) => d.status === "VALID").length;

                    if (selfOwned) {
                      return (
                        <div
                          key={prop.id}
                          className="rounded-2xl p-3.5 bg-[#fbdcd5] border border-[#f2c0ca] space-y-1 text-xs text-[#8a2413]"
                        >
                          <div className="font-extrabold">{prop.nama_lengkap}</div>
                          <div>NIP {prop.nip} · Terkunci (Usulan Pribadi)</div>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() => openProposalDetail(prop)}
                        className={`w-full text-left rounded-2xl p-3.5 space-y-1.5 transition ${
                          active
                            ? "bg-white border-2 border-[#232327] shadow-sm"
                            : "bg-white border border-[#d6d6dc] hover:border-[#9e9ab0]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold text-[#232327] truncate">{prop.nama_lengkap}</div>
                            <p className="text-[11px] text-[#5e5e66] tabular-nums">NIP {prop.nip}</p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              prop.status === "APPROVED_UMPEG"
                                ? "bg-[#fff3b8] text-[#232327]"
                                : prop.status === "READY_FOR_BKPSDM" || prop.status === "PROSES_SIASN"
                                  ? "bg-[#e6e6ea] text-[#232327]"
                                  : prop.status === "BTS_BKN" || prop.status === "REVISION"
                                    ? "bg-[#fbdcd5] text-[#8a2413]"
                                    : "bg-[#fff3b8] text-[#6b4a00]"
                            }`}
                          >
                            {formatProposalStatus(prop.status)}
                          </span>
                        </div>

                        <div className="text-[11px] text-[#5e5e66]">
                          {formatKpIntentSummary(prop)} · {prop.golongan_asal} → {prop.golongan_tujuan} · Berkas{" "}
                          {validDocs}/{prop.documents.length} Valid
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Detail Pemeriksaan Usulan & PDF Kanan */}
              <section
                ref={detailKpRef}
                tabIndex={-1}
                className="bg-[#f1f1f3] fluid-pad flex flex-col gap-4 detail-pane-reveal focus:outline-none cq-panel"
              >
                <div className="rounded-2xl bg-white border border-[#e0e0e5] p-4 sm:p-5 space-y-4">
                  <div className="rounded-xl bg-[#fbe57a]/60 p-3.5 flex flex-wrap items-center justify-between gap-3 border border-[#f2c0ca]">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-[#232327] text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                        {getPersonInitials(selectedProposal.nama_lengkap)}
                      </div>
                      <div>
                        <h2 className="text-sm sm:text-base font-extrabold text-[#232327]">
                          {selectedProposal.nama_lengkap}
                        </h2>
                        <p className="text-xs text-[#6b4a00] tabular-nums">
                          NIP {selectedProposal.nip} · {formatProposalStatus(selectedProposal.status)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isSelfProposal || isAlreadySentToBkpsdm}
                        onClick={() => {
                          toggleProfileVerified(selectedProposal.id);
                          pushToast(
                            selectedProposal.is_profile_verified ? "Kunci profil dibuka" : "Profil disetujui",
                            selectedProposal.nama_lengkap,
                          );
                        }}
                        className="px-4 py-2 rounded-full bg-[#232327] hover:bg-[#27272b] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <Lock className="w-3.5 h-3.5 text-[#f7d530]" aria-hidden="true" />
                        <span>
                          {selectedProposal.is_profile_verified ? "Profil Terkunci" : "Setujui & Kunci Profil"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => runSmoothTransition(() => setSelectedProposalId(null))}
                        className="px-3.5 py-2 rounded-full bg-white border border-[#d6d6dc] text-xs font-bold text-[#232327]"
                      >
                        Tutup
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <div className="text-[#5e5e66]">Jabatan &amp; Sub Unit</div>
                      <div className="font-bold text-[#232327] mt-0.5">{selectedProposal.jabatan || "-"}</div>
                      <div className="text-[11px] text-[#5e5e66]">
                        {selectedProposal.sub_unit_kerja || selectedProposal.nama_opd}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5e5e66]">Jalur &amp; Target Pangkat</div>
                      <div className="font-bold text-[#232327] mt-0.5">
                        {formatKpIntentSummary(selectedProposal)}
                      </div>
                      <div className="text-[11px] text-[#5e5e66]">
                        Gol. {selectedProposal.golongan_asal} → {selectedProposal.golongan_tujuan} · TMT{" "}
                        {selectedProposal.tmt_pangkat.slice(0, 10)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5e5e66]">Periode &amp; Pendidikan</div>
                      <div className="font-bold text-[#232327] mt-0.5">{selectedProposal.periode_label}</div>
                      <div className="text-[11px] text-[#5e5e66]">{selectedProposal.pendidikan}</div>
                    </div>
                    <div>
                      <div className="text-[#5e5e66]">Pernyataan &amp; Pengantar</div>
                      <div className="font-bold text-[#232327] mt-0.5">
                        {selectedProposal.is_myasn_declared && selectedProposal.is_hukdis_clear
                          ? "MyASN & Hukdis Lengkap"
                          : "Belum Lengkap"}
                      </div>
                      <div className="text-[11px] text-[#5e5e66]">
                        {selectedProposal.surat_pengantar_nomor
                          ? `Pengantar ${selectedProposal.surat_pengantar_nomor}`
                          : "Belum masuk Pengantar"}
                      </div>
                    </div>
                  </div>

                  <ProposalIntentSummaryCard proposal={selectedProposal} />
                </div>

                <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[440px]">
                  <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="px-1 text-xs font-bold text-[#5e5e66]">
                        Daftar Berkas Usulan ({selectedProposal.documents.length})
                      </div>

                      {selectedProposal.documents.map((doc) => {
                        const focused = activeDoc?.id === doc.id;
                        return (
                          <div
                            key={doc.id}
                            className={`rounded-2xl bg-white p-4 transition ${
                              focused ? "border-2 border-[#232327] space-y-3" : "border border-[#e0e0e5]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setFocusedDocId(doc.id)}
                                className="text-left flex-1 min-w-0"
                              >
                                <div className="text-sm font-extrabold text-[#232327]">{doc.label}</div>
                                <p className="text-[11px] font-mono text-[#5e5e66] truncate mt-0.5">{doc.filename}</p>
                                <p className="text-[11px] text-[#5e5e66] mt-0.5">{doc.preview_subtitle}</p>
                              </button>

                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                  doc.status === "VALID"
                                    ? "bg-[#e6e6ea] text-[#232327]"
                                    : doc.status === "REJECTED"
                                      ? "bg-[#fbdcd5] text-[#8a2413]"
                                      : "bg-[#fff3b8] text-[#6b4a00]"
                                }`}
                              >
                                {doc.status === "VALID" ? "Valid" : doc.status === "REJECTED" ? "Ditolak" : "Menunggu"}
                              </span>
                            </div>

                            {doc.catatan_verifikator && (
                              <div className="rounded-xl bg-[#fbdcd5] px-3 py-2 text-[11px] text-[#8a2413]">
                                <strong>Catatan:</strong> {doc.catatan_verifikator}
                              </div>
                            )}

                            {focused && !isAlreadySentToBkpsdm && !isSelfProposal && (
                              <>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleDocDecision(doc, "VALID")}
                                    className="flex-1 py-2 px-3 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs font-bold"
                                  >
                                    Valid
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDocDecision(doc, "REJECTED")}
                                    className="flex-1 py-2 px-3 rounded-full bg-[#fbdcd5] hover:bg-[#fbe57a] text-[#8a2413] text-xs font-bold"
                                  >
                                    Tolak
                                  </button>
                                </div>
                                <div>
                                  <label htmlFor="umpeg-rev-note" className="sr-only">
                                    Catatan revisi
                                  </label>
                                  <textarea
                                    id="umpeg-rev-note"
                                    rows={2}
                                    value={revisionNote}
                                    onChange={(e) => setRevisionNote(e.target.value)}
                                    placeholder="Catatan revisi (wajib diisi jika menolak)..."
                                    className="w-full rounded-xl border border-[#d6d6dc] bg-[#f1f1f3] px-3 py-2 text-xs text-[#232327]"
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {isAlreadySentToBkpsdm ? (
                      <div className="rounded-2xl bg-[#e6e6ea] p-4 text-xs text-[#232327] font-semibold">
                        Terkirim ke BKPSDM via Pengantar{" "}
                        <strong>No. {selectedProposal.surat_pengantar_nomor ?? "-"}</strong>
                      </div>
                    ) : selectedProposal.status === "APPROVED_UMPEG" ? (
                      <div className="rounded-2xl bg-[#fff3b8] p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs font-bold text-[#232327]">
                          Disetujui Umpeg · Siap dikirim ke BKPSDM
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            runSmoothTransition(() => {
                              setSelectedForSuratIds((prev) =>
                                Array.from(new Set([...prev, selectedProposal.id])),
                              );
                              setActiveTab("surat");
                              setSuratPanelMode({ type: "create" });
                            }, detailSuratRef)
                          }
                          className="px-4 py-2 rounded-full bg-[#232327] text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <span>Kirim via Surat Pengantar</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-white p-3.5 border border-[#e0e0e5] flex items-center gap-2.5">
                        <button
                          type="button"
                          disabled={isSelfProposal}
                          onClick={() => handleFinalUmpegDecision("APPROVED_UMPEG")}
                          className="flex-1 py-2.5 px-4 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs font-bold transition"
                        >
                          Setujui Usulan
                        </button>
                        <button
                          type="button"
                          disabled={isSelfProposal}
                          onClick={() => handleFinalUmpegDecision("REVISION")}
                          className="flex-1 py-2.5 px-4 rounded-full bg-[#fbe57a] hover:bg-[#f7d530] text-[#2c141a] text-xs font-bold transition"
                        >
                          Kembalikan Revisi
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7 flex flex-col">
                    <PdfPreviewMock
                      filename={activeDoc?.filename ?? "BERKAS.pdf"}
                      docTitle={activeDoc?.label ?? "Dokumen Usulan"}
                      subtitle={activeDoc?.preview_subtitle}
                      subjectName={selectedProposal.nama_lengkap}
                      subjectNip={selectedProposal.nip}
                      rankLabel={`${selectedProposal.golongan_asal} → ${selectedProposal.golongan_tujuan}`}
                      opdLabel={selectedProposal.nama_opd}
                      minHeightClass="flex-1 min-h-[380px] lg:min-h-[440px] 2xl:min-h-[540px]"
                    />
                  </div>
                </div>
              </section>
            </div>
          )}
        </>
      )}

      {/* TAB 2: BRANKAS PEGAWAI OPD — LEBAR DULU -> KLIK DOKUMEN -> PRATINJAU DI SAMPING */}
      {activeTab === "vault" && (
        <>
          {!selectedVaultDoc ? (
            <section className="bg-[#f1f1f3] fluid-pad flex-1 cq-panel">
              <div
                style={{ viewTransitionName: "umpeg-vault-master" }}
                className="wide-frame space-y-5 wide-pane-reveal"
              >
                <div className="bg-white rounded-[22px] p-4 sm:p-5 border border-[#e0e0e5] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-[#232327]">
                      Brankas Pegawai ({user.nama_opd})
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5e5e66]">
                      Klik dokumen pegawai untuk membuka pratinjau penuh dan melakukan verifikasi di samping.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <label htmlFor="umpeg-vault-filter-wide" className="sr-only">
                      Filter status brankas
                    </label>
                    <select
                      id="umpeg-vault-filter-wide"
                      value={vaultFilter}
                      onChange={(e) => setVaultFilter(e.target.value as "all" | "pending" | "verified")}
                      className="w-full appearance-none rounded-full border border-[#d6d6dc] bg-[#f1f1f3] pl-4 pr-10 py-2.5 text-xs sm:text-sm font-bold text-[#232327]"
                    >
                      <option value="all">Semua Berkas ({opdVaultDocs.length})</option>
                      <option value="pending">
                        Perlu Verifikasi (
                        {
                          opdVaultDocs.filter(
                            (d) => d.status_verifikasi === "UNVERIFIED" || d.status_verifikasi === "REJECTED",
                          ).length
                        }
                        )
                      </option>
                      <option value="verified">
                        Sudah Terverifikasi (
                        {
                          opdVaultDocs.filter(
                            (d) =>
                              d.status_verifikasi === "VERIFIED_UMPEG" ||
                              d.status_verifikasi === "VERIFIED_OFFICIAL",
                          ).length
                        }
                        )
                      </option>
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="auto-grid-cards">
                  {filteredVaultDocs.map((doc) => {
                    const needsReview = doc.status_verifikasi === "UNVERIFIED" || doc.status_verifikasi === "REJECTED";
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() =>
                          runSmoothTransition(() => setSelectedVaultDocId(doc.id), detailVaultRef)
                        }
                        className="text-left bg-white rounded-[22px] p-5 border border-[#e0e0e5] hover:border-[#232327] hover:shadow-md flex flex-col justify-between gap-3 transition group"
                      >
                        <div className="space-y-2 w-full">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#fff3b8] text-xs font-bold text-[#232327]">
                              {doc.category_label}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                needsReview ? "bg-[#fff3b8] text-[#6b4a00]" : "bg-[#e6e6ea] text-[#232327]"
                              }`}
                            >
                              {formatVaultStatus(doc.status_verifikasi)}
                            </span>
                          </div>

                          <h3 className="text-base font-extrabold text-[#232327]">{doc.nama_doc}</h3>
                          <p className="text-xs font-semibold text-[#5e5e66]">
                            {doc.owner_name} ({doc.owner_nip})
                          </p>
                          <p className="text-xs text-[#5e5e66]">{doc.tmt_or_year}</p>
                        </div>

                        <div className="w-full flex items-center justify-between text-xs font-extrabold text-[#232327] pt-3 border-t border-[#f3f3f6]">
                          <span>Pratinjau &amp; Verifikasi</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : (
            <div className="split-master-detail flex-1">
              <section
                style={{ viewTransitionName: "umpeg-vault-master" }}
                className="bg-white p-5 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] space-y-4"
              >
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setSelectedVaultDocId(null))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lihat Semua Brankas</span>
                </button>

                <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-0.5">
                  {filteredVaultDocs.map((doc) => {
                    const active = doc.id === selectedVaultDoc.id;
                    const needsReview = doc.status_verifikasi === "UNVERIFIED" || doc.status_verifikasi === "REJECTED";
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() =>
                          runSmoothTransition(() => setSelectedVaultDocId(doc.id), detailVaultRef)
                        }
                        className={`w-full text-left rounded-2xl p-3.5 space-y-1 transition ${
                          active
                            ? "bg-white border-2 border-[#232327] shadow-sm"
                            : "bg-white border border-[#d6d6dc] hover:border-[#9e9ab0]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs sm:text-sm font-extrabold text-[#232327]">{doc.nama_doc}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              needsReview ? "bg-[#fff3b8] text-[#6b4a00]" : "bg-[#e6e6ea] text-[#232327]"
                            }`}
                          >
                            {needsReview ? "Cek" : "Sah"}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#5e5e66]">
                          {doc.owner_name} · {doc.tmt_or_year}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section
                ref={detailVaultRef}
                tabIndex={-1}
                className="bg-[#f1f1f3] fluid-pad space-y-4 detail-pane-reveal focus:outline-none cq-panel"
              >
                <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#fff3b8] text-xs font-bold text-[#232327]">
                      {selectedVaultDoc.category_label}
                    </span>
                    <h2 className="text-lg font-extrabold text-[#232327] mt-2">{selectedVaultDoc.nama_doc}</h2>
                    <p className="text-xs text-[#5e5e66]">
                      Pemilik: <strong>{selectedVaultDoc.owner_name}</strong> ({selectedVaultDoc.owner_nip}) ·{" "}
                      {selectedVaultDoc.standardized_filename}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {(selectedVaultDoc.status_verifikasi === "UNVERIFIED" ||
                      selectedVaultDoc.status_verifikasi === "REJECTED") && (
                      <button
                        type="button"
                        onClick={() => {
                          verifyVaultDocUmpeg(selectedVaultDoc.id);
                          pushToast(
                            "Berkas diverifikasi",
                            `${selectedVaultDoc.nama_doc} (${selectedVaultDoc.owner_name})`,
                          );
                        }}
                        className="px-5 py-2.5 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs sm:text-sm font-bold"
                      >
                        Verifikasi Berkas Ini
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => runSmoothTransition(() => setSelectedVaultDocId(null))}
                      className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold text-[#232327]"
                    >
                      Tutup
                    </button>
                  </div>
                </div>

                <PdfPreviewMock
                  filename={selectedVaultDoc.standardized_filename}
                  docTitle={selectedVaultDoc.nama_doc}
                  subjectName={selectedVaultDoc.owner_name}
                  subjectNip={selectedVaultDoc.owner_nip}
                  opdLabel={user.nama_opd}
                  minHeightClass="min-h-[380px] lg:min-h-[440px] 2xl:min-h-[540px]"
                />
              </section>
            </div>
          )}
        </>
      )}

      {/* TAB 3: SURAT PENGANTAR — LEBAR DULU -> KLIK BUAT/SURAT -> DETAIL DI SAMPING */}
      {activeTab === "surat" && (
        <>
          {suratPanelMode.type === "none" ? (
            <section className="bg-[#f1f1f3] fluid-pad flex-1 cq-panel">
              <div
                style={{ viewTransitionName: "umpeg-surat-master" }}
                className="wide-frame space-y-5 wide-pane-reveal"
              >
                <div className="bg-[#fff3b8] rounded-[24px] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border border-[#d6c5f5]">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#232327]">
                      Buat Surat Pengantar Kolektif OPD
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5e5e66] mt-0.5">
                      Saat ini ada <strong>{readyForPengantarProposals.length} pegawai</strong> berstatus Disetujui
                      Umpeg yang siap dimasukkan ke surat pengantar menuju BKPSDM.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runSmoothTransition(() => setSuratPanelMode({ type: "create" }), detailSuratRef)
                    }
                    className="px-5 py-3 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Buat Surat Pengantar Baru</span>
                  </button>
                </div>

                <div className="auto-grid-wide">
                  {opdSuratList.map((surat) => {
                    const members = opdProposals.filter(
                      (p) => surat.proposal_ids.includes(p.id) || p.surat_pengantar_id === surat.id,
                    );
                    return (
                      <button
                        key={surat.id}
                        type="button"
                        onClick={() =>
                          runSmoothTransition(
                            () => setSuratPanelMode({ type: "detail", id: surat.id }),
                            detailSuratRef,
                          )
                        }
                        className="text-left bg-white rounded-[22px] p-5 border border-[#e0e0e5] hover:border-[#232327] hover:shadow-md flex flex-col justify-between gap-4 transition group"
                      >
                        <div className="space-y-2 w-full">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-base font-extrabold text-[#232327]">
                              Nomor {surat.nomor_surat}
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                                surat.status === "REVOKED"
                                  ? "bg-[#fbdcd5] text-[#8a2413]"
                                  : surat.status === "SIGNED_UPLOADED"
                                    ? "bg-[#e6e6ea] text-[#232327]"
                                    : "bg-[#fff3b8] text-[#6b4a00]"
                              }`}
                            >
                              {surat.status === "SIGNED_UPLOADED"
                                ? "Terkirim ke BKPSDM"
                                : surat.status === "REVOKED"
                                  ? "Dibatalkan"
                                  : "Draf (.docx)"}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#5e5e66]">
                            {surat.tanggal_surat} · {surat.penandatangan_jabatan} · Periode {surat.periode_label}
                          </p>
                          <div className="text-xs font-bold text-[#232327]">
                            {Math.max(members.length, surat.proposal_count)} pegawai pengusul
                          </div>
                        </div>

                        <div className="w-full flex items-center justify-between text-xs font-extrabold text-[#232327] pt-3 border-t border-[#f3f3f6]">
                          <span>Lihat Daftar Pegawai &amp; Kirim</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : (
            <div className="split-master-detail flex-1">
              <section
                style={{ viewTransitionName: "umpeg-surat-master" }}
                className="bg-white p-5 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => runSmoothTransition(() => setSuratPanelMode({ type: "none" }))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Semua Pengantar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      runSmoothTransition(() => setSuratPanelMode({ type: "create" }), detailSuratRef)
                    }
                    className="px-3.5 py-2 rounded-full bg-[#232327] text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buat Baru</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {opdSuratList.map((surat) => {
                    const active = suratPanelMode.type === "detail" && suratPanelMode.id === surat.id;
                    return (
                      <button
                        key={surat.id}
                        type="button"
                        onClick={() =>
                          runSmoothTransition(
                            () => setSuratPanelMode({ type: "detail", id: surat.id }),
                            detailSuratRef,
                          )
                        }
                        className={`w-full text-left rounded-2xl p-3.5 space-y-1 transition ${
                          active
                            ? "bg-white border-2 border-[#232327] shadow-sm"
                            : "bg-white border border-[#d6d6dc] hover:border-[#9e9ab0]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#232327]">No. {surat.nomor_surat}</span>
                          <span className="text-[11px] font-bold text-[#5e5e66]">
                            {surat.status === "SIGNED_UPLOADED"
                              ? "Terkirim"
                              : surat.status === "REVOKED"
                                ? "Batal"
                                : "Draf"}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#5e5e66]">
                          {surat.tanggal_surat} · {surat.periode_label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section
                ref={detailSuratRef}
                tabIndex={-1}
                className="bg-[#f1f1f3] fluid-pad space-y-5 detail-pane-reveal focus:outline-none cq-panel"
              >
                {suratPanelMode.type === "create" ? (
                  <div className="bg-white rounded-[24px] p-6 border border-[#e0e0e5] space-y-5 max-w-3xl">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-extrabold text-[#232327]">Buat Surat Pengantar OPD</h2>
                        <p className="text-xs sm:text-sm text-[#5e5e66]">
                          Pilih pegawai yang sudah disetujui untuk dikirim kolektif ke BKPSDM.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => runSmoothTransition(() => setSuratPanelMode({ type: "none" }))}
                        className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold text-[#232327]"
                      >
                        Tutup
                      </button>
                    </div>

                    <div className="rounded-2xl bg-[#fff3b8]/65 p-4 space-y-2.5">
                      <div className="text-xs font-bold text-[#232327]">
                        Pegawai Disetujui Umpeg ({readyForPengantarProposals.length})
                      </div>
                      {readyForPengantarProposals.length === 0 ? (
                        <div className="rounded-xl bg-white p-3.5 text-xs text-[#5e5e66] space-y-2">
                          <p>Belum ada usulan berstatus Disetujui Umpeg yang menunggu pengantar.</p>
                          <button
                            type="button"
                            onClick={() => runSmoothTransition(() => setActiveTab("kp"))}
                            className="font-bold text-[#232327] underline underline-offset-4"
                          >
                            Periksa Usulan Masuk →
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {readyForPengantarProposals.map((p) => {
                            const checked = effectiveSelectedIds.includes(p.id);
                            return (
                              <label
                                key={p.id}
                                className="flex items-start gap-2.5 p-3 rounded-xl bg-white cursor-pointer border border-black/5"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => handleToggleProposalForSurat(p.id)}
                                  className="mt-0.5 w-4 h-4 accent-[#232327]"
                                />
                                <div className="text-xs min-w-0">
                                  <div className="font-bold text-[#232327] truncate">{p.nama_lengkap}</div>
                                  <div className="text-[11px] text-[#5e5e66]">
                                    {p.jenis_kp} · {p.golongan_asal} → {p.golongan_tujuan} · {p.periode_label}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="sp-nomor" className="block text-xs font-bold text-[#232327] mb-1">
                          Nomor Surat Dinas
                        </label>
                        <input
                          id="sp-nomor"
                          name="nomor_surat"
                          type="text"
                          value={nomorSurat}
                          onChange={(e) => setNomorSurat(e.target.value)}
                          className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#232327]"
                        />
                      </div>
                      <div>
                        <label htmlFor="sp-tgl" className="block text-xs font-bold text-[#232327] mb-1">
                          Tanggal Surat
                        </label>
                        <input
                          id="sp-tgl"
                          name="tanggal_surat"
                          type="date"
                          value={tanggalSurat}
                          onChange={(e) => setTanggalSurat(e.target.value)}
                          className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#232327]"
                        />
                      </div>
                      <div>
                        <label htmlFor="sp-ttd" className="block text-xs font-bold text-[#232327] mb-1">
                          Penandatangan
                        </label>
                        <div className="relative">
                          <select
                            id="sp-ttd"
                            name="penandatangan_status"
                            value={penandatanganStatus}
                            onChange={(e) =>
                              setPenandatanganStatus(e.target.value as "DEFINITIF" | "PLT" | "PLH")
                            }
                            className="w-full appearance-none rounded-xl border border-[#d6d6dc] bg-white pl-3.5 pr-9 py-2.5 text-xs font-semibold text-[#232327]"
                          >
                            <option value="DEFINITIF">Definitif — Kepala OPD</option>
                            <option value="PLT">Plt. — Sekretaris OPD</option>
                            <option value="PLH">Plh. — Kepala Bagian</option>
                          </select>
                          <ChevronDown
                            className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={effectiveSelectedIds.length === 0}
                      onClick={handleGenerateDraftSurat}
                      className="px-6 py-3 rounded-full bg-[#232327] hover:bg-[#27272b] disabled:opacity-50 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Buat Draf Pengantar ({effectiveSelectedIds.length} Pegawai)</span>
                    </button>
                  </div>
                ) : activeSuratDetail ? (
                  (() => {
                    const members = opdProposals.filter(
                      (p) =>
                        activeSuratDetail.proposal_ids.includes(p.id) ||
                        p.surat_pengantar_id === activeSuratDetail.id,
                    );
                    return (
                      <div className="bg-white rounded-[24px] p-6 border border-[#e0e0e5] space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <FileText className="w-5 h-5 text-[#232327]" aria-hidden="true" />
                              <h2 className="text-lg font-extrabold text-[#232327]">
                                Surat Pengantar No. {activeSuratDetail.nomor_surat}
                              </h2>
                            </div>
                            <p className="text-xs sm:text-sm text-[#5e5e66] mt-1">
                              {activeSuratDetail.tanggal_surat} · {activeSuratDetail.penandatangan_jabatan} · Periode{" "}
                              {activeSuratDetail.periode_label}
                            </p>
                          </div>

                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              activeSuratDetail.status === "REVOKED"
                                ? "bg-[#fbdcd5] text-[#8a2413]"
                                : activeSuratDetail.status === "SIGNED_UPLOADED"
                                  ? "bg-[#e6e6ea] text-[#232327]"
                                  : "bg-[#fff3b8] text-[#6b4a00]"
                            }`}
                          >
                            {activeSuratDetail.status === "SIGNED_UPLOADED"
                              ? "Terkirim ke BKPSDM"
                              : activeSuratDetail.status === "REVOKED"
                                ? "Dibatalkan"
                                : "Draf (.docx)"}
                          </span>
                        </div>

                        <div className="rounded-2xl bg-[#f1f1f3] p-4 space-y-2.5">
                          <div className="text-xs font-bold text-[#232327] flex items-center gap-1.5">
                            <CheckSquare className="w-4 h-4" aria-hidden="true" />
                            <span>Daftar Pegawai dalam Pengantar ({members.length})</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {members.map((m) => (
                              <div
                                key={m.id}
                                className="rounded-xl bg-white px-3.5 py-2.5 border border-[#e0e0e5] text-xs flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-[#232327] truncate">{m.nama_lengkap}</div>
                                  <div className="text-[11px] text-[#5e5e66]">
                                    {m.jenis_kp} · {m.golongan_asal} → {m.golongan_tujuan}
                                  </div>
                                </div>
                                <span className="px-2 py-0.5 rounded-full bg-[#f1f1f3] text-[10px] font-bold text-[#232327] shrink-0">
                                  {formatProposalStatus(m.status)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#f3f3f6]">
                          {activeSuratDetail.status === "DRAFT" && (
                            <button
                              type="button"
                              onClick={() => {
                                updateSuratStatus(activeSuratDetail.id, "SIGNED_UPLOADED");
                                pushToast(
                                  "Surat pengantar terkirim",
                                  `Nomor ${activeSuratDetail.nomor_surat} beserta daftar pegawai masuk ke antrean Superadmin BKPSDM.`,
                                );
                              }}
                              className="px-5 py-2.5 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
                            >
                              <UploadCloud className="w-4 h-4" aria-hidden="true" />
                              <span>Unggah PDF TTE &amp; Kirim ke BKPSDM</span>
                            </button>
                          )}
                          {activeSuratDetail.status !== "REVOKED" && (
                            <button
                              type="button"
                              onClick={() => {
                                setRevokeTargetId(activeSuratDetail.id);
                                setRevokeReason("");
                                revokeDialogRef.current?.showModal();
                              }}
                              className="px-4 py-2.5 rounded-full bg-[#fbdcd5] text-[#8a2413] text-xs sm:text-sm font-bold"
                            >
                              Batalkan Surat
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => runSmoothTransition(() => setSuratPanelMode({ type: "none" }))}
                            className="ml-auto px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold text-[#232327]"
                          >
                            Tutup
                          </button>
                        </div>
                      </div>
                    );
                  })()
                ) : null}
              </section>
            </div>
          )}
        </>
      )}

      {/* Modal Batalkan Surat */}
      <dialog
        ref={revokeDialogRef}
        aria-labelledby="dlg-revoke-surat-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,420px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-revoke-surat-title" className="text-base font-extrabold text-[#8a2413]">
            Batalkan Surat Pengantar?
          </h2>
          <p className="text-xs text-[#5e5e66]">
            Pembatalan hanya dapat dilakukan jika usulan di dalamnya belum masuk tahap SIASN.
          </p>
          <div>
            <label htmlFor="revoke-reason-input" className="block text-xs font-bold text-[#232327] mb-1">
              Alasan Pembatalan
            </label>
            <textarea
              id="revoke-reason-input"
              rows={3}
              required
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              placeholder="Mis. Revisi nomor surat..."
              className="w-full rounded-xl border border-[#d6d6dc] p-3 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <form method="dialog">
              <button type="submit" autoFocus className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold">
                Batal
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                if (!revokeReason.trim() || !revokeTargetId) return;
                updateSuratStatus(revokeTargetId, "REVOKED");
                revokeDialogRef.current?.close();
                pushToast("Surat pengantar dibatalkan", revokeReason.trim(), "warning");
              }}
              className="px-4 py-2 rounded-full bg-[#8a2413] text-white text-xs font-bold"
            >
              Batalkan Surat
            </button>
          </div>
        </div>
      </dialog>
    </AppShell>
  );
}
