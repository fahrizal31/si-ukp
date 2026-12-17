"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Search,
  UploadCloud,
  Eye,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  FolderOpen,
  Scale,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeaderBar } from "@/components/PageHeaderBar";
import { PdfPreviewMock } from "@/components/PdfPreviewMock";
import { useDemoSession } from "@/lib/demo-session";
import {
  MASTER_RANKS,
  formatCompressionLabel,
  formatVaultStatus,
  getPersonalVaultDocs,
  type VaultDocumentItem,
} from "@/lib/mock-data";
import {
  VAULT_LEGAL_BASIS,
  buildVaultSlotCatalog,
  matchVaultDocToSlot,
  type VaultLegalSlotTemplate,
} from "@/lib/vault-legal-catalog";
import { runSmoothTransition } from "@/lib/view-transition";
import { useToast } from "@/components/ToastRegion";

type CategoryFilter = "all" | "single" | "chrono" | "jabatan" | "pendidikan" | "yearly";

const CATEGORY_LABELS: Record<Exclude<CategoryFilter, "all">, string> = {
  single: "Identitas & Dasar",
  chrono: "Kepangkatan & Gaji",
  jabatan: "Jabatan & Kompetensi",
  pendidikan: "Pendidikan & Ijazah",
  yearly: "Kinerja SKP",
};

type VaultDisplayEntry =
  | {
      hasFile: true;
      id: string;
      doc: VaultDocumentItem;
      legalSlot?: VaultLegalSlotTemplate;
    }
  | {
      hasFile: false;
      id: string;
      slot: VaultLegalSlotTemplate;
    };

const RANK_GROUPS: { groupLabel: string; prefix: string }[] = [
  { groupLabel: "Golongan I (Juru)", prefix: "I/" },
  { groupLabel: "Golongan II (Pengatur)", prefix: "II/" },
  { groupLabel: "Golongan III (Penata)", prefix: "III/" },
  { groupLabel: "Golongan IV (Pembina)", prefix: "IV/" },
];

