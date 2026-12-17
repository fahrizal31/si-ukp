"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Lock,
  Download,
  UploadCloud,
  ChevronDown,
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
  type VaultDocumentItem,
} from "@/lib/mock-data";
import { formatKpIntentSummary } from "@/lib/vault-legal-catalog";
import { runSmoothTransition } from "@/lib/view-transition";
import { useToast } from "@/components/ToastRegion";

type UmpegTab = "kp" | "vault" | "surat";
type SuratPanelMode = { type: "none" } | { type: "create" } | { type: "detail"; id: string };

interface EmployeeVaultGroup {
  owner_nip: string;
  owner_name: string;
  docs: VaultDocumentItem[];
  pendingCount: number;
  verifiedCount: number;
  categories: {
    category_id: VaultDocumentItem["category_id"];
    category_label: string;
    docs: VaultDocumentItem[];
  }[];
}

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

  // State Brankas OPD per pegawai
  const [vaultFilter, setVaultFilter] = useState<"all" | "pending" | "verified">("all");
  const [selectedVaultEmployeeNip, setSelectedVaultEmployeeNip] = useState<string | null>(null);
  const [selectedVaultCategoryFilter, setSelectedVaultCategoryFilter] = useState<string>("all");
  const [selectedVaultDocId, setSelectedVaultDocId] = useState<string | null>(null);

  // State Surat Pengantar khusus OPD milik Admin Umpeg
  const [suratPanelMode, setSuratPanelMode] = useState<SuratPanelMode>({ type: "none" });
  const [selectedForSuratIds, setSelectedForSuratIds] = useState<string[]>([]);
  const [nomorSurat, setNomorSurat] = useState("823/055/DINKES");
  const [tanggalSurat, setTanggalSurat] = useState("2027-02-14");
  const [penandatanganStatus, setPenandatanganStatus] = useState<"DEFINITIF" | "PLT" | "PLH">("DEFINITIF");
  const [revokeReason, setRevokeReason] = useState("");
  const [revokeTargetId, setRevokeTargetId] = useState<string | null>(null);

  const detailKpRef = useRef<HTMLDivElement>(null);
  const detailVaultRef = useRef<HTMLDivElement>(null);
  const detailSuratRef = useRef<HTMLDivElement>(null);
  const revokeDialogRef = useRef<HTMLDialogElement>(null);

  // Data khusus OPD milik Admin Umpeg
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

  // Pengelompokan Brankas OPD per Pegawai beserta klasifikasi kategori dokumen
  const employeeVaultGroups: EmployeeVaultGroup[] = useMemo(() => {
    const byNip = new Map<string, VaultDocumentItem[]>();
    opdVaultDocs.forEach((doc) => {
      const list = byNip.get(doc.owner_nip) ?? [];
      list.push(doc);
      byNip.set(doc.owner_nip, list);
    });

    const groups: EmployeeVaultGroup[] = [];
    byNip.forEach((allDocs, nip) => {
      const filteredDocs = allDocs.filter((doc) => {
        const needsReview = doc.status_verifikasi === "UNVERIFIED" || doc.status_verifikasi === "REJECTED";
        if (vaultFilter === "pending") return needsReview;
        if (vaultFilter === "verified") return !needsReview;
        return true;
      });
      if (filteredDocs.length === 0) return;

      const catMap = new Map<string, { category_id: VaultDocumentItem["category_id"]; category_label: string; docs: VaultDocumentItem[] }>();
      filteredDocs.forEach((d) => {
        const entry = catMap.get(d.category_id) ?? {
          category_id: d.category_id,
          category_label: d.category_label,
          docs: [],
        };
        entry.docs.push(d);
        catMap.set(d.category_id, entry);
      });

      const pendingCount = allDocs.filter(
        (d) => d.status_verifikasi === "UNVERIFIED" || d.status_verifikasi === "REJECTED",
      ).length;

      groups.push({
        owner_nip: nip,
        owner_name: allDocs[0]?.owner_name ?? nip,
        docs: filteredDocs,
        pendingCount,
        verifiedCount: allDocs.length - pendingCount,
        categories: Array.from(catMap.values()),
      });
    });

    return groups.sort((a, b) => b.pendingCount - a.pendingCount || a.owner_name.localeCompare(b.owner_name));
  }, [opdVaultDocs, vaultFilter]);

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

  const pendingProposalCount = opdProposals.filter(
    (p) => p.status === "SUBMITTED" || p.status === "REVISION" || p.status === "DRAFT",
  ).length;
  const sentProposalCount = opdProposals.filter((p) =>
    ["READY_FOR_BKPSDM", "PROSES_SIASN", "BTS_BKN", "TMS", "SK_TERBIT"].includes(p.status),
  ).length;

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

  const selectedEmployeeGroup: EmployeeVaultGroup | null = selectedVaultEmployeeNip
    ? employeeVaultGroups.find((g) => g.owner_nip === selectedVaultEmployeeNip) ?? null
    : null;

  const visibleEmployeeDocs: VaultDocumentItem[] = selectedEmployeeGroup
    ? selectedVaultCategoryFilter === "all"
      ? selectedEmployeeGroup.docs
      : selectedEmployeeGroup.docs.filter((d) => d.category_id === selectedVaultCategoryFilter)
    : [];

  const selectedVaultDoc = selectedEmployeeGroup
    ? (selectedVaultDocId
        ? visibleEmployeeDocs.find((d) => d.id === selectedVaultDocId)
        : visibleEmployeeDocs[0]) ?? visibleEmployeeDocs[0] ?? null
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

  function openEmployeeVault(group: EmployeeVaultGroup) {
    runSmoothTransition(() => {
      setSelectedVaultEmployeeNip(group.owner_nip);
      setSelectedVaultCategoryFilter("all");
      setSelectedVaultDocId(group.docs[0]?.id ?? null);
    }, detailVaultRef);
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
          { id: "kp", label: "Usulan pegawai", badge: opdProposals.length },
          { id: "vault", label: "Brankas OPD", badge: employeeVaultGroups.length },
          { id: "surat", label: "Surat pengantar", badge: opdSuratList.length },
        ]}
      />

      {/* TAB 1: USULAN PEGAWAI */}
      {activeTab === "kp" && (
        <section className="flex-1 cq-panel pb-6">
          {!selectedProposal ? (
            <div style={{ viewTransitionName: "umpeg-kp-master" }} className="flex flex-col gap-4 wide-pane-reveal">
              {/* 4 KPI Ringkas */}
              <div className="fluid-kpi-row">
                <button
                  type="button"
                  onClick={() => setKpStatusFilter("all")}
                  className="min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] text-left transition hover:brightness-95"
                >
                  <div className="text-[13px] text-[#5e5e66]">Total usulan OPD</div>
                  <strong className="block mt-1.5 text-[24px] font-bold tabular-nums">{opdProposals.length}</strong>
                </button>
                <button
                  type="button"
                  onClick={() => setKpStatusFilter("pending")}
                  className="min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] text-left transition hover:brightness-95"
                >
                  <div className="text-[13px] text-[#5e5e66]">Perlu cek Umpeg</div>
                  <strong className="block mt-1.5 text-[24px] font-bold tabular-nums">{pendingProposalCount}</strong>
                </button>
                <button
                  type="button"
                  onClick={() => setKpStatusFilter("sent")}
                  className="min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] text-left transition hover:brightness-95"
                >
                  <div className="text-[13px] text-[#5e5e66]">Terkirim BKPSDM</div>
                  <strong className="block mt-1.5 text-[24px] font-bold tabular-nums">{sentProposalCount}</strong>
                </button>
                <button
                  type="button"
                  onClick={() => setKpStatusFilter("ready")}
                  className="min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-[#f7d530] text-[#232327] text-left transition hover:brightness-95"
                >
                  <div className="text-[13px] text-[#232327]">Siap pengantar</div>
                  <strong className="block mt-1.5 text-[24px] font-bold tabular-nums">
                    {readyForPengantarProposals.length}
                  </strong>
                </button>
              </div>

              {/* Filter Chip Status Usulan */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ["all", `Semua (${opdProposals.length})`],
                    ["pending", `Perlu cek (${pendingProposalCount})`],
                    ["ready", `Siap pengantar (${readyForPengantarProposals.length})`],
                    ["sent", `Terkirim (${sentProposalCount})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={kpStatusFilter === key}
                    onClick={() => setKpStatusFilter(key)}
                    className={`bento-btn border ${
                      kpStatusFilter === key
                        ? "bg-[#27272b] border-[#27272b] text-white"
                        : "bg-white border-[#d6d6dc] text-[#232327]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Grid Kartu Pegawai */}
              <div className="bento-cards-grid">
                {filteredOpdProposals.map((prop) => {
                  const selfOwned = prop.nip === user.nip;
                  const validDocs = prop.documents.filter((d) => d.status === "VALID").length;

                  return (
                    <article
                      key={prop.id}
                      className={`bg-white rounded-[20px] p-5 border flex flex-col justify-between gap-4 ${
                        selfOwned ? "border-[#c8503a]/50" : "border-[#e0e0e5]"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-[#fbe57a] text-[#232327] font-bold text-xs flex items-center justify-center shrink-0">
                              {getPersonInitials(prop.nama_lengkap)}
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-[15px] font-bold text-[#232327] truncate">{prop.nama_lengkap}</h3>
                              <p className="text-[12px] text-[#5e5e66] tabular-nums">NIP {prop.nip}</p>
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                              selfOwned
                                ? "bg-[#fbdcd5] text-[#8a2413]"
                                : prop.status === "APPROVED_UMPEG"
                                  ? "bg-[#fff3b8] text-[#6b4a00]"
                                  : prop.status === "READY_FOR_BKPSDM" || prop.status === "PROSES_SIASN"
                                    ? "bg-[#e6e6ea] text-[#27272b]"
                                    : prop.status === "BTS_BKN" || prop.status === "REVISION"
                                      ? "bg-[#fbdcd5] text-[#8a2413]"
                                      : "bg-[#fff3b8] text-[#6b4a00]"
                            }`}
                          >
                            {selfOwned ? "Terkunci" : formatProposalStatus(prop.status)}
                          </span>
                        </div>

                        <dl className="m-0 text-[13px] divide-y divide-[#ebebee]">
                          <div className="py-2 flex justify-between gap-2">
                            <dt className="text-[#5e5e66]">Jalur &amp; target</dt>
                            <dd className="m-0 font-bold text-right text-[#232327]">
                              {formatKpIntentSummary(prop)} ({prop.golongan_asal} → {prop.golongan_tujuan})
                            </dd>
                          </div>
                          <div className="py-2 flex justify-between gap-2">
                            <dt className="text-[#5e5e66]">Periode</dt>
                            <dd className="m-0 font-bold text-[#232327]">{prop.periode_label}</dd>
                          </div>
                          <div className="py-2 flex justify-between gap-2">
                            <dt className="text-[#5e5e66]">Berkas</dt>
                            <dd className="m-0 font-bold text-[#232327] tabular-nums">
                              {validDocs}/{prop.documents.length} valid
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {selfOwned ? (
                        <div className="text-[12px] text-[#8a2413] flex items-center gap-1.5 font-medium pt-1">
                          <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Diperiksa petugas lain</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openProposalDetail(prop)}
                          className={`bento-btn w-full ${
                            prop.status === "SUBMITTED" || prop.status === "REVISION"
                              ? "bg-[#27272b] text-white"
                              : "bg-[#ececef] text-[#232327]"
                          }`}
                        >
                          Periksa berkas
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div ref={detailKpRef} tabIndex={-1} className="space-y-4 detail-pane-reveal focus:outline-none">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setSelectedProposalId(null))}
                  className="bento-btn bg-white border border-[#d6d6dc] text-[#232327]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Semua usulan</span>
                </button>

                {!isSelfProposal && !isAlreadySentToBkpsdm && (
                  <button
                    type="button"
                    onClick={() => {
                      toggleProfileVerified(selectedProposal.id);
                      pushToast(
                        selectedProposal.is_profile_verified ? "Kunci profil dibuka" : "Profil disetujui",
                        selectedProposal.nama_lengkap,
                      );
                    }}
                    className={`bento-btn border ${
                      selectedProposal.is_profile_verified
                        ? "bg-[#27272b] border-[#27272b] text-white"
                        : "bg-white border-[#d6d6dc] text-[#232327]"
                    }`}
                  >
                    {selectedProposal.is_profile_verified ? "Profil terkunci" : "Setujui & kunci profil"}
                  </button>
                )}
              </div>

              {/* Ringkasan Pegawai */}
              <div className="bg-white rounded-[20px] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ebebee]">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#fbe57a] text-[#232327] font-bold text-sm flex items-center justify-center shrink-0">
                      {getPersonInitials(selectedProposal.nama_lengkap)}
                    </div>
                    <div>
                      <h2 className="text-[18px] font-bold text-[#232327] m-0">{selectedProposal.nama_lengkap}</h2>
                      <p className="text-[13px] text-[#5e5e66] tabular-nums mt-0.5">
                        NIP {selectedProposal.nip} · {formatProposalStatus(selectedProposal.status)}
                      </p>
                    </div>
                  </div>
                  <div className="text-[13px] text-[#5e5e66]">
                    {selectedProposal.jabatan || "-"} · {selectedProposal.sub_unit_kerja || selectedProposal.nama_opd}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[13px]">
                  <div>
                    <div className="text-[#5e5e66]">Jalur &amp; Target</div>
                    <div className="font-bold text-[#232327] mt-0.5">
                      {formatKpIntentSummary(selectedProposal)} ({selectedProposal.golongan_asal} → {selectedProposal.golongan_tujuan})
                    </div>
                  </div>
                  <div>
                    <div className="text-[#5e5e66]">TMT Pangkat</div>
                    <div className="font-bold text-[#232327] mt-0.5 tabular-nums">
                      {selectedProposal.tmt_pangkat.slice(0, 10)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#5e5e66]">Periode &amp; Pendidikan</div>
                    <div className="font-bold text-[#232327] mt-0.5">
                      {selectedProposal.periode_label} · {selectedProposal.pendidikan}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#5e5e66]">Pernyataan &amp; Pengantar</div>
                    <div className="font-bold text-[#232327] mt-0.5">
                      {selectedProposal.surat_pengantar_nomor
                        ? `Pengantar ${selectedProposal.surat_pengantar_nomor}`
                        : selectedProposal.is_myasn_declared && selectedProposal.is_hukdis_clear
                          ? "Lengkap"
                          : "Belum lengkap"}
                    </div>
                  </div>
                </div>

                <ProposalIntentSummaryCard proposal={selectedProposal} />
              </div>

              {/* Pemeriksaan Berkas Kiri + Pratinjau PDF Kanan */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <div className="bg-white rounded-[20px] p-5 space-y-3">
                    <h3 className="text-[16px] font-bold text-[#232327] m-0">
                      Berkas usulan ({selectedProposal.documents.length})
                    </h3>

                    <div className="divide-y divide-[#ebebee]">
                      {selectedProposal.documents.map((doc) => {
                        const focused = activeDoc?.id === doc.id;
                        return (
                          <div key={doc.id} className="py-3 first:pt-1 last:pb-0 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setFocusedDocId(doc.id)}
                                className="text-left flex-1 min-w-0 group"
                              >
                                <div className={`text-[14px] font-bold ${focused ? "underline" : ""} text-[#232327]`}>
                                  {doc.label}
                                </div>
                                <p className="text-[12px] text-[#5e5e66] truncate mt-0.5">{doc.filename}</p>
                              </button>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                                  doc.status === "VALID"
                                    ? "bg-[#e6e6ea] text-[#27272b]"
                                    : doc.status === "REJECTED"
                                      ? "bg-[#fbdcd5] text-[#8a2413]"
                                      : "bg-[#fff3b8] text-[#6b4a00]"
                                }`}
                              >
                                {doc.status === "VALID" ? "Valid" : doc.status === "REJECTED" ? "Ditolak" : "Menunggu"}
                              </span>
                            </div>

                            {doc.catatan_verifikator && (
                              <div className="rounded-xl bg-[#fbdcd5] px-3 py-2 text-[12px] text-[#8a2413]">
                                {doc.catatan_verifikator}
                              </div>
                            )}

                            {focused && !isAlreadySentToBkpsdm && !isSelfProposal && (
                              <div className="space-y-2 pt-1">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleDocDecision(doc, "VALID")}
                                    className="flex-1 min-h-[38px] rounded-[10px] bg-[#27272b] text-white text-xs font-bold"
                                  >
                                    Valid
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDocDecision(doc, "REJECTED")}
                                    className="flex-1 min-h-[38px] rounded-[10px] bg-[#fbdcd5] text-[#8a2413] text-xs font-bold"
                                  >
                                    Tolak
                                  </button>
                                </div>
                                <textarea
                                  id="umpeg-rev-note"
                                  rows={2}
                                  value={revisionNote}
                                  onChange={(e) => setRevisionNote(e.target.value)}
                                  placeholder="Catatan jika menolak..."
                                  className="w-full rounded-[10px] border border-[#d6d6dc] bg-[#f7f7f8] px-3 py-2 text-xs text-[#232327]"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {isAlreadySentToBkpsdm ? (
                    <div className="rounded-[20px] bg-[#e6e6ea] p-4 text-xs text-[#232327] font-bold">
                      Terkirim ke BKPSDM · Pengantar No. {selectedProposal.surat_pengantar_nomor ?? "-"}
                    </div>
                  ) : selectedProposal.status === "APPROVED_UMPEG" ? (
                    <div className="rounded-[20px] bg-[#f7d530] p-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[13px] font-bold text-[#232327]">Siap masuk surat pengantar</span>
                      <button
                        type="button"
                        onClick={() =>
                          runSmoothTransition(() => {
                            setSelectedForSuratIds((prev) => Array.from(new Set([...prev, selectedProposal.id])));
                            setActiveTab("surat");
                            setSuratPanelMode({ type: "create" });
                          }, detailSuratRef)
                        }
                        className="bento-btn bg-[#27272b] text-white"
                      >
                        Buat pengantar
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-[20px] bg-white p-4 flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={isSelfProposal}
                        onClick={() => handleFinalUmpegDecision("APPROVED_UMPEG")}
                        className="bento-btn flex-1 bg-[#27272b] text-white"
                      >
                        Setujui usulan
                      </button>
                      <button
                        type="button"
                        disabled={isSelfProposal}
                        onClick={() => handleFinalUmpegDecision("REVISION")}
                        className="bento-btn flex-1 bg-[#ececef] text-[#232327]"
                      >
                        Kembalikan
                      </button>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7">
                  <PdfPreviewMock
                    filename={activeDoc?.filename ?? "BERKAS.pdf"}
                    docTitle={activeDoc?.label ?? "Dokumen Usulan"}
                    subtitle={activeDoc?.preview_subtitle}
                    subjectName={selectedProposal.nama_lengkap}
                    subjectNip={selectedProposal.nip}
                    rankLabel={`${selectedProposal.golongan_asal} → ${selectedProposal.golongan_tujuan}`}
                    opdLabel={selectedProposal.nama_opd}
                    minHeightClass="min-h-[420px] lg:min-h-[520px]"
                  />
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: KLASIFIKASI BRANKAS PEGAWAI PER PEGAWAI */}
      {activeTab === "vault" && (
        <section className="flex-1 cq-panel pb-6">
          {!selectedEmployeeGroup ? (
            <div style={{ viewTransitionName: "umpeg-vault-master" }} className="flex flex-col gap-4 wide-pane-reveal">
              {/* Filter Status Sederhana */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ["all", `Semua pegawai (${employeeVaultGroups.length})`],
                      [
                        "pending",
                        `Perlu cek (${opdVaultDocs.filter((d) => d.status_verifikasi === "UNVERIFIED" || d.status_verifikasi === "REJECTED").length})`,
                      ],
                      [
                        "verified",
                        `Terverifikasi (${opdVaultDocs.filter((d) => d.status_verifikasi === "VERIFIED_UMPEG" || d.status_verifikasi === "VERIFIED_OFFICIAL").length})`,
                      ],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={vaultFilter === key}
                      onClick={() => setVaultFilter(key)}
                      className={`bento-btn border ${
                        vaultFilter === key
                          ? "bg-[#27272b] border-[#27272b] text-white"
                          : "bg-white border-[#d6d6dc] text-[#232327]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <span className="text-[13px] text-[#5e5e66]">
                  {employeeVaultGroups.length} pegawai · {opdVaultDocs.length} dokumen {user.nama_opd}
                </span>
              </div>

              {/* Grid Klasifikasi Brankas Per Pegawai */}
              {employeeVaultGroups.length === 0 ? (
                <div className="bg-white rounded-[20px] p-8 text-center text-[14px] text-[#5e5e66]">
                  Tidak ada berkas pada filter status ini.
                </div>
              ) : (
                <div className="bento-cards-grid">
                  {employeeVaultGroups.map((group) => (
                    <article
                      key={group.owner_nip}
                      className="bg-white rounded-[20px] p-5 border border-[#e0e0e5] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-[#fbe57a] text-[#232327] font-bold text-xs flex items-center justify-center shrink-0">
                              {getPersonInitials(group.owner_name)}
                            </div>
                            <div className="min-w-0">
                              <h2 className="text-[16px] font-bold text-[#232327] truncate m-0">
                                {group.owner_name}
                              </h2>
                              <p className="text-[12px] text-[#5e5e66] tabular-nums">
                                NIP {group.owner_nip}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                              group.pendingCount > 0
                                ? "bg-[#fff3b8] text-[#6b4a00]"
                                : "bg-[#e6e6ea] text-[#27272b]"
                            }`}
                          >
                            {group.pendingCount > 0 ? `${group.pendingCount} perlu cek` : "Semua sah"}
                          </span>
                        </div>

                        {/* Klasifikasi Berkas per Kategori Pegawai */}
                        <dl className="m-0 divide-y divide-[#ebebee] text-[13px]">
                          {group.categories.map((cat) => (
                            <div key={cat.category_id} className="py-2 flex items-center justify-between gap-2">
                              <dt className="text-[#5e5e66] truncate">{cat.category_label}</dt>
                              <dd className="m-0 font-bold text-[#232327] shrink-0 tabular-nums">
                                {cat.docs.length} berkas
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <button
                        type="button"
                        onClick={() => openEmployeeVault(group)}
                        className={`bento-btn w-full ${
                          group.pendingCount > 0
                            ? "bg-[#27272b] text-white"
                            : "bg-[#ececef] text-[#232327]"
                        }`}
                      >
                        Buka brankas pegawai
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div ref={detailVaultRef} tabIndex={-1} className="space-y-4 detail-pane-reveal focus:outline-none">
              {/* Bar Atas Detail Pegawai + Chip Klasifikasi Kategori */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    runSmoothTransition(() => {
                      setSelectedVaultEmployeeNip(null);
                      setSelectedVaultDocId(null);
                    })
                  }
                  className="bento-btn bg-white border border-[#d6d6dc] text-[#232327]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Semua pegawai</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedVaultCategoryFilter("all");
                      setSelectedVaultDocId(selectedEmployeeGroup.docs[0]?.id ?? null);
                    }}
                    className={`bento-btn border ${
                      selectedVaultCategoryFilter === "all"
                        ? "bg-[#27272b] border-[#27272b] text-white"
                        : "bg-white border-[#d6d6dc] text-[#232327]"
                    }`}
                  >
                    Semua ({selectedEmployeeGroup.docs.length})
                  </button>
                  {selectedEmployeeGroup.categories.map((cat) => (
                    <button
                      key={cat.category_id}
                      type="button"
                      onClick={() => {
                        setSelectedVaultCategoryFilter(cat.category_id);
                        setSelectedVaultDocId(cat.docs[0]?.id ?? null);
                      }}
                      className={`bento-btn border ${
                        selectedVaultCategoryFilter === cat.category_id
                          ? "bg-[#27272b] border-[#27272b] text-white"
                          : "bg-white border-[#d6d6dc] text-[#232327]"
                      }`}
                    >
                      {cat.category_label} ({cat.docs.length})
                    </button>
                  ))}
                </div>
              </div>

              {/* 2 Kolom: Kiri Klasifikasi Berkas Pegawai, Kanan Pratinjau & Verifikasi */}
              <div className="grid grid-cols-1 xl:grid-cols-[420px_minmax(0,1fr)] gap-4 items-start">
                <section className="bg-white rounded-[20px] p-5 space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#ebebee]">
                    <div className="w-10 h-10 rounded-full bg-[#fbe57a] text-[#232327] font-bold text-xs flex items-center justify-center shrink-0">
                      {getPersonInitials(selectedEmployeeGroup.owner_name)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[16px] font-bold text-[#232327] truncate m-0">
                        {selectedEmployeeGroup.owner_name}
                      </h2>
                      <p className="text-[12px] text-[#5e5e66] tabular-nums">
                        NIP {selectedEmployeeGroup.owner_nip}
                      </p>
                    </div>
                  </div>

                  {/* Berkas Dikelompokkan Berdasarkan Klasifikasi Kategori */}
                  <div className="space-y-4 max-h-[64vh] overflow-y-auto pr-1">
                    {selectedEmployeeGroup.categories
                      .filter(
                        (cat) =>
                          selectedVaultCategoryFilter === "all" ||
                          cat.category_id === selectedVaultCategoryFilter,
                      )
                      .map((cat) => (
                        <div key={cat.category_id} className="space-y-1.5">
                          <div className="text-[12px] font-bold text-[#5e5e66] uppercase tracking-wide">
                            {cat.category_label}
                          </div>
                          <div className="divide-y divide-[#ebebee] rounded-[14px] border border-[#e0e0e5] overflow-hidden">
                            {cat.docs.map((doc) => {
                              const active = selectedVaultDoc?.id === doc.id;
                              const needsReview =
                                doc.status_verifikasi === "UNVERIFIED" ||
                                doc.status_verifikasi === "REJECTED";
                              return (
                                <button
                                  key={doc.id}
                                  type="button"
                                  onClick={() => setSelectedVaultDocId(doc.id)}
                                  className={`w-full text-left px-3.5 py-3 flex items-center justify-between gap-2 transition ${
                                    active ? "bg-[#f7d530]/25" : "bg-white hover:bg-[#f7f7f8]"
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-[13px] font-bold text-[#232327] truncate">
                                      {doc.nama_doc}
                                    </div>
                                    <div className="text-[11px] text-[#5e5e66]">
                                      {doc.tmt_or_year} · v{doc.version}
                                    </div>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                                      needsReview
                                        ? "bg-[#fff3b8] text-[#6b4a00]"
                                        : "bg-[#e6e6ea] text-[#27272b]"
                                    }`}
                                  >
                                    {needsReview ? "Cek" : "Sah"}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                  </div>
                </section>

                <section className="space-y-4 min-w-0">
                  {selectedVaultDoc ? (
                    <>
                      <div className="bg-white rounded-[20px] p-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[12px] text-[#5e5e66]">
                            {selectedVaultDoc.category_label} · {formatVaultStatus(selectedVaultDoc.status_verifikasi)}
                          </div>
                          <h3 className="text-[18px] font-bold text-[#232327] mt-0.5 m-0">
                            {selectedVaultDoc.nama_doc}
                          </h3>
                          <p className="text-[12px] text-[#5e5e66] truncate mt-0.5">
                            {selectedVaultDoc.standardized_filename}
                          </p>
                        </div>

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
                            className="bento-btn bg-[#27272b] text-white shrink-0"
                          >
                            Verifikasi berkas
                          </button>
                        )}
                      </div>

                      <PdfPreviewMock
                        filename={selectedVaultDoc.standardized_filename}
                        docTitle={selectedVaultDoc.nama_doc}
                        subjectName={selectedVaultDoc.owner_name}
                        subjectNip={selectedVaultDoc.owner_nip}
                        opdLabel={user.nama_opd}
                        minHeightClass="min-h-[400px] lg:min-h-[500px]"
                      />
                    </>
                  ) : (
                    <div className="bg-white rounded-[20px] p-8 text-center text-[13px] text-[#5e5e66]">
                      Pilih dokumen dari daftar klasifikasi di sebelah kiri.
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: SURAT PENGANTAR */}
      {activeTab === "surat" && (
        <section className="flex-1 cq-panel pb-6">
          {suratPanelMode.type === "none" ? (
            <div style={{ viewTransitionName: "umpeg-surat-master" }} className="flex flex-col gap-4 wide-pane-reveal">
              <div className="rounded-[20px] bg-[#f7d530] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-[18px] font-bold text-[#232327] m-0">
                    Surat Pengantar Kolektif OPD
                  </h2>
                  <p className="text-[13px] text-[#232327]/85 mt-1 m-0">
                    {readyForPengantarProposals.length} pegawai berstatus Disetujui Umpeg siap dikirim ke BKPSDM.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runSmoothTransition(() => setSuratPanelMode({ type: "create" }), detailSuratRef)
                  }
                  className="bento-btn bg-[#27272b] text-white"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Buat surat pengantar</span>
                </button>
              </div>

              <div className="bento-cards-grid">
                {opdSuratList.map((surat) => {
                  const members = opdProposals.filter(
                    (p) => surat.proposal_ids.includes(p.id) || p.surat_pengantar_id === surat.id,
                  );
                  return (
                    <article
                      key={surat.id}
                      className="bg-white rounded-[20px] p-5 border border-[#e0e0e5] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-[16px] font-bold text-[#232327] m-0">
                              No. {surat.nomor_surat}
                            </h3>
                            <p className="text-[12px] text-[#5e5e66] mt-0.5">{surat.tanggal_surat}</p>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                              surat.status === "REVOKED"
                                ? "bg-[#fbdcd5] text-[#8a2413]"
                                : surat.status === "SIGNED_UPLOADED"
                                  ? "bg-[#e6e6ea] text-[#27272b]"
                                  : "bg-[#fff3b8] text-[#6b4a00]"
                            }`}
                          >
                            {surat.status === "SIGNED_UPLOADED"
                              ? "Terkirim BKPSDM"
                              : surat.status === "REVOKED"
                                ? "Dibatalkan"
                                : "Draf"}
                          </span>
                        </div>

                        <dl className="m-0 divide-y divide-[#ebebee] text-[13px]">
                          <div className="py-2 flex justify-between gap-2">
                            <dt className="text-[#5e5e66]">Periode</dt>
                            <dd className="m-0 font-bold text-[#232327]">{surat.periode_label}</dd>
                          </div>
                          <div className="py-2 flex justify-between gap-2">
                            <dt className="text-[#5e5e66]">Penandatangan</dt>
                            <dd className="m-0 font-bold text-right text-[#232327]">{surat.penandatangan_jabatan}</dd>
                          </div>
                          <div className="py-2 flex justify-between gap-2">
                            <dt className="text-[#5e5e66]">Pengusul</dt>
                            <dd className="m-0 font-bold text-[#232327] tabular-nums">
                              {Math.max(members.length, surat.proposal_count)} pegawai
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          runSmoothTransition(
                            () => setSuratPanelMode({ type: "detail", id: surat.id }),
                            detailSuratRef,
                          )
                        }
                        className={`bento-btn w-full ${
                          surat.status === "DRAFT"
                            ? "bg-[#27272b] text-white"
                            : "bg-[#ececef] text-[#232327]"
                        }`}
                      >
                        {surat.status === "DRAFT" ? "Kirim pengantar" : "Lihat rincian"}
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div ref={detailSuratRef} tabIndex={-1} className="space-y-4 detail-pane-reveal focus:outline-none">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setSuratPanelMode({ type: "none" }))}
                  className="bento-btn bg-white border border-[#d6d6dc] text-[#232327]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Semua pengantar</span>
                </button>
              </div>

              {suratPanelMode.type === "create" ? (
                <div className="bg-white rounded-[20px] p-6 space-y-5 max-w-4xl">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#232327] m-0">Buat Surat Pengantar OPD</h2>
                    <p className="text-[13px] text-[#5e5e66] mt-1">
                      Pilih pegawai yang sudah disetujui untuk dikirim kolektif ke BKPSDM.
                    </p>
                  </div>

                  <div className="rounded-[16px] bg-[#f7f7f8] p-4 space-y-2.5">
                    <div className="text-[13px] font-bold text-[#232327]">
                      Pegawai disetujui Umpeg ({readyForPengantarProposals.length})
                    </div>
                    {readyForPengantarProposals.length === 0 ? (
                      <div className="rounded-xl bg-white p-3.5 text-xs text-[#5e5e66] flex items-center justify-between gap-2">
                        <span>Belum ada usulan berstatus Disetujui Umpeg.</span>
                        <button
                          type="button"
                          onClick={() => runSmoothTransition(() => setActiveTab("kp"))}
                          className="font-bold text-[#232327] underline underline-offset-4"
                        >
                          Periksa Usulan Pegawai →
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {readyForPengantarProposals.map((p) => {
                          const checked = effectiveSelectedIds.includes(p.id);
                          return (
                            <label
                              key={p.id}
                              className="flex items-start gap-2.5 p-3 rounded-xl bg-white cursor-pointer border border-[#e0e0e5]"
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
                        className="w-full min-h-[44px] rounded-[12px] border border-[#d0d0d6] bg-white px-3.5 text-xs font-semibold text-[#232327]"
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
                        className="w-full min-h-[44px] rounded-[12px] border border-[#d0d0d6] bg-white px-3.5 text-xs font-semibold text-[#232327]"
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
                          className="w-full appearance-none min-h-[44px] rounded-[12px] border border-[#d0d0d6] bg-white pl-3.5 pr-9 text-xs font-semibold text-[#232327]"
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
                    className="bento-btn bg-[#27272b] text-white disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Buat draf pengantar ({effectiveSelectedIds.length} pegawai)</span>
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
                    <div className="bg-white rounded-[20px] p-6 space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-[#ebebee]">
                        <div>
                          <div className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-[#232327]" aria-hidden="true" />
                            <h2 className="text-[18px] font-bold text-[#232327] m-0">
                              Surat Pengantar No. {activeSuratDetail.nomor_surat}
                            </h2>
                          </div>
                          <p className="text-[13px] text-[#5e5e66] mt-1">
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

                      <div className="space-y-2.5">
                        <div className="text-[13px] font-bold text-[#232327] flex items-center gap-1.5">
                          <CheckSquare className="w-4 h-4" aria-hidden="true" />
                          <span>Daftar pegawai dalam pengantar ({members.length})</span>
                        </div>
                        <div className="divide-y divide-[#ebebee] rounded-[14px] border border-[#e0e0e5]">
                          {members.map((m) => (
                            <div key={m.id} className="px-4 py-3 text-xs flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-bold text-[#232327] truncate">{m.nama_lengkap}</div>
                                <div className="text-[11px] text-[#5e5e66]">
                                  {m.jenis_kp} · {m.golongan_asal} → {m.golongan_tujuan}
                                </div>
                              </div>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#f1f1f3] text-[11px] font-bold text-[#232327] shrink-0">
                                {formatProposalStatus(m.status)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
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
                            className="bento-btn bg-[#27272b] text-white"
                          >
                            <UploadCloud className="w-4 h-4" aria-hidden="true" />
                            <span>Unggah PDF TTE &amp; kirim ke BKPSDM</span>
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
                            className="bento-btn bg-[#fbdcd5] text-[#8a2413]"
                          >
                            Batalkan surat
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()
              ) : null}
            </div>
          )}
        </section>
      )}

      {/* Modal Batalkan Surat */}
      <dialog
        ref={revokeDialogRef}
        aria-labelledby="dlg-revoke-surat-title"
        className="m-auto rounded-[20px] p-0 w-[min(92dvw,420px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-revoke-surat-title" className="text-base font-bold text-[#8a2413]">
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
              className="w-full rounded-[12px] border border-[#d0d0d6] p-3 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <form method="dialog">
              <button type="submit" autoFocus className="bento-btn bg-[#ececef] text-[#232327]">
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
              className="bento-btn bg-[#8a2413] text-white"
            >
              Batalkan surat
            </button>
          </div>
        </div>
      </dialog>
    </AppShell>
  );
}