export default function VaultPage() {
  const { user, vaultDocs, addVaultDoc, replaceVaultDoc } = useDemoSession();
  const { pushToast } = useToast();

  const [category, setCategory] = useState<CategoryFilter>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [showLegalBasis, setShowLegalBasis] = useState(false);
  const [showRankBoardOnAll, setShowRankBoardOnAll] = useState(false);

  const [historyDoc, setHistoryDoc] = useState<VaultDocumentItem | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<VaultDocumentItem | null>(null);
  const [uploadSlotTarget, setUploadSlotTarget] = useState<VaultLegalSlotTemplate | null>(null);
  const [isCustomAddMode, setIsCustomAddMode] = useState(false);

  const [docTypeCode, setDocTypeCode] = useState("SK_KP_CUSTOM");
  const [customCategory, setCustomCategory] =
    useState<VaultDocumentItem["category_id"]>("chrono");
  const [customDocTitle, setCustomDocTitle] = useState("");
  const [customRankCode, setCustomRankCode] = useState("I/a");
  const [nomorDokumen, setNomorDokumen] = useState("");
  const [tmtOrYear, setTmtOrYear] = useState("2026");
  const [simulatedSizeMb, setSimulatedSizeMb] = useState<number>(1.4);
  const [selectedFileName, setSelectedFileName] = useState<string>("");

  const detailPaneRef = useRef<HTMLElement>(null);
  const historyDialogRef = useRef<HTMLDialogElement>(null);
  const uploadDialogRef = useRef<HTMLDialogElement>(null);

  const visibleVaultDocs = getPersonalVaultDocs(user, vaultDocs);

  const slotCatalog = useMemo(
    () => buildVaultSlotCatalog(user.status_kepegawaian),
    [user.status_kepegawaian],
  );

  const uploadedEntries: VaultDisplayEntry[] = visibleVaultDocs.map((doc) => ({
    hasFile: true,
    id: doc.id,
    doc,
    legalSlot: slotCatalog.find((slot) => matchVaultDocToSlot(doc, slot)),
  }));

  const missingEntries: VaultDisplayEntry[] = slotCatalog
    .filter((slot) => !visibleVaultDocs.some((doc) => matchVaultDocToSlot(doc, slot)))
    .sort((a, b) => Number(Boolean(b.isCoreMandatory)) - Number(Boolean(a.isCoreMandatory)))
    .map((slot) => ({ hasFile: false, id: slot.slotId, slot }));

  const allEntries: VaultDisplayEntry[] = [...uploadedEntries, ...missingEntries];

  const coreSlots = slotCatalog.filter((s) => s.isCoreMandatory);
  const coreUploadedCount = coreSlots.filter((slot) =>
    visibleVaultDocs.some((doc) => matchVaultDocToSlot(doc, slot)),
  ).length;
  const corePercent = Math.round((coreUploadedCount / Math.max(coreSlots.length, 1)) * 100);

  const rankSlots = slotCatalog.filter((s) => s.isRankStep);
  const rankUploadedCount = rankSlots.filter((slot) =>
    visibleVaultDocs.some((doc) => matchVaultDocToSlot(doc, slot)),
  ).length;

  const categoryTiles: { id: CategoryFilter; label: string; count: number }[] = [
    { id: "all", label: "Semua Arsip", count: allEntries.length },
    {
      id: "single",
      label: "SK Dasar",
      count: allEntries.filter((e) => (e.hasFile ? e.doc.category_id : e.slot.category_id) === "single")
        .length,
    },
    {
      id: "chrono",
      label: "Pangkat & Gaji",
      count: allEntries.filter((e) => (e.hasFile ? e.doc.category_id : e.slot.category_id) === "chrono")
        .length,
    },
    {
      id: "jabatan",
      label: "Jabatan",
      count: allEntries.filter((e) => (e.hasFile ? e.doc.category_id : e.slot.category_id) === "jabatan")
        .length,
    },
    {
      id: "pendidikan",
      label: "Pendidikan",
      count: allEntries.filter(
        (e) => (e.hasFile ? e.doc.category_id : e.slot.category_id) === "pendidikan",
      ).length,
    },
    {
      id: "yearly",
      label: "SKP Tahunan",
      count: allEntries.filter((e) => (e.hasFile ? e.doc.category_id : e.slot.category_id) === "yearly")
        .length,
    },
  ];

  const verifiedCount = visibleVaultDocs.filter(
    (d) => d.status_verifikasi === "VERIFIED_OFFICIAL" || d.status_verifikasi === "VERIFIED_UMPEG",
  ).length;
  const unverifiedCount = visibleVaultDocs.filter((d) => d.status_verifikasi === "UNVERIFIED").length;
  const rejectedCount = visibleVaultDocs.filter((d) => d.status_verifikasi === "REJECTED").length;
  const missingCount = missingEntries.length;

  const filteredEntries = allEntries.filter((entry) => {
    const entryCat = entry.hasFile ? entry.doc.category_id : entry.slot.category_id;
    const matchCategory = category === "all" || entryCat === category;

    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "uploaded" && entry.hasFile) ||
      (statusFilter === "missing" && !entry.hasFile) ||
      (statusFilter === "core" &&
        ((entry.hasFile && entry.legalSlot?.isCoreMandatory) ||
          (!entry.hasFile && entry.slot.isCoreMandatory))) ||
      (entry.hasFile &&
        ((statusFilter === "verified" &&
          (entry.doc.status_verifikasi === "VERIFIED_OFFICIAL" ||
            entry.doc.status_verifikasi === "VERIFIED_UMPEG")) ||
          (statusFilter === "unverified" && entry.doc.status_verifikasi === "UNVERIFIED") ||
          (statusFilter === "rejected" && entry.doc.status_verifikasi === "REJECTED")));

    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      (entry.hasFile
        ? entry.doc.standardized_filename.toLowerCase().includes(q) ||
          entry.doc.nama_doc.toLowerCase().includes(q) ||
          entry.doc.nomor_dokumen.toLowerCase().includes(q) ||
          entry.doc.tmt_or_year.toLowerCase().includes(q) ||
          (entry.legalSlot?.dasarHukum.toLowerCase().includes(q) ?? false)
        : entry.slot.nama_doc.toLowerCase().includes(q) ||
          entry.slot.category_label.toLowerCase().includes(q) ||
          entry.slot.defaultYearOrTmt.toLowerCase().includes(q) ||
          entry.slot.dasarHukum.toLowerCase().includes(q) ||
          entry.slot.jalurTerkait.toLowerCase().includes(q));

    return matchCategory && matchStatus && matchQuery;
  });

  const selectedEntry =
    (selectedEntryId
      ? filteredEntries.find((e) => e.id === selectedEntryId) ??
        allEntries.find((e) => e.id === selectedEntryId)
      : null) ?? null;

  const selectedCustomTemplate = useMemo(
    () => slotCatalog.find((s) => s.slotId === docTypeCode),
    [slotCatalog, docTypeCode],
  );

  const selectedBehavior: VaultDocumentItem["storage_behavior"] = (() => {
    if (replaceTarget) return replaceTarget.storage_behavior;
    if (uploadSlotTarget) return uploadSlotTarget.storage_behavior;
    if (docTypeCode === "SK_KP_RANK") return "CHRONOLOGICAL";
    if (selectedCustomTemplate) return selectedCustomTemplate.storage_behavior;
    if (customCategory === "yearly") return "PERIODIC_YEARLY";
    if (customCategory === "chrono" || customCategory === "jabatan" || customCategory === "pendidikan") {
      return "CHRONOLOGICAL";
    }
    return "SINGLE";
  })();

  function openEntryActionModal(entry: VaultDisplayEntry) {
    setIsCustomAddMode(false);
    if (entry.hasFile) {
      setReplaceTarget(entry.doc);
      setUploadSlotTarget(null);
      setDocTypeCode(entry.doc.kode_doc);
      setNomorDokumen(entry.doc.nomor_dokumen);
      setTmtOrYear(entry.doc.tmt_or_year);
    } else {
      setReplaceTarget(null);
      setUploadSlotTarget(entry.slot);
      setDocTypeCode(entry.slot.kode_doc);
      setNomorDokumen("");
      setTmtOrYear(entry.slot.defaultYearOrTmt);
    }
    setSimulatedSizeMb(1.4);
    setSelectedFileName("");
    uploadDialogRef.current?.showModal();
  }

  function openCustomUploadModal(defaultCat?: VaultDocumentItem["category_id"]) {
    setReplaceTarget(null);
    setUploadSlotTarget(null);
    setIsCustomAddMode(true);
    const activeCat = defaultCat ?? (category !== "all" ? category : "chrono");
    setCustomCategory(activeCat);
    if (activeCat === "chrono" && user.status_kepegawaian === "PNS") {
      setDocTypeCode("SK_KP_RANK");
      setCustomRankCode(user.current_rank?.kode_golongan ?? "I/a");
      setTmtOrYear("TMT 01 Apr 2024");
    } else if (activeCat === "yearly") {
      setDocTypeCode("SKP_TAHUN_BEBAS");
      setTmtOrYear("2026");
    } else {
      const firstMatch = slotCatalog.find((s) => s.category_id === activeCat);
      setDocTypeCode(firstMatch?.slotId ?? "DOKUMEN_KUSTOM");
      setTmtOrYear(firstMatch?.defaultYearOrTmt ?? "2026");
    }
    setCustomDocTitle("");
    setNomorDokumen("");
    setSimulatedSizeMb(1.4);
    setSelectedFileName("");
    uploadDialogRef.current?.showModal();
  }

  function handleSaveUpload(e: React.FormEvent) {
    e.preventDefault();
    const sizeText = `${simulatedSizeMb.toFixed(2)} MB`;

    if (replaceTarget) {
      const newFilename = selectedFileName || replaceTarget.standardized_filename;
      replaceVaultDoc(
        replaceTarget.id,
        newFilename,
        sizeText,
        nomorDokumen.trim() || replaceTarget.nomor_dokumen,
        tmtOrYear.trim() || replaceTarget.tmt_or_year,
      );
      pushToast(`Versi v${replaceTarget.version + 1} diunggah`, replaceTarget.nama_doc);
      uploadDialogRef.current?.close();
      return;
    }

    let finalCode = uploadSlotTarget?.kode_doc ?? "DOKUMEN_ASN";
    let finalName = uploadSlotTarget?.nama_doc ?? "Dokumen Kepegawaian";
    let finalCategoryId: VaultDocumentItem["category_id"] =
      uploadSlotTarget?.category_id ?? customCategory;
    let finalCategoryLabel =
      uploadSlotTarget?.category_label ?? CATEGORY_LABELS[customCategory];

    if (isCustomAddMode) {
      if (docTypeCode === "SK_KP_RANK") {
        const rankObj = MASTER_RANKS.find((r) => r.kode_golongan === customRankCode);
        const cleanGol = customRankCode.replace("/", "").toUpperCase();
        finalCode = `SK_KP_${cleanGol}`;
        finalName = `SK Kenaikan Pangkat Gol. ${customRankCode}${rankObj ? ` (${rankObj.nama_pangkat})` : ""}`;
        finalCategoryId = "chrono";
        finalCategoryLabel = "Kepangkatan & Gaji";
      } else if (docTypeCode === "SKP_TAHUN_BEBAS") {
        finalCode = "SKP_TAHUNAN";
        finalName = `SKP e-Kinerja Tahun ${tmtOrYear.replace(/^Tahun\s+/i, "")}`;
        finalCategoryId = "yearly";
        finalCategoryLabel = "Kinerja SKP";
      } else if (docTypeCode === "DOKUMEN_KUSTOM") {
        finalCode = `KUSTOM_${customCategory.toUpperCase()}`;
        finalName = customDocTitle.trim() || `Dokumen ${CATEGORY_LABELS[customCategory]}`;
        finalCategoryId = customCategory;
        finalCategoryLabel = CATEGORY_LABELS[customCategory];
      } else if (selectedCustomTemplate) {
        finalCode = selectedCustomTemplate.kode_doc;
        finalName = selectedCustomTemplate.nama_doc;
        finalCategoryId = selectedCustomTemplate.category_id;
        finalCategoryLabel = selectedCustomTemplate.category_label;
      }
    }

    const newFilename = selectedFileName || `${finalCode}_${user.nip}.pdf`;

    const newDoc: VaultDocumentItem = {
      id: `doc-${Date.now()}`,
      owner_nip: user.nip,
      owner_name: user.nama_lengkap,
      owner_opd_id: user.opd_id,
      owner_opd_nama: user.nama_opd,
      kode_doc: finalCode,
      nama_doc: finalName,
      category_id: finalCategoryId,
      category_label: finalCategoryLabel,
      storage_behavior: selectedBehavior,
      standardized_filename: newFilename,
      nomor_dokumen: nomorDokumen.trim() || `DOC/${Date.now().toString().slice(-4)}`,
      tmt_or_year:
        selectedBehavior === "PERIODIC_YEARLY" && !tmtOrYear.startsWith("Tahun")
          ? `Tahun ${tmtOrYear}`
          : tmtOrYear,
      size_label: sizeText,
      version: 1,
      status_verifikasi: "UNVERIFIED",
      compression_status: simulatedSizeMb <= 2 ? "SKIPPED_TTE" : "PENDING",
      is_locked: false,
      archived_versions: [],
    };
    addVaultDoc(newDoc);
    pushToast("Dokumen diunggah ke Brankas", newDoc.nama_doc);
    if (selectedEntryId) {
      runSmoothTransition(() => setSelectedEntryId(newDoc.id), detailPaneRef);
    }
    uploadDialogRef.current?.close();
  }

  function getSingleActionButtonMeta(entry: VaultDisplayEntry) {
    if (!entry.hasFile) {
      return {
        label: "Unggah Dokumen",
        toneClass: "bg-[#1e1b29] text-white hover:bg-[#312d42]",
      };
    }
    if (entry.doc.status_verifikasi === "REJECTED") {
      return {
        label: "Unggah Perbaikan",
        toneClass: "bg-[#93000a] text-white hover:bg-[#720007]",
      };
    }
    return {
      label: `Perbarui File (v${entry.doc.version + 1})`,
      toneClass: "bg-[#1e1b29] text-white hover:bg-[#312d42]",
    };
  }

  function handleSelectRankStep(rankCode: string) {
    const slotId = `slot-rank-${rankCode.replace("/", "").toLowerCase()}`;
    const existingDoc = uploadedEntries.find(
      (e) => e.hasFile && e.legalSlot?.rankCode === rankCode,
    );
    const targetId = existingDoc ? existingDoc.id : slotId;
    runSmoothTransition(() => setSelectedEntryId(targetId), detailPaneRef);
  }

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title="Brankas Dokumen"
        titleBadge={
          <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-xs font-extrabold">
            {corePercent}% Pokok · {visibleVaultDocs.length} File
          </span>
        }
        subtitle={`${verifiedCount} terverifikasi · ${missingCount} tempat unggah resmi siap diisi (termasuk jenjang pangkat I/a s.d. IV/e).`}
        tabListLabel="Kategori Dokumen Brankas"
        activeTab={category}
        onTabChange={(nextCat) => {
          runSmoothTransition(() => {
            setCategory(nextCat as CategoryFilter);
          });
        }}
        tabs={categoryTiles.map((c) => ({
          id: c.id,
          label: c.label,
          badge: c.count,
        }))}
      />

      {!selectedEntry ? (
        <section className="bg-[#f6f6f9] fluid-pad flex-1 cq-panel">
          <div
            style={{ viewTransitionName: "vault-master-panel" }}
            className="wide-frame space-y-5 wide-pane-reveal"
          >
            {/* Strip Ringkas Pastel — Klik untuk filter cepat */}
            <div className="auto-grid-kpi text-center">
              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === "verified" ? "all" : "verified")}
                className={`bg-[#d7eff5] rounded-2xl p-3.5 text-center transition hover:shadow-sm ${
                  statusFilter === "verified" ? "ring-2 ring-[#1e1b29]" : ""
                }`}
              >
                <div className="text-lg font-extrabold text-[#1e1b29]">{verifiedCount}</div>
                <div className="text-xs font-semibold text-[#22505a]">Terverifikasi</div>
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === "unverified" ? "all" : "unverified")}
                className={`bg-[#ebe1fc] rounded-2xl p-3.5 text-center transition hover:shadow-sm ${
                  statusFilter === "unverified" ? "ring-2 ring-[#1e1b29]" : ""
                }`}
              >
                <div className="text-lg font-extrabold text-[#1e192c]">{unverifiedCount}</div>
                <div className="text-xs font-semibold text-[#4a4359]">Menunggu Cek</div>
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === "rejected" ? "all" : "rejected")}
                className={`bg-[#ffe6eb] rounded-2xl p-3.5 text-center transition hover:shadow-sm ${
                  statusFilter === "rejected" ? "ring-2 ring-[#6b1027]" : ""
                }`}
              >
                <div className="text-lg font-extrabold text-[#6b1027]">{rejectedCount}</div>
                <div className="text-xs font-semibold text-[#6b1027]">Perlu Revisi</div>
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === "missing" ? "all" : "missing")}
                className={`bg-[#fdebd2] rounded-2xl p-3.5 text-center transition hover:shadow-sm ${
                  statusFilter === "missing" ? "ring-2 ring-[#5d4b32]" : ""
                }`}
              >
                <div className="text-lg font-extrabold text-[#5d4b32]">{missingCount}</div>
                <div className="text-xs font-semibold text-[#5d4b32]">Slot Siap Unggah</div>
              </button>
            </div>

            {/* Banner Ringkas Acuan Dasar Hukum (Expandable) */}
            <div className="bg-white rounded-[22px] border border-[#ecebf2] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowLegalBasis((prev) => !prev)}
                aria-expanded={showLegalBasis}
                className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#faf9fc] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#ebe1fc] text-[#1e192c] flex items-center justify-center shrink-0">
                    <Scale className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#1e1b29]">
                      Standar Tempat Unggah Resmi Berdasarkan {VAULT_LEGAL_BASIS.length} Regulasi ASN
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#575468] truncate">
                      UU 20/2023 · PP 11/2017 jo. 17/2020 · PerBKN 4/2023, 2 &amp; 4/2025 · PermenPAN-RB 1/2023 &amp; 6/2022
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f6f6f9] text-xs font-bold text-[#1e1b29] shrink-0">
                  <span>{showLegalBasis ? "Tutup Dasar Hukum" : "Lihat Dasar Hukum"}</span>
                  {showLegalBasis ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </span>
              </button>

              {showLegalBasis && (
                <div className="px-5 pb-5 pt-2 border-t border-[#ecebf2] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 bg-[#fcfbfe]">
                  {VAULT_LEGAL_BASIS.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white border border-[#ecebf2] p-3.5 space-y-1"
                    >
                      <div className="text-xs font-extrabold text-[#1e1b29]">{item.regulasi}</div>
                      <div className="text-[11px] font-bold text-[#4a4359]">{item.tentang}</div>
                      <p className="text-[11px] text-[#575468] leading-relaxed">{item.cakupanDokumen}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tangga Kepangkatan Lengkap I/a s.d. IV/e — Selalu terbuka di tab Pangkat & Gaji, dan ringkas dapat dibuka di Semua Arsip */}
            {user.status_kepegawaian !== "PPPK" && category === "all" && !showRankBoardOnAll && (
              <div className="bg-white rounded-[22px] border border-[#ecebf2] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-[#1e1b29]">
                    Tangga Pangkat PNS Lengkap (Golongan I/a s.d. IV/e)
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#575468]">
                    {rankUploadedCount} dari {MASTER_RANKS.length} jenjang SK KP tersimpan · Klik untuk memilih golongan terendah hingga tertinggi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRankBoardOnAll(true)}
                  className="px-3.5 py-1.5 rounded-full bg-[#d7eff5] hover:bg-[#c8e8f0] text-xs font-bold text-[#1e1b29] inline-flex items-center gap-1.5 shrink-0 transition"
                >
                  <span>Buka Tangga I/a – IV/e</span>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {user.status_kepegawaian !== "PPPK" && (category === "chrono" || (category === "all" && showRankBoardOnAll)) && (
              <div className="bg-white rounded-[22px] p-5 border border-[#ecebf2] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-[#1e1b29]">
                      Tangga Pangkat PNS Lengkap (Golongan I/a s.d. IV/e)
                    </h2>
                    <p className="text-xs text-[#575468]">
                      Klik golongan mana saja untuk mengunggah atau memperbarui SK Kenaikan Pangkat ({rankUploadedCount} dari {MASTER_RANKS.length} jenjang terisi).
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#d7eff5] text-[#1e1b29] text-xs font-bold">
                      Golongan Aktif: {user.current_rank?.kode_golongan ?? "-"}
                    </span>
                    {category === "all" && (
                      <button
                        type="button"
                        onClick={() => setShowRankBoardOnAll(false)}
                        className="px-3 py-1 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29] inline-flex items-center gap-1"
                      >
                        <span>Sembunyikan</span>
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {RANK_GROUPS.map((grp) => {
                    const ranks = MASTER_RANKS.filter((r) => r.kode_golongan.startsWith(grp.prefix));
                    return (
                      <div
                        key={grp.prefix}
                        className="rounded-2xl bg-[#f6f6f9] p-3.5 space-y-2.5 border border-[#ecebf2]"
                      >
                        <div className="text-xs font-extrabold text-[#1e1b29]">{grp.groupLabel}</div>
                        <div className="flex flex-wrap gap-2">
                          {ranks.map((rank) => {
                            const matchedDoc = uploadedEntries.find(
                              (e) => e.hasFile && e.legalSlot?.rankCode === rank.kode_golongan,
                            );
                            const isCurrentRank = user.current_rank?.kode_golongan === rank.kode_golongan;
                            const uploadedVersion =
                              matchedDoc && matchedDoc.hasFile ? matchedDoc.doc.version : null;

                            return (
                              <button
                                key={rank.id}
                                type="button"
                                onClick={() => handleSelectRankStep(rank.kode_golongan)}
                                className={`flex-1 min-w-[110px] rounded-xl px-3 py-2 text-left transition border ${
                                  uploadedVersion
                                    ? "bg-[#d7eff5] border-[#9fd4e0] text-[#1e1b29] hover:bg-[#c8e8f0]"
                                    : isCurrentRank
                                      ? "bg-[#ebe1fc] border-[#c4b1eb] text-[#1e1b29] hover:bg-[#e1d4f9]"
                                      : "bg-white border-dashed border-[#cfcadb] text-[#1e1b29] hover:border-[#1e1b29]"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-extrabold">{rank.kode_golongan}</span>
                                  {uploadedVersion ? (
                                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#194a54]">
                                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                                      v{uploadedVersion}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold text-[#575468]">
                                      {isCurrentRank ? "Aktif" : "Unggah"}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-[#4b4858] truncate mt-0.5">
                                  {rank.nama_pangkat}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <search>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <label htmlFor="vault-search-input" className="sr-only">
                    Cari dokumen brankas
                  </label>
                  <Search
                    className="w-4 h-4 text-[#575468] absolute left-4 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="vault-search-input"
                    name="vault_search"
                    type="search"
                    placeholder="Cari nama dokumen, golongan (I/a - IV/e), dasar hukum, atau tahun..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white border border-[#e5e4ec] text-sm text-[#1e1b29]"
                  />
                </div>

                <div className="relative sm:w-64">
                  <label htmlFor="vault-status-filter" className="sr-only">
                    Filter status kelengkapan
                  </label>
                  <select
                    id="vault-status-filter"
                    name="vault_status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full appearance-none pl-4 pr-9 py-2.5 rounded-full bg-white border border-[#e5e4ec] text-xs sm:text-sm font-bold text-[#1e1b29]"
                  >
                    <option value="all">Semua Arsip &amp; Slot ({allEntries.length})</option>
                    <option value="uploaded">Sudah Diunggah ({uploadedEntries.length})</option>
                    <option value="core">Dokumen Pokok Wajib ({coreSlots.length})</option>
                    <option value="missing">Belum Diunggah ({missingEntries.length})</option>
                    <option value="verified">Terverifikasi ({verifiedCount})</option>
                    <option value="unverified">Menunggu Verifikasi ({unverifiedCount})</option>
                    <option value="rejected">Perlu Perbaikan ({rejectedCount})</option>
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#575468] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </search>

            {filteredEntries.length === 0 ? (
              <div className="bg-white rounded-[22px] p-10 text-center space-y-3 border border-[#ecebf2]">
                <p className="text-base font-bold text-[#1e1b29]">Tidak ada dokumen ditemukan</p>
                <p className="text-xs sm:text-sm text-[#575468]">
                  Ubah kata kunci pencarian atau tambah dokumen baru secara dinamis.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {(searchQuery || statusFilter !== "all") && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setStatusFilter("all");
                      }}
                      className="px-4 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29]"
                    >
                      Reset Filter
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openCustomUploadModal()}
                    className="px-4 py-2 rounded-full bg-[#1e1b29] text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tambah Dokumen / Golongan Lain</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="auto-grid-cards">
                {filteredEntries.map((entry) => {
                  const actionMeta = getSingleActionButtonMeta(entry);

                  if (!entry.hasFile) {
                    return (
                      <article
                        key={entry.id}
                        className="bg-white/90 rounded-[22px] p-5 flex flex-col justify-between gap-4 border-2 border-dashed border-[#dfd6c5] transition hover:border-[#1e1b29]"
                      >
                        <button
                          type="button"
                          onClick={() => runSmoothTransition(() => setSelectedEntryId(entry.id), detailPaneRef)}
                          className="text-left space-y-2 w-full group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="w-9 h-9 rounded-xl bg-[#fdebd2] text-[#5d4b32] flex items-center justify-center shrink-0">
                              <FolderOpen className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {entry.slot.isCoreMandatory && (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#ebe1fc] text-[#1e192c]">
                                  Pokok
                                </span>
                              )}
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#fdebd2] text-[#5d4b32] shrink-0">
                                Belum Diunggah
                              </span>
                            </div>
                          </div>

                          <h2 className="text-base font-extrabold text-[#1e1b29] leading-snug group-hover:underline underline-offset-4">
                            {entry.slot.nama_doc}
                          </h2>
                          <p className="text-xs font-semibold text-[#4b4858]">
                            {entry.slot.category_label} · {entry.slot.jalurTerkait}
                          </p>
                          <p className="text-[11px] text-[#575468] leading-relaxed">
                            {entry.slot.placeholderNote}
                          </p>
                          <p className="text-[11px] font-semibold text-[#4a4359]">
                            Dasar: {entry.slot.dasarHukum}
                          </p>
                        </button>

                        <div className="w-full pt-3 border-t border-[#f3f3f6]">
                          <button
                            type="button"
                            onClick={() => openEntryActionModal(entry)}
                            className={`w-full py-2.5 px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${actionMeta.toneClass}`}
                          >
                            <UploadCloud className="w-4 h-4" aria-hidden="true" />
                            <span>{actionMeta.label}</span>
                          </button>
                        </div>
                      </article>
                    );
                  }

                  const doc = entry.doc;
                  const isVerified =
                    doc.status_verifikasi === "VERIFIED_OFFICIAL" || doc.status_verifikasi === "VERIFIED_UMPEG";
                  const isRejected = doc.status_verifikasi === "REJECTED";

                  return (
                    <article
                      key={entry.id}
                      className={`bg-white rounded-[22px] p-5 flex flex-col justify-between gap-4 border transition hover:shadow-md ${
                        isRejected ? "border-[#f5b4c1]" : "border-[#ecebf2]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => runSmoothTransition(() => setSelectedEntryId(entry.id), detailPaneRef)}
                        className="text-left space-y-2 w-full group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="w-9 h-9 rounded-xl bg-[#f6f6f9] text-[#1e1b29] flex items-center justify-center shrink-0">
                            <FolderOpen className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                              isRejected
                                ? "bg-[#ffe6eb] text-[#6b1027]"
                                : isVerified
                                  ? "bg-[#d7eff5] text-[#1e1b29]"
                                  : "bg-[#fdebd2] text-[#5d4b32]"
                            }`}
                          >
                            {formatVaultStatus(doc.status_verifikasi)}
                          </span>
                        </div>

                        <h2 className="text-base font-extrabold text-[#1e1b29] leading-snug group-hover:underline underline-offset-4">
                          {doc.nama_doc}
                        </h2>
                        <p className="text-xs text-[#4b4858]">
                          {doc.category_label} · v{doc.version} · {doc.tmt_or_year} · {doc.size_label}
                        </p>
                        {entry.legalSlot && (
                          <p className="text-[11px] font-semibold text-[#575468]">
                            Dasar: {entry.legalSlot.dasarHukum}
                          </p>
                        )}

                        {doc.catatan_revisi && (
                          <div className="rounded-xl bg-[#ffe6eb] p-2.5 text-xs text-[#6b1027]">
                            <strong>Catatan:</strong> {doc.catatan_revisi}
                          </div>
                        )}
                      </button>

                      <div className="w-full flex items-center gap-2 pt-3 border-t border-[#f3f3f6]">
                        <button
                          type="button"
                          onClick={() => runSmoothTransition(() => setSelectedEntryId(entry.id), detailPaneRef)}
                          className="flex-1 py-2 px-3 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pratinjau</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEntryActionModal(entry)}
                          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${actionMeta.toneClass}`}
                        >
                          <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{actionMeta.label}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}

                {/* Kartu Tambahan Dinamis untuk Tahun / KGB / Golongan / Dokumen Kustom Lainnya */}
                <article className="bg-[#ebe1fc]/45 rounded-[22px] p-5 flex flex-col justify-between gap-4 border-2 border-dashed border-[#c4b1eb]">
                  <div className="space-y-2">
                    <span className="w-9 h-9 rounded-xl bg-[#ebe1fc] text-[#1e192c] flex items-center justify-center">
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h2 className="text-base font-extrabold text-[#1e1b29] leading-snug">
                      Tambah Dokumen / Tahun / Golongan Lain
                    </h2>
                    <p className="text-xs text-[#4a4359] leading-relaxed">
                      Unggah SKP tahun berbeda, KGB multi-periode, SK Pangkat tambahan (I/a–IV/e), atau dokumen kepegawaian khusus lainnya.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#ddd1f6]">
                    <button
                      type="button"
                      onClick={() => openCustomUploadModal()}
                      className="w-full py-2.5 px-4 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <UploadCloud className="w-4 h-4" aria-hidden="true" />
                      <span>Tambah Dokumen Baru</span>
                    </button>
                  </div>
                </article>
              </div>
            )}
          </div>
        </section>
      ) : (
        <div className="split-master-detail flex-1">
          {/* Daftar Dokumen Kiri (Hanya daftar & pencarian — tanpa tombol unggah ganda) */}
          <section
            style={{ viewTransitionName: "vault-master-panel" }}
            className="bg-white p-5 border-b xl:border-b-0 xl:border-r border-[#ecebf2] space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setSelectedEntryId(null))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lihat Semua Dokumen</span>
              </button>
              <span className="text-xs font-bold text-[#575468]">{filteredEntries.length} tempat/berkas</span>
            </div>

            <div className="relative">
              <label htmlFor="vault-search-side" className="sr-only">
                Cari dokumen
              </label>
              <Search
                className="w-4 h-4 text-[#575468] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="vault-search-side"
                type="search"
                placeholder="Cari dokumen atau I/a–IV/e..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 rounded-full bg-[#f6f6f9] border border-[#e5e4ec] text-xs text-[#1e1b29]"
              />
            </div>

            <div className="space-y-2 max-h-[68vh] overflow-y-auto pr-0.5">
              {filteredEntries.map((entry) => {
                const active = entry.id === selectedEntry.id;

                if (!entry.hasFile) {
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => runSmoothTransition(() => setSelectedEntryId(entry.id), detailPaneRef)}
                      className={`w-full text-left rounded-2xl p-3.5 space-y-1.5 transition ${
                        active
                          ? "bg-white border-2 border-[#1e1b29] shadow-sm"
                          : "bg-white border border-dashed border-[#dfd6c5] hover:border-[#9e9ab0]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs sm:text-sm font-extrabold text-[#1e1b29] leading-snug">
                          {entry.slot.nama_doc}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#fdebd2] text-[#5d4b32] shrink-0">
                          Kosong
                        </span>
                      </div>
                      <div className="text-[11px] text-[#575468]">
                        {entry.slot.category_label} · Belum Diunggah
                      </div>
                    </button>
                  );
                }

                const doc = entry.doc;
                const isVerified =
                  doc.status_verifikasi === "VERIFIED_OFFICIAL" || doc.status_verifikasi === "VERIFIED_UMPEG";
                const isRejected = doc.status_verifikasi === "REJECTED";
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => runSmoothTransition(() => setSelectedEntryId(entry.id), detailPaneRef)}
                    className={`w-full text-left rounded-2xl p-3.5 space-y-1.5 transition ${
                      active
                        ? "bg-white border-2 border-[#1e1b29] shadow-sm"
                        : "bg-white border border-[#dfdde8] hover:border-[#9e9ab0]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs sm:text-sm font-extrabold text-[#1e1b29] leading-snug">
                        {doc.nama_doc}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                          isRejected
                            ? "bg-[#ffe6eb] text-[#6b1027]"
                            : isVerified
                              ? "bg-[#d7eff5] text-[#1e1b29]"
                              : "bg-[#fdebd2] text-[#5d4b32]"
                        }`}
                      >
                        v{doc.version}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#575468]">
                      {doc.category_label} · {doc.tmt_or_year} · {doc.size_label}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Detail Dokumen & Satu Tombol Dinamis di Samping */}
          <section
            ref={detailPaneRef}
            tabIndex={-1}
            className="bg-[#f6f6f9] fluid-pad space-y-4 detail-pane-reveal focus:outline-none cq-panel"
          >
            {(() => {
              const singleBtn = getSingleActionButtonMeta(selectedEntry);

              if (!selectedEntry.hasFile) {
                return (
                  <>
                    <div className="bg-white rounded-[22px] p-5 border border-[#ecebf2] space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-xs font-bold">
                            {selectedEntry.slot.category_label}
                          </span>
                          <h2 className="text-lg font-extrabold text-[#1e1b29] mt-2">
                            {selectedEntry.slot.nama_doc}
                          </h2>
                          <p className="text-xs text-[#575468] mt-0.5">
                            {selectedEntry.slot.defaultYearOrTmt} · {selectedEntry.slot.jalurTerkait}
                          </p>
                        </div>

                        <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#fdebd2] text-[#5d4b32]">
                          Belum Diunggah
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#f6f6f9] rounded-2xl p-3.5">
                        <div>
                          <div className="text-[#575468]">Acuan Dasar Hukum</div>
                          <div className="font-bold text-[#1e1b29] mt-0.5">
                            {selectedEntry.slot.dasarHukum}
                          </div>
                        </div>
                        <div>
                          <div className="text-[#575468]">Peruntukan / Jalur</div>
                          <div className="font-bold text-[#1e1b29] mt-0.5">
                            {selectedEntry.slot.jalurTerkait}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => openEntryActionModal(selectedEntry)}
                          className={`py-2.5 px-5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition ${singleBtn.toneClass}`}
                        >
                          <UploadCloud className="w-4 h-4" aria-hidden="true" />
                          <span>{singleBtn.label}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => runSmoothTransition(() => setSelectedEntryId(null))}
                          className="ml-auto py-2 px-4 rounded-full border border-[#dfdde8] bg-white hover:bg-[#f6f6f9] text-xs font-bold text-[#1e1b29]"
                        >
                          Tutup
                        </button>
                      </div>
                    </div>

                    <div className="bg-white rounded-[22px] p-10 border-2 border-dashed border-[#d8d6e2] text-center space-y-3 min-h-[340px] flex flex-col items-center justify-center">
                      <UploadCloud className="w-10 h-10 text-[#575468]" aria-hidden="true" />
                      <h3 className="text-base font-extrabold text-[#1e1b29]">Tempat Unggah Tersedia</h3>
                      <p className="text-xs sm:text-sm text-[#575468] max-w-md leading-relaxed">
                        {selectedEntry.slot.placeholderNote} Klik tombol <strong>Unggah Dokumen</strong> di atas untuk mengisi berkas PDF.
                      </p>
                    </div>
                  </>
                );
              }

              const doc = selectedEntry.doc;
              return (
                <>
                  <div className="bg-white rounded-[22px] p-5 border border-[#ecebf2] space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-xs font-bold">
                          {doc.category_label}
                        </span>
                        <h2 className="text-lg font-extrabold text-[#1e1b29] mt-2">{doc.nama_doc}</h2>
                        <p className="text-xs font-mono text-[#575468] break-all mt-0.5">
                          {doc.standardized_filename}
                        </p>
                      </div>

                      <span
                        className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold ${
                          doc.status_verifikasi === "REJECTED"
                            ? "bg-[#ffe6eb] text-[#6b1027]"
                            : doc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                                doc.status_verifikasi === "VERIFIED_UMPEG"
                              ? "bg-[#d7eff5] text-[#1e1b29]"
                              : "bg-[#fdebd2] text-[#5d4b32]"
                        }`}
                      >
                        {formatVaultStatus(doc.status_verifikasi)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#f6f6f9] rounded-2xl p-3.5">
                      <div>
                        <div className="text-[#575468]">Nomor Dokumen</div>
                        <div className="font-bold text-[#1e1b29] mt-0.5">{doc.nomor_dokumen}</div>
                      </div>
                      <div>
                        <div className="text-[#575468]">Tahun / TMT</div>
                        <div className="font-bold text-[#1e1b29] mt-0.5">{doc.tmt_or_year}</div>
                      </div>
                      <div>
                        <div className="text-[#575468]">Versi &amp; Ukuran</div>
                        <div className="font-bold text-[#1e1b29] mt-0.5">
                          v{doc.version} · {doc.size_label}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#575468]">Status TTE</div>
                        <div className="font-bold text-[#1e1b29] mt-0.5">
                          {formatCompressionLabel(doc.compression_status)}
                        </div>
                      </div>
                    </div>

                    {selectedEntry.legalSlot && (
                      <div className="rounded-2xl bg-[#f6f6f9] px-4 py-2.5 text-xs text-[#4a4359]">
                        <strong>Dasar Hukum:</strong> {selectedEntry.legalSlot.dasarHukum} ({selectedEntry.legalSlot.jalurTerkait})
                      </div>
                    )}

                    {doc.catatan_revisi && (
                      <div className="rounded-2xl bg-[#ffe6eb] p-4 text-xs sm:text-sm text-[#6b1027]">
                        <strong>Catatan Pemeriksa:</strong> {doc.catatan_revisi}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openEntryActionModal(selectedEntry)}
                        className={`py-2.5 px-5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition ${singleBtn.toneClass}`}
                      >
                        <UploadCloud className="w-4 h-4" aria-hidden="true" />
                        <span>{singleBtn.label}</span>
                      </button>

                      {doc.archived_versions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setHistoryDoc(doc);
                            historyDialogRef.current?.showModal();
                          }}
                          className="py-2.5 px-4 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs sm:text-sm font-bold text-[#1e1b29]"
                        >
                          Riwayat Versi ({doc.archived_versions.length})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => runSmoothTransition(() => setSelectedEntryId(null))}
                        className="ml-auto py-2 px-4 rounded-full border border-[#dfdde8] bg-white hover:bg-[#f6f6f9] text-xs font-bold text-[#1e1b29]"
                      >
                        Tutup Pratinjau
                      </button>
                    </div>
                  </div>

                  <PdfPreviewMock
                    filename={doc.standardized_filename}
                    docTitle={doc.nama_doc}
                    subtitle={`${doc.tmt_or_year} · Nomor ${doc.nomor_dokumen}`}
                    subjectName={user.nama_lengkap}
                    subjectNip={user.nip}
                    rankLabel={user.current_rank?.kode_golongan ?? "-"}
                    opdLabel={user.nama_opd}
                    minHeightClass="min-h-[380px] lg:min-h-[440px] 2xl:min-h-[540px]"
                  />
                </>
              );
            })()}
          </section>
        </div>
      )}

      {/* History Modal */}
      <dialog
        ref={historyDialogRef}
        aria-labelledby="dlg-vault-history-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,440px)] bg-white shadow-2xl border border-[#ecebf2] backdrop:bg-[#1e1b29]/40"
      >
        <div className="p-5 border-b border-[#ecebf2] flex items-center justify-between">
          <h2 id="dlg-vault-history-title" className="text-base font-extrabold text-[#1e1b29]">
            Riwayat Versi Dokumen
          </h2>
          <form method="dialog">
            <button type="submit" className="px-3.5 py-1.5 rounded-full bg-[#1e1b29] text-white text-xs font-bold">
              Tutup
            </button>
          </form>
        </div>
        <div className="p-5 space-y-2.5 text-xs">
          <div className="rounded-xl bg-[#ebe1fc] p-3 font-bold text-[#1e1b29]">
            Versi Aktif (v{historyDoc?.version}): {historyDoc?.standardized_filename}
          </div>
          {historyDoc?.archived_versions.map((ver) => (
            <div key={ver.version} className="rounded-xl bg-[#f6f6f9] p-3 flex items-center justify-between">
              <div>
                <div className="font-bold text-[#1e1b29]">Versi {ver.version}</div>
                <div className="text-[11px] text-[#7b7889]">{ver.filename}</div>
              </div>
              <div className="text-right text-[11px] text-[#7b7889]">
                <div>{ver.size_label}</div>
                <div>{ver.uploaded_at}</div>
              </div>
            </div>
          ))}
        </div>
      </dialog>

      {/* Upload / Replace / Dynamic Add Modal */}
      <dialog
        ref={uploadDialogRef}
        aria-labelledby="dlg-vault-upload-title"
        className="m-auto rounded-[24px] p-0 w-[min(94dvw,560px)] bg-white shadow-2xl border border-[#ecebf2] backdrop:bg-[#1e1b29]/40"
      >
        <div className="p-5 border-b border-[#ecebf2] flex items-center justify-between">
          <div>
            <h2 id="dlg-vault-upload-title" className="text-base font-extrabold text-[#1e1b29]">
              {replaceTarget
                ? `Perbarui Dokumen (v${replaceTarget.version + 1})`
                : isCustomAddMode
                  ? "Tambah Dokumen / Jenjang Pangkat Baru"
                  : `Unggah ${uploadSlotTarget?.nama_doc ?? "Dokumen"}`}
            </h2>
            {(replaceTarget || uploadSlotTarget) && (
              <p className="text-xs text-[#575468]">
                {replaceTarget
                  ? replaceTarget.nama_doc
                  : `${uploadSlotTarget?.category_label} · ${uploadSlotTarget?.dasarHukum}`}
              </p>
            )}
          </div>
          <form method="dialog">
            <button type="submit" className="px-3.5 py-1.5 rounded-full bg-[#f6f6f9] text-[#1e1b29] text-xs font-bold">
              Batal
            </button>
          </form>
        </div>

        <form onSubmit={handleSaveUpload} className="p-5 space-y-4">
          {isCustomAddMode && (
            <div className="space-y-3 rounded-2xl bg-[#f6f6f9] p-3.5 border border-[#ecebf2]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="vault-custom-cat" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Kategori Arsip
                  </label>
                  <select
                    id="vault-custom-cat"
                    value={customCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value as VaultDocumentItem["category_id"];
                      setCustomCategory(nextCat);
                      if (nextCat === "chrono" && user.status_kepegawaian === "PNS") {
                        setDocTypeCode("SK_KP_RANK");
                      } else if (nextCat === "yearly") {
                        setDocTypeCode("SKP_TAHUN_BEBAS");
                      } else {
                        const first = slotCatalog.find((s) => s.category_id === nextCat);
                        setDocTypeCode(first?.slotId ?? "DOKUMEN_KUSTOM");
                      }
                    }}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3 py-2 text-xs font-semibold text-[#1e1b29]"
                  >
                    <option value="single">Identitas &amp; SK Dasar</option>
                    <option value="chrono">Kepangkatan (I/a–IV/e) &amp; Gaji</option>
                    <option value="jabatan">Jabatan, Diklat &amp; Kompetensi</option>
                    <option value="pendidikan">Pendidikan &amp; Ijazah</option>
                    <option value="yearly">Kinerja SKP Tahunan</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="vault-custom-type" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Jenis Dokumen Resmi
                  </label>
                  <select
                    id="vault-custom-type"
                    value={docTypeCode}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDocTypeCode(val);
                      const found = slotCatalog.find((s) => s.slotId === val);
                      if (found) setTmtOrYear(found.defaultYearOrTmt);
                    }}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3 py-2 text-xs font-semibold text-[#1e1b29]"
                  >
                    {customCategory === "chrono" && user.status_kepegawaian === "PNS" && (
                      <option value="SK_KP_RANK">SK Kenaikan Pangkat (Pilih Golongan I/a–IV/e)</option>
                    )}
                    {customCategory === "yearly" && (
                      <option value="SKP_TAHUN_BEBAS">SKP e-Kinerja Tahunan (Tahun Bebas)</option>
                    )}
                    {slotCatalog
                      .filter((s) => s.category_id === customCategory && !s.isRankStep)
                      .map((s) => (
                        <option key={s.slotId} value={s.slotId}>
                          {s.nama_doc}
                        </option>
                      ))}
                    <option value="DOKUMEN_KUSTOM">+ Dokumen Lainnya (Tulis Judul Sendiri)</option>
                  </select>
                </div>
              </div>

              {docTypeCode === "SK_KP_RANK" && (
                <div>
                  <label htmlFor="vault-custom-rank" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Pilih Golongan Ruang Pangkat (Terendah I/a s.d. Tertinggi IV/e)
                  </label>
                  <select
                    id="vault-custom-rank"
                    value={customRankCode}
                    onChange={(e) => setCustomRankCode(e.target.value)}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3 py-2 text-xs font-bold text-[#1e1b29]"
                  >
                    {MASTER_RANKS.map((r) => (
                      <option key={r.id} value={r.kode_golongan}>
                        {r.kode_golongan} — {r.nama_pangkat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {docTypeCode === "DOKUMEN_KUSTOM" && (
                <div>
                  <label htmlFor="vault-custom-title" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Nama / Judul Dokumen Tambahan
                  </label>
                  <input
                    id="vault-custom-title"
                    type="text"
                    required
                    placeholder="Contoh: Sertifikat Diklat Teknis / SK Penugasan / Piagam"
                    value={customDocTitle}
                    onChange={(e) => setCustomDocTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="vault-nomor" className="block text-xs font-bold text-[#1e1b29] mb-1">
                Nomor Dokumen / SK
              </label>
              <input
                id="vault-nomor"
                name="nomor_dokumen"
                type="text"
                required
                placeholder="823.3/090/BKPSDM"
                value={nomorDokumen}
                onChange={(e) => setNomorDokumen(e.target.value)}
                className="w-full rounded-xl border border-[#dfdde8] px-3.5 py-2 text-xs font-medium"
              />
            </div>

            <div>
              <label htmlFor="vault-tmt" className="block text-xs font-bold text-[#1e1b29] mb-1">
                {selectedBehavior === "PERIODIC_YEARLY"
                  ? "Tahun Penilaian"
                  : selectedBehavior === "CHRONOLOGICAL"
                    ? "TMT Dokumen"
                    : "Tanggal / Tahun"}
              </label>
              <input
                id="vault-tmt"
                name="tmt_or_year"
                type="text"
                required
                value={tmtOrYear}
                onChange={(e) => setTmtOrYear(e.target.value)}
                className="w-full rounded-xl border border-[#dfdde8] px-3.5 py-2 text-xs font-medium"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sim-size" className="block text-xs font-bold text-[#1e1b29] mb-1">
              Ukuran File PDF: <strong>{simulatedSizeMb.toFixed(1)} MB</strong>
            </label>
            <input
              id="sim-size"
              name="simulated_size"
              type="range"
              min="0.5"
              max="4.5"
              step="0.5"
              value={simulatedSizeMb}
              onChange={(e) => setSimulatedSizeMb(Number(e.target.value))}
              className="w-full accent-[#1e1b29]"
            />
            {simulatedSizeMb > 2 && (
              <div className="mt-2 rounded-xl bg-[#ffe6eb] border border-[#f5b4c1] p-2.5 text-[11px] font-semibold text-[#6b1027]">
                Berkas di atas 2 MB akan dikompresi sistem dan berisiko merusak TTE.
              </div>
            )}
          </div>

          <label className="flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-[#cfcdd9] bg-[#f6f6f9] hover:bg-[#efeff4] cursor-pointer text-center">
            <UploadCloud className="w-6 h-6 text-[#1e1b29] mb-1" aria-hidden="true" />
            <span className="text-xs font-bold text-[#1e1b29]">
              {selectedFileName || "Klik untuk memilih berkas PDF"}
            </span>
            <span className="text-[11px] text-[#7b7889] mt-0.5">Maksimal 2 MB disarankan</span>
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setSelectedFileName(file.name);
              }}
            />
          </label>

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs font-bold transition"
          >
            {replaceTarget ? "Simpan Pembaruan" : "Simpan & Unggah Dokumen"}
          </button>
        </form>
      </dialog>
    </AppShell>
  );
}
