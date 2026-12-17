"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  UploadCloud,
  ChevronDown,
  ArrowLeft,
  Scale,
  Plus,
  Pencil,
  Trash2,
  X,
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
  PPPK_LEGAL_BASIS,
  VAULT_LEGAL_BASIS,
  buildVaultSlotCatalog,
  getVaultCategoryConfigs,
  matchVaultDocToSlot,
  type VaultLegalSlotTemplate,
} from "@/lib/vault-legal-catalog";
import { runSmoothTransition } from "@/lib/view-transition";
import { useToast } from "@/components/ToastRegion";

type CategoryFilter = "all" | "single" | "chrono" | "jabatan" | "pendidikan" | "yearly";

const SKP_YEAR_OPTIONS = ["2027", "2026", "2025", "2024", "2023", "2022", "2021"];

function VaultParamsSync({
  onSync,
}: {
  onSync: (params: { cat: string | null; q: string | null; doc: string | null }) => void;
}) {
  const sp = useSearchParams();
  const cat = sp.get("cat");
  const q = sp.get("q");
  const doc = sp.get("doc");
  useEffect(() => {
    onSync({ cat, q, doc });
  }, [cat, q, doc, onSync]);
  return null;
}

export default function VaultPage() {
  const {
    user,
    vaultDocs,
    addVaultDoc,
    replaceVaultDoc,
    editVaultDocMeta,
    deleteVaultDoc,
  } = useDemoSession();
  const { pushToast } = useToast();

  const [category, setCategory] = useState<CategoryFilter>("all");
  const [subFilter, setSubFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [showLegalBasis, setShowLegalBasis] = useState(false);

  // Dialog states
  const [historyDoc, setHistoryDoc] = useState<VaultDocumentItem | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<VaultDocumentItem | null>(null);
  const [editTarget, setEditTarget] = useState<VaultDocumentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VaultDocumentItem | null>(null);

  // Form states (Add / Replace / Edit)
  const [formCategory, setFormCategory] = useState<VaultDocumentItem["category_id"]>("chrono");
  const [formTemplateId, setFormTemplateId] = useState<string>("SK_KP_RANK");
  const [formRankCode, setFormRankCode] = useState<string>(
    user.current_rank?.kode_golongan ?? "III/b",
  );
  const [formSkpYear, setFormSkpYear] = useState<string>("2026");
  const [formCustomTitle, setFormCustomTitle] = useState<string>("");
  const [nomorDokumen, setNomorDokumen] = useState<string>("");
  const [tmtOrYear, setTmtOrYear] = useState<string>("2026");
  const [simulatedSizeMb, setSimulatedSizeMb] = useState<number>(1.4);
  const [selectedFileName, setSelectedFileName] = useState<string>("");

  const detailPaneRef = useRef<HTMLElement>(null);
  const historyDialogRef = useRef<HTMLDialogElement>(null);
  const uploadDialogRef = useRef<HTMLDialogElement>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  const handleParamSync = React.useCallback(
    ({ cat, q, doc }: { cat: string | null; q: string | null; doc: string | null }) => {
      if (cat && ["all", "single", "chrono", "jabatan", "pendidikan", "yearly"].includes(cat)) {
        setCategory(cat as CategoryFilter);
        setSubFilter("ALL");
      } else if (cat === null) {
        // Keep user selection unless explicitly navigated with ?cat
      }
      if (q !== null) setSearchQuery(q);
      if (doc !== null) setSelectedDocId(doc);
    },
    [],
  );

  const isPppk = user.status_kepegawaian === "PPPK";
  const visibleVaultDocs = getPersonalVaultDocs(user, vaultDocs);

  const categoryConfigs = useMemo(
    () => getVaultCategoryConfigs(user.status_kepegawaian),
    [user.status_kepegawaian],
  );

  const getCategoryFullLabel = (catId: VaultDocumentItem["category_id"]) =>
    categoryConfigs.find((c) => c.id === catId)?.fullLabel ?? catId;

  const legalBasisList = isPppk ? PPPK_LEGAL_BASIS : VAULT_LEGAL_BASIS;

  const slotCatalog = useMemo(
    () => buildVaultSlotCatalog(user.status_kepegawaian),
    [user.status_kepegawaian],
  );

  const categoryTiles: { id: CategoryFilter; label: string; count: number }[] = [
    { id: "all", label: "Semua Arsip", count: visibleVaultDocs.length },
    ...categoryConfigs.map((cfg) => ({
      id: cfg.id,
      label: cfg.tabLabel,
      count: visibleVaultDocs.filter((d) => d.category_id === cfg.id).length,
    })),
  ];

  const activeCategoryConfig =
    category === "all" ? null : categoryConfigs.find((c) => c.id === category) ?? null;

  const verifiedCount = visibleVaultDocs.filter(
    (d) => d.status_verifikasi === "VERIFIED_OFFICIAL" || d.status_verifikasi === "VERIFIED_UMPEG",
  ).length;
  const unverifiedCount = visibleVaultDocs.filter((d) => d.status_verifikasi === "UNVERIFIED").length;
  const rejectedCount = visibleVaultDocs.filter((d) => d.status_verifikasi === "REJECTED").length;

  // Pilihan template sub-filter sesuai kategori aktif
  const activeCategoryTemplates = useMemo(() => {
    if (category === "all") return [];
    return slotCatalog.filter((s) => s.category_id === category);
  }, [category, slotCatalog]);

  const selectedSubTemplate: VaultLegalSlotTemplate | null = useMemo(() => {
    if (category === "all" || subFilter === "ALL") return null;
    if (category === "yearly") {
      return (
        slotCatalog.find(
          (s) => s.kode_doc === "SKP_TAHUNAN" && s.defaultYearOrTmt === subFilter,
        ) ?? {
          slotId: `slot-skp-${subFilter}`,
          kode_doc: "SKP_TAHUNAN",
          nama_doc: isPppk
            ? `Evaluasi Kinerja PPPK (SKP) Tahun ${subFilter}`
            : `SKP e-Kinerja Tahun ${subFilter}`,
          category_id: "yearly",
          category_label: getCategoryFullLabel("yearly"),
          storage_behavior: "PERIODIC_YEARLY",
          defaultYearOrTmt: subFilter,
          dasarHukum: "PermenPAN-RB No. 6 Tahun 2022",
          jalurTerkait: isPppk
            ? `Evaluasi Kinerja Kontrak PPPK Tahun ${subFilter}`
            : `Penilaian Kinerja Tahun ${subFilter}`,
          placeholderNote: isPppk
            ? `Unggah evaluasi SKP PPPK tahun ${subFilter} berformat PDF ber-TTE sebagai dasar KGB & perpanjangan kontrak.`
            : `Unggah file SKP e-Kinerja tahun ${subFilter} berformat PDF asli ber-TTE.`,
        }
      );
    }
    return activeCategoryTemplates.find((s) => s.slotId === subFilter) ?? null;
  }, [category, subFilter, activeCategoryTemplates, slotCatalog, isPppk]);

  const filteredDocs = visibleVaultDocs.filter((doc) => {
    const matchCategory = category === "all" || doc.category_id === category;

    const matchSubFilter = (() => {
      if (category === "all" || subFilter === "ALL") return true;
      if (category === "yearly" && !subFilter.startsWith("slot-")) {
        return doc.kode_doc === "SKP_TAHUNAN" && doc.tmt_or_year.includes(subFilter);
      }
      if (selectedSubTemplate) {
        return matchVaultDocToSlot(doc, selectedSubTemplate);
      }
      return true;
    })();

    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "verified" &&
        (doc.status_verifikasi === "VERIFIED_OFFICIAL" ||
          doc.status_verifikasi === "VERIFIED_UMPEG")) ||
      (statusFilter === "unverified" && doc.status_verifikasi === "UNVERIFIED") ||
      (statusFilter === "rejected" && doc.status_verifikasi === "REJECTED");

    const q = searchQuery.toLowerCase().trim();
    const matchedSlot = slotCatalog.find((s) => matchVaultDocToSlot(doc, s));
    const matchQuery =
      !q ||
      doc.standardized_filename.toLowerCase().includes(q) ||
      doc.nama_doc.toLowerCase().includes(q) ||
      doc.nomor_dokumen.toLowerCase().includes(q) ||
      doc.tmt_or_year.toLowerCase().includes(q) ||
      (matchedSlot?.dasarHukum.toLowerCase().includes(q) ?? false);

    return matchCategory && matchSubFilter && matchStatus && matchQuery;
  });

  const selectedDoc =
    (selectedDocId
      ? filteredDocs.find((d) => d.id === selectedDocId) ??
        visibleVaultDocs.find((d) => d.id === selectedDocId)
      : null) ?? null;

  const selectedModalTemplate = useMemo(
    () => slotCatalog.find((s) => s.slotId === formTemplateId) ?? null,
    [slotCatalog, formTemplateId],
  );

  const selectedBehavior: VaultDocumentItem["storage_behavior"] = (() => {
    if (replaceTarget) return replaceTarget.storage_behavior;
    if (formTemplateId === "SK_KP_RANK") return "CHRONOLOGICAL";
    if (formTemplateId === "SKP_TAHUN_BEBAS") return "PERIODIC_YEARLY";
    if (selectedModalTemplate) return selectedModalTemplate.storage_behavior;
    if (formCategory === "yearly") return "PERIODIC_YEARLY";
    if (formCategory === "single") return "SINGLE";
    return "CHRONOLOGICAL";
  })();

  function applyCategoryDefaults(
    nextCat: VaultDocumentItem["category_id"],
    presetRank?: string,
    presetYear?: string,
    presetSlotId?: string,
  ) {
    setFormCategory(nextCat);
    if (presetSlotId && presetSlotId.startsWith("slot-rank-")) {
      setFormTemplateId("SK_KP_RANK");
      const raw = presetSlotId.replace("slot-rank-", "");
      const formatted = `${raw.slice(0, -1).toUpperCase()}/${raw.slice(-1).toLowerCase()}`;
      setFormRankCode(formatted);
      setTmtOrYear("TMT 01 Apr 2024");
      return;
    }
    if (presetSlotId) {
      const found = slotCatalog.find((s) => s.slotId === presetSlotId);
      setFormTemplateId(found?.slotId ?? "DOKUMEN_KUSTOM");
      setTmtOrYear(found?.defaultYearOrTmt ?? "2026");
      return;
    }
    if (nextCat === "chrono" && user.status_kepegawaian === "PNS") {
      setFormTemplateId("SK_KP_RANK");
      setFormRankCode(presetRank ?? user.current_rank?.kode_golongan ?? "III/b");
      setTmtOrYear("TMT 01 Apr 2024");
    } else if (nextCat === "yearly") {
      setFormTemplateId("SKP_TAHUN_BEBAS");
      const yr = presetYear ?? "2026";
      setFormSkpYear(yr);
      setTmtOrYear(yr);
    } else {
      const first = slotCatalog.find((s) => s.category_id === nextCat && !s.isRankStep);
      setFormTemplateId(first?.slotId ?? "DOKUMEN_KUSTOM");
      setTmtOrYear(first?.defaultYearOrTmt ?? "2026");
    }
  }

  function openAddModal(opts?: {
    cat?: VaultDocumentItem["category_id"];
    presetRank?: string;
    presetYear?: string;
    presetSlotId?: string;
  }) {
    setReplaceTarget(null);
    const activeCat = opts?.cat ?? (category !== "all" ? category : "chrono");
    applyCategoryDefaults(activeCat, opts?.presetRank, opts?.presetYear, opts?.presetSlotId);
    setFormCustomTitle("");
    setNomorDokumen("");
    setSimulatedSizeMb(1.4);
    setSelectedFileName("");
    uploadDialogRef.current?.showModal();
  }

  function openReplaceModal(doc: VaultDocumentItem) {
    setReplaceTarget(doc);
    setNomorDokumen(doc.nomor_dokumen);
    setTmtOrYear(doc.tmt_or_year);
    setSimulatedSizeMb(1.4);
    setSelectedFileName("");
    uploadDialogRef.current?.showModal();
  }

  function openEditMetaModal(doc: VaultDocumentItem) {
    setEditTarget(doc);
    setFormCategory(doc.category_id);
    setFormCustomTitle(doc.nama_doc);
    setNomorDokumen(doc.nomor_dokumen);
    setTmtOrYear(doc.tmt_or_year);
    if (doc.kode_doc.startsWith("SK_KP_") && doc.kode_doc !== "SK_KP_TERAKHIR") {
      const raw = doc.kode_doc.replace("SK_KP_", "");
      setFormRankCode(`${raw.slice(0, -1).toUpperCase()}/${raw.slice(-1).toLowerCase()}`);
    } else if (doc.kode_doc === "SK_KP_TERAKHIR") {
      const match = doc.nama_doc.match(/\(([IV]+)\/([a-e])\)/i);
      if (match) {
        setFormRankCode(`${match[1].toUpperCase()}/${match[2].toLowerCase()}`);
      }
    }
    editDialogRef.current?.showModal();
  }

  function openDeleteConfirmModal(doc: VaultDocumentItem) {
    setDeleteTarget(doc);
    deleteDialogRef.current?.showModal();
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

    let finalCode = "DOKUMEN_ASN";
    let finalName = "Dokumen Kepegawaian";
    let finalCategoryId: VaultDocumentItem["category_id"] = formCategory;
    let finalCategoryLabel = getCategoryFullLabel(formCategory);

    if (formTemplateId === "SK_KP_RANK") {
      const rankObj = MASTER_RANKS.find((r) => r.kode_golongan === formRankCode);
      const cleanGol = formRankCode.replace("/", "").toUpperCase();
      finalCode = `SK_KP_${cleanGol}`;
      finalName = `SK Kenaikan Pangkat Gol. ${formRankCode}${rankObj ? ` (${rankObj.nama_pangkat})` : ""}`;
      finalCategoryId = "chrono";
      finalCategoryLabel = getCategoryFullLabel("chrono");
    } else if (formTemplateId === "SKP_TAHUN_BEBAS") {
      const yr = tmtOrYear.replace(/[^0-9]/g, "").slice(-4) || formSkpYear;
      finalCode = "SKP_TAHUNAN";
      finalName = isPppk
        ? `Evaluasi Kinerja PPPK (SKP) Tahun ${yr}`
        : `SKP e-Kinerja Tahun ${yr}`;
      finalCategoryId = "yearly";
      finalCategoryLabel = getCategoryFullLabel("yearly");
    } else if (formTemplateId === "DOKUMEN_KUSTOM") {
      finalCode = `KUSTOM_${formCategory.toUpperCase()}`;
      finalName = formCustomTitle.trim() || `Dokumen ${getCategoryFullLabel(formCategory)}`;
      finalCategoryId = formCategory;
      finalCategoryLabel = getCategoryFullLabel(formCategory);
    } else if (selectedModalTemplate) {
      finalCode = selectedModalTemplate.kode_doc;
      finalName = selectedModalTemplate.nama_doc;
      finalCategoryId = selectedModalTemplate.category_id;
      finalCategoryLabel = selectedModalTemplate.category_label;
    }

    const normalizedTmtOrYear =
      selectedBehavior === "PERIODIC_YEARLY" && !tmtOrYear.startsWith("Tahun")
        ? `Tahun ${tmtOrYear}`
        : tmtOrYear;

    const cleanYearTag = normalizedTmtOrYear.replace(/[^0-9]/g, "").slice(-4);
    const defaultFilename =
      finalCode === "SKP_TAHUNAN" && cleanYearTag
        ? `SKP_${cleanYearTag}_${user.nip}.pdf`
        : `${finalCode}_${user.nip}.pdf`;
    const newFilename = selectedFileName || defaultFilename;

    // Anti-duplikasi untuk golongan pangkat sama, SKP tahun sama, atau dokumen SINGLE
    const existingDoc = visibleVaultDocs.find((d) => {
      if (finalCode.startsWith("SK_KP_")) {
        if (d.kode_doc === finalCode) return true;
        const golLabel = finalCode.replace("SK_KP_", "");
        const formattedGol = `${golLabel.slice(0, -1)}/${golLabel.slice(-1)}`.toLowerCase();
        return d.kode_doc === "SK_KP_TERAKHIR" && d.nama_doc.toLowerCase().includes(formattedGol);
      }
      if (finalCode === "SKP_TAHUNAN" && cleanYearTag) {
        return d.kode_doc === "SKP_TAHUNAN" && d.tmt_or_year.includes(cleanYearTag);
      }
      if (selectedBehavior === "SINGLE") {
        return d.kode_doc === finalCode;
      }
      return false;
    });

    if (existingDoc) {
      replaceVaultDoc(
        existingDoc.id,
        newFilename,
        sizeText,
        nomorDokumen.trim() || existingDoc.nomor_dokumen,
        normalizedTmtOrYear,
      );
      pushToast(
        `Versi v${existingDoc.version + 1} diperbarui`,
        `${existingDoc.nama_doc} sudah ada dan diperbarui ke versi terbaru.`,
      );
      if (selectedDocId) {
        runSmoothTransition(() => setSelectedDocId(existingDoc.id), detailPaneRef);
      }
      uploadDialogRef.current?.close();
      return;
    }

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
      tmt_or_year: normalizedTmtOrYear,
      size_label: sizeText,
      version: 1,
      status_verifikasi: "UNVERIFIED",
      compression_status: simulatedSizeMb <= 2 ? "SKIPPED_TTE" : "PENDING",
      is_locked: false,
      archived_versions: [],
    };
    addVaultDoc(newDoc);
    pushToast("Dokumen ditambahkan ke Brankas", newDoc.nama_doc);
    uploadDialogRef.current?.close();
  }

  function handleSaveEditMeta(e: React.FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    const isRankDoc = !isPppk && editTarget.kode_doc.startsWith("SK_KP_") && formCategory === "chrono";
    const cleanGol = formRankCode.replace("/", "").toUpperCase();
    const rankObj = MASTER_RANKS.find((r) => r.kode_golongan === formRankCode);

    editVaultDocMeta(editTarget.id, {
      category_id: formCategory,
      category_label: getCategoryFullLabel(formCategory),
      kode_doc: isRankDoc ? `SK_KP_${cleanGol}` : editTarget.kode_doc,
      nama_doc: formCustomTitle.trim() || (isRankDoc && rankObj ? `SK Kenaikan Pangkat Gol. ${formRankCode} (${rankObj.nama_pangkat})` : editTarget.nama_doc),
      standardized_filename: isRankDoc ? `SK_KP_${cleanGol}_${user.nip}.pdf` : editTarget.standardized_filename,
      nomor_dokumen: nomorDokumen.trim() || editTarget.nomor_dokumen,
      tmt_or_year: tmtOrYear.trim() || editTarget.tmt_or_year,
    });
    pushToast("Informasi dokumen diperbarui", formCustomTitle.trim() || editTarget.nama_doc);
    editDialogRef.current?.close();
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    const deletedTitle = deleteTarget.nama_doc;
    if (selectedDocId === deleteTarget.id) {
      setSelectedDocId(null);
    }
    deleteVaultDoc(deleteTarget.id);
    deleteDialogRef.current?.close();
    setDeleteTarget(null);
    pushToast("Dokumen dihapus dari Brankas", deletedTitle);
  }

  const singleActionLabel = (doc: VaultDocumentItem) =>
    doc.status_verifikasi === "REJECTED"
      ? {
          label: "Perbaiki",
          toneClass: "bg-[#27272b] text-white hover:brightness-95",
        }
      : {
          label: "Lihat rincian",
          toneClass: "bg-[#ececef] text-[#232327] hover:brightness-95",
        };

  return (
    <AppShell user={user}>
      <Suspense fallback={null}>
        <VaultParamsSync onSync={handleParamSync} />
      </Suspense>
      <PageHeaderBar
        title={
          category === "yearly"
            ? "SKP Tahunan"
            : isPppk
              ? "Brankas Dokumen PPPK"
              : "Brankas Dokumen"
        }
        subtitle={
          category === "yearly"
            ? "Penilaian kinerja tahunan Anda"
            : isPppk
              ? "Arsip kontrak kerja, KGB, ijazah, dan evaluasi kinerja PPPK"
              : "Arsip digital kepegawaian Anda"
        }
      />

      {!selectedDoc ? (
        <section className="flex-1 cq-panel">
          <div
            style={{ viewTransitionName: "vault-master-panel" }}
            className="flex flex-col gap-4 wide-pane-reveal pb-6"
          >
            {/* 1. 4 Kartu KPI Kanvas Utama (3 Putih + 1 Kuning #f7d530 — persis template isBrankas) */}
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] text-left transition hover:brightness-95"
              >
                <div className="text-[13px] text-[#5e5e66]">Total dokumen</div>
                <div className="flex justify-between items-baseline gap-2 mt-1.5">
                  <strong className="text-[24px] font-bold tabular-nums">{visibleVaultDocs.length}</strong>
                  <span className="text-[13px] text-[#5e5e66]">Arsip</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === "verified" ? "all" : "verified")}
                className={`flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] text-left transition hover:brightness-95 ${
                  statusFilter === "verified" ? "ring-2 ring-[#27272b]" : ""
                }`}
              >
                <div className="text-[13px] text-[#5e5e66]">Terverifikasi</div>
                <div className="flex justify-between items-baseline gap-2 mt-1.5">
                  <strong className="text-[24px] font-bold tabular-nums">{verifiedCount}</strong>
                  <span className="text-[13px] text-[#5e5e66]">Sah BKN / Umpeg</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === "unverified" ? "all" : "unverified")}
                className={`flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327] text-left transition hover:brightness-95 ${
                  statusFilter === "unverified" ? "ring-2 ring-[#27272b]" : ""
                }`}
              >
                <div className="text-[13px] text-[#5e5e66]">Menunggu</div>
                <div className="flex justify-between items-baseline gap-2 mt-1.5">
                  <strong className="text-[24px] font-bold tabular-nums">{unverifiedCount}</strong>
                  <span className="text-[13px] text-[#5e5e66]">Verifikasi</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === "rejected" ? "all" : "rejected")}
                className={`flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-[#f7d530] text-[#232327] text-left transition hover:brightness-95 ${
                  statusFilter === "rejected" ? "ring-2 ring-[#232327]" : ""
                }`}
              >
                <div className="text-[13px] text-[#232327]">Perlu perbaikan</div>
                <div className="flex justify-between items-baseline gap-2 mt-1.5">
                  <strong className="text-[24px] font-bold tabular-nums">{rejectedCount}</strong>
                  <span className="text-[13px] text-[#232327]">Revisi</span>
                </div>
              </button>
            </div>

            {/* 2. Bar Kategori + Status + Referensi Standar (Kanan) + Tambah Dokumen */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {categoryTiles.map((c) => {
                  const isOn = category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={isOn}
                      onClick={() =>
                        runSmoothTransition(() => {
                          setCategory(c.id as CategoryFilter);
                          setSubFilter("ALL");
                        })
                      }
                      className={`bento-btn border ${
                        isOn
                          ? "bg-[#27272b] border-[#27272b] text-white"
                          : "bg-white border-[#d6d6dc] text-[#232327]"
                      }`}
                    >
                      {c.label} ({c.count})
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="bento-btn bg-white border border-[#d6d6dc] text-[#232327]"
                  >
                    <span>Cari: &ldquo;{searchQuery}&rdquo;</span>
                    <X className="w-3.5 h-3.5 text-[#5e5e66]" aria-hidden="true" />
                  </button>
                )}

                <div className="relative">
                  <label htmlFor="vault-status-filter" className="sr-only">
                    Filter status verifikasi
                  </label>
                  <select
                    id="vault-status-filter"
                    name="vault_status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="appearance-none min-h-[44px] pl-4 pr-9 rounded-[12px] bg-white border border-[#d6d6dc] text-[13px] font-bold text-[#232327]"
                  >
                    <option value="all">Semua status ({visibleVaultDocs.length})</option>
                    <option value="verified">Terverifikasi ({verifiedCount})</option>
                    <option value="unverified">Menunggu ({unverifiedCount})</option>
                    <option value="rejected">Perlu perbaikan ({rejectedCount})</option>
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>

                <button
                  type="button"
                  aria-expanded={showLegalBasis}
                  onClick={() => setShowLegalBasis((prev) => !prev)}
                  className={`bento-btn border ${
                    showLegalBasis
                      ? "bg-[#27272b] border-[#27272b] text-white"
                      : "bg-white border-[#d6d6dc] text-[#232327]"
                  }`}
                >
                  <Scale className="w-4 h-4" aria-hidden="true" />
                  <span>Referensi standar ({legalBasisList.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => openAddModal()}
                  className="bento-btn bg-[#27272b] text-white shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Tambah dokumen</span>
                </button>
              </div>
            </div>

            {/* 3. Sub-Pemilih Kontekstual Berbasis Kategori */}
            {category !== "all" && activeCategoryConfig && (
              <div className="bg-white rounded-[20px] px-[22px] py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-bold text-[#232327]">
                    {activeCategoryConfig.subPickerTitle}
                  </div>
                  <p className="text-[12px] text-[#5e5e66]">
                    Menampilkan dokumen yang sesuai kebutuhan kategori ini.
                  </p>
                </div>

                <div className="relative sm:w-80 shrink-0">
                  <label htmlFor="vault-category-subpicker" className="sr-only">
                    Pilih kebutuhan dalam kategori ini
                  </label>
                  <select
                    id="vault-category-subpicker"
                    value={subFilter}
                    onChange={(e) => setSubFilter(e.target.value)}
                    className="w-full appearance-none min-h-[44px] pl-4 pr-9 rounded-[12px] bg-[#f7f7f8] border border-[#d0d0d6] text-[13px] font-bold text-[#232327]"
                  >
                    <option value="ALL">
                      Semua tersimpan ({visibleVaultDocs.filter((d) => d.category_id === category).length})
                    </option>

                    {category === "yearly" ? (
                      SKP_YEAR_OPTIONS.map((yr) => {
                        const hasYear = visibleVaultDocs.some(
                          (d) => d.kode_doc === "SKP_TAHUNAN" && d.tmt_or_year.includes(yr),
                        );
                        return (
                          <option key={yr} value={yr}>
                            {isPppk ? `Evaluasi SKP PPPK ${yr}` : `SKP Tahun ${yr}`}{" "}
                            {hasYear ? "· (Tersedia)" : "· (Belum ada)"}
                          </option>
                        );
                      })
                    ) : category === "chrono" && !isPppk ? (
                      <>
                        <optgroup label="SK Kenaikan Pangkat (Gol. I/a s.d. IV/e)">
                          {activeCategoryTemplates
                            .filter((t) => t.isRankStep)
                            .map((t) => {
                              const hasDoc = visibleVaultDocs.some((d) => matchVaultDocToSlot(d, t));
                              return (
                                <option key={t.slotId} value={t.slotId}>
                                  Gol. {t.rankCode} — {t.jalurTerkait} ({hasDoc ? "Ada" : "Belum ada"})
                                </option>
                              );
                            })}
                        </optgroup>
                        <optgroup label="Kepangkatan & Gaji Lainnya">
                          {activeCategoryTemplates
                            .filter((t) => !t.isRankStep)
                            .map((t) => {
                              const hasDoc = visibleVaultDocs.some((d) => matchVaultDocToSlot(d, t));
                              return (
                                <option key={t.slotId} value={t.slotId}>
                                  {t.nama_doc} ({hasDoc ? "Ada" : "Belum ada"})
                                </option>
                              );
                            })}
                        </optgroup>
                      </>
                    ) : (
                      activeCategoryTemplates.map((t) => {
                        const hasDoc = visibleVaultDocs.some((d) => matchVaultDocToSlot(d, t));
                        return (
                          <option key={t.slotId} value={t.slotId}>
                            {t.nama_doc} ({hasDoc ? "Ada" : "Belum ada"})
                          </option>
                        );
                      })
                    )}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>
            )}

            {/* 4. Grid Dokumen Kiri + Panel Referensi Standar Membuka di Kanan */}
            <div
              className={`grid gap-4 items-start ${
                showLegalBasis ? "grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px]" : "grid-cols-1"
              }`}
            >
              <div className="min-w-0">

            {/* Area Kartu Dokumen (Hanya Dokumen Relevan) */}
            {filteredDocs.length === 0 ? (
              <div className="bg-white rounded-[22px] p-8 sm:p-10 text-center space-y-3 border-2 border-dashed border-[#dfd6c5]">
                {selectedSubTemplate ? (
                  <>
                    <div className="inline-flex px-3 py-1 rounded-full bg-[#fff3b8] text-[#6b4a00] text-xs font-bold">
                      {selectedSubTemplate.category_label}
                    </div>
                    <p className="text-base font-extrabold text-[#232327]">
                      {selectedSubTemplate.nama_doc} Belum Tersedia
                    </p>
                    <p className="text-xs sm:text-sm text-[#5e5e66] max-w-lg mx-auto leading-relaxed">
                      {selectedSubTemplate.placeholderNote} ({selectedSubTemplate.dasarHukum})
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          openAddModal({
                            cat: selectedSubTemplate.category_id,
                            presetSlotId: selectedSubTemplate.slotId,
                            presetYear:
                              selectedSubTemplate.storage_behavior === "PERIODIC_YEARLY"
                                ? selectedSubTemplate.defaultYearOrTmt
                                : undefined,
                          })
                        }
                        className="px-5 py-2.5 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2"
                      >
                        <UploadCloud className="w-4 h-4" aria-hidden="true" />
                        <span>Tambahkan Dokumen Ini</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubFilter("ALL")}
                        className="px-4 py-2.5 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
                      >
                        Lihat Semua di Kategori Ini
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-base font-extrabold text-[#232327]">
                      Belum ada dokumen yang cocok
                    </p>
                    <p className="text-xs sm:text-sm text-[#5e5e66]">
                      Ubah pencarian/filter, atau tambahkan dokumen baru ke kategori ini.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      {(searchQuery || statusFilter !== "all" || subFilter !== "ALL") && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setStatusFilter("all");
                            setSubFilter("ALL");
                          }}
                          className="px-4 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
                        >
                          Reset Filter
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openAddModal()}
                        className="px-5 py-2.5 rounded-full bg-[#232327] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tambah Dokumen</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
                {filteredDocs.map((doc) => {
                  const actionMeta = singleActionLabel(doc);
                  const isVerified =
                    doc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                    doc.status_verifikasi === "VERIFIED_UMPEG";
                  const isRejected = doc.status_verifikasi === "REJECTED";

                  return (
                    <article
                      key={doc.id}
                      onClick={() =>
                        runSmoothTransition(() => setSelectedDocId(doc.id), detailPaneRef)
                      }
                      className={`bg-white rounded-[20px] p-5 border flex flex-col gap-3.5 cursor-pointer transition hover:shadow-sm ${
                        isRejected ? "border-[#c8503a]" : "border-[#e0e0e5]"
                      }`}
                    >
                      <div className="flex justify-between items-center gap-2">
                        <svg
                          aria-hidden="true"
                          width="34"
                          height="40"
                          viewBox="0 0 36 42"
                          fill="none"
                          stroke="#27272b"
                          strokeWidth="2"
                        >
                          <path d="M3 3h20l10 10v26H3zM23 3v10h10M10 23h16M10 30h11" />
                        </svg>
                        <span
                          className={`text-[12px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                            isRejected
                              ? "bg-[#fbdcd5] text-[#8a2413]"
                              : isVerified
                                ? "bg-[#e6e6ea] text-[#27272b]"
                                : "bg-[#fff3b8] text-[#6b4a00]"
                          }`}
                        >
                          {formatVaultStatus(doc.status_verifikasi)}
                        </span>
                      </div>

                      <div className="flex-1 min-h-[76px]">
                        <div className="text-[12px] text-[#5e5e66]">
                          {doc.category_label} · v{doc.version} · {doc.tmt_or_year}
                        </div>
                        <h2 className="mt-1 mb-0 text-[16px] font-bold leading-[1.35] text-[#232327]">
                          {doc.nama_doc}
                        </h2>
                        {doc.catatan_revisi && (
                          <p className="mt-2 text-[12px] text-[#8a2413] leading-snug">
                            {doc.catatan_revisi}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isRejected) {
                            openReplaceModal(doc);
                          } else {
                            runSmoothTransition(() => setSelectedDocId(doc.id), detailPaneRef);
                          }
                        }}
                        className={`bento-btn w-full mt-auto ${actionMeta.toneClass}`}
                      >
                        {actionMeta.label}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
              </div>

              {/* Panel Kanan Referensi Standar (Membuka di sebelah kanan saat diminta) */}
              {showLegalBasis && (
                <aside
                  aria-label="Referensi Standar Dokumen"
                  className="bg-white rounded-[20px] p-[22px] border border-[#e0e0e5] space-y-3 detail-pane-reveal xl:sticky xl:top-7"
                >
                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#ebebee]">
                    <div>
                      <h2 className="m-0 text-[16px] font-bold text-[#232327]">
                        Referensi Standar {isPppk ? "PPPK" : "PNS"}
                      </h2>
                      <p className="text-[12px] text-[#5e5e66] mt-0.5">
                        {legalBasisList.length} regulasi acuan arsip
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLegalBasis(false)}
                      aria-label="Tutup referensi standar"
                      className="w-8 h-8 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-[#232327] flex items-center justify-center shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="divide-y divide-[#ebebee] max-h-[68vh] overflow-y-auto pr-1">
                    {legalBasisList.map((item) => (
                      <div key={item.id} className="py-3 first:pt-1 last:pb-0 space-y-1">
                        <div className="text-[13px] font-bold text-[#232327]">{item.regulasi}</div>
                        <div className="text-[12px] font-medium text-[#5e5e66]">{item.tentang}</div>
                        <p className="text-[12px] text-[#5e5e66] leading-relaxed">{item.cakupanDokumen}</p>
                      </div>
                    ))}
                  </div>
                </aside>
              )}
            </div>
          </div>
        </section>
      ) : (
        <div className="split-master-detail flex-1">
          {/* Daftar Dokumen Kiri (Ringkas — tanpa tombol ganda) */}
          <section
            style={{ viewTransitionName: "vault-master-panel" }}
            className="bg-white p-5 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setSelectedDocId(null))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lihat Semua Dokumen</span>
              </button>
              <span className="text-xs font-bold text-[#5e5e66]">{filteredDocs.length} dokumen</span>
            </div>

            <div className="relative">
              <label htmlFor="vault-search-side" className="sr-only">
                Cari dokumen
              </label>
              <Search
                className="w-4 h-4 text-[#5e5e66] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="vault-search-side"
                type="search"
                placeholder="Cari dokumen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 rounded-full bg-[#f1f1f3] border border-[#d6d6dc] text-xs text-[#232327]"
              />
            </div>

            <div className="space-y-2 max-h-[68vh] overflow-y-auto pr-0.5">
              {filteredDocs.map((doc) => {
                const active = doc.id === selectedDoc.id;
                const isVerified =
                  doc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                  doc.status_verifikasi === "VERIFIED_UMPEG";
                const isRejected = doc.status_verifikasi === "REJECTED";
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() =>
                      runSmoothTransition(() => setSelectedDocId(doc.id), detailPaneRef)
                    }
                    className={`w-full text-left rounded-2xl p-3.5 space-y-1.5 transition ${
                      active
                        ? "bg-white border-2 border-[#232327] shadow-sm"
                        : "bg-white border border-[#d6d6dc] hover:border-[#9e9ab0]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs sm:text-sm font-extrabold text-[#232327] leading-snug">
                        {doc.nama_doc}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                          isRejected
                            ? "bg-[#fbdcd5] text-[#8a2413]"
                            : isVerified
                              ? "bg-[#e6e6ea] text-[#232327]"
                              : "bg-[#fff3b8] text-[#6b4a00]"
                        }`}
                      >
                        v{doc.version}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5e5e66]">
                      {doc.category_label} · {doc.tmt_or_year} · {doc.size_label}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Detail Dokumen & Pengelolaan (Perbarui File, Edit Info, Riwayat, Hapus) */}
          <section
            ref={detailPaneRef}
            tabIndex={-1}
            className="bg-[#f1f1f3] fluid-pad space-y-4 detail-pane-reveal focus:outline-none cq-panel"
          >
            {(() => {
              const singleBtn = singleActionLabel(selectedDoc);
              const matchedSlot = slotCatalog.find((s) => matchVaultDocToSlot(selectedDoc, s));

              return (
                <>
                  <div className="bg-white rounded-[22px] p-5 border border-[#e0e0e5] space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="px-3 py-1 rounded-full bg-[#fff3b8] text-[#232327] text-xs font-bold">
                          {selectedDoc.category_label}
                        </span>
                        <h2 className="text-lg font-extrabold text-[#232327] mt-2">
                          {selectedDoc.nama_doc}
                        </h2>
                        <p className="text-xs font-mono text-[#5e5e66] break-all mt-0.5">
                          {selectedDoc.standardized_filename}
                        </p>
                      </div>

                      <span
                        className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold ${
                          selectedDoc.status_verifikasi === "REJECTED"
                            ? "bg-[#fbdcd5] text-[#8a2413]"
                            : selectedDoc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                                selectedDoc.status_verifikasi === "VERIFIED_UMPEG"
                              ? "bg-[#e6e6ea] text-[#232327]"
                              : "bg-[#fff3b8] text-[#6b4a00]"
                        }`}
                      >
                        {formatVaultStatus(selectedDoc.status_verifikasi)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#f1f1f3] rounded-2xl p-3.5">
                      <div>
                        <div className="text-[#5e5e66]">Nomor Dokumen</div>
                        <div className="font-bold text-[#232327] mt-0.5">{selectedDoc.nomor_dokumen}</div>
                      </div>
                      <div>
                        <div className="text-[#5e5e66]">Tahun / TMT</div>
                        <div className="font-bold text-[#232327] mt-0.5">{selectedDoc.tmt_or_year}</div>
                      </div>
                      <div>
                        <div className="text-[#5e5e66]">Versi &amp; Ukuran</div>
                        <div className="font-bold text-[#232327] mt-0.5">
                          v{selectedDoc.version} · {selectedDoc.size_label}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#5e5e66]">Status TTE</div>
                        <div className="font-bold text-[#232327] mt-0.5">
                          {formatCompressionLabel(selectedDoc.compression_status)}
                        </div>
                      </div>
                    </div>

                    {matchedSlot && (
                      <div className="rounded-2xl bg-[#f1f1f3] px-4 py-2.5 text-xs text-[#5e5e66]">
                        <strong>Dasar Hukum:</strong> {matchedSlot.dasarHukum} ({matchedSlot.jalurTerkait})
                      </div>
                    )}

                    {selectedDoc.catatan_revisi && (
                      <div className="rounded-2xl bg-[#fbdcd5] p-4 text-xs sm:text-sm text-[#8a2413]">
                        <strong>Catatan Pemeriksa:</strong> {selectedDoc.catatan_revisi}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openReplaceModal(selectedDoc)}
                        className={`py-2.5 px-5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition ${singleBtn.toneClass}`}
                      >
                        <UploadCloud className="w-4 h-4" aria-hidden="true" />
                        <span>{singleBtn.label}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditMetaModal(selectedDoc)}
                        className="py-2.5 px-4 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs sm:text-sm font-bold text-[#232327] inline-flex items-center gap-1.5 transition"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit Info</span>
                      </button>

                      {selectedDoc.archived_versions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setHistoryDoc(selectedDoc);
                            historyDialogRef.current?.showModal();
                          }}
                          className="py-2.5 px-4 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs sm:text-sm font-bold text-[#232327]"
                        >
                          Riwayat Versi ({selectedDoc.archived_versions.length})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openDeleteConfirmModal(selectedDoc)}
                        className="py-2.5 px-4 rounded-full bg-[#fbdcd5]/80 hover:bg-[#ffd4dd] text-xs sm:text-sm font-bold text-[#8a2413] inline-flex items-center gap-1.5 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => runSmoothTransition(() => setSelectedDocId(null))}
                        className="ml-auto py-2 px-4 rounded-full border border-[#d6d6dc] bg-white hover:bg-[#f1f1f3] text-xs font-bold text-[#232327]"
                      >
                        Tutup Pratinjau
                      </button>
                    </div>
                  </div>

                  <PdfPreviewMock
                    filename={selectedDoc.standardized_filename}
                    docTitle={selectedDoc.nama_doc}
                    subtitle={`${selectedDoc.tmt_or_year} · Nomor ${selectedDoc.nomor_dokumen}`}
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
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,440px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 border-b border-[#e0e0e5] flex items-center justify-between">
          <h2 id="dlg-vault-history-title" className="text-base font-extrabold text-[#232327]">
            Riwayat Versi Dokumen
          </h2>
          <form method="dialog">
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-full bg-[#232327] text-white text-xs font-bold"
            >
              Tutup
            </button>
          </form>
        </div>
        <div className="p-5 space-y-2.5 text-xs">
          <div className="rounded-xl bg-[#fff3b8] p-3 font-bold text-[#232327]">
            Versi Aktif (v{historyDoc?.version}): {historyDoc?.standardized_filename}
          </div>
          {historyDoc?.archived_versions.map((ver) => (
            <div key={ver.version} className="rounded-xl bg-[#f1f1f3] p-3 flex items-center justify-between">
              <div>
                <div className="font-bold text-[#232327]">Versi {ver.version}</div>
                <div className="text-[11px] text-[#5e5e66]">{ver.filename}</div>
              </div>
              <div className="text-right text-[11px] text-[#5e5e66]">
                <div>{ver.size_label}</div>
                <div>{ver.uploaded_at}</div>
              </div>
            </div>
          ))}
        </div>
      </dialog>

      {/* Add / Replace Document Modal */}
      <dialog
        ref={uploadDialogRef}
        aria-labelledby="dlg-vault-upload-title"
        className="m-auto rounded-[24px] p-0 w-[min(94dvw,560px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 border-b border-[#e0e0e5] flex items-center justify-between">
          <div>
            <h2 id="dlg-vault-upload-title" className="text-base font-extrabold text-[#232327]">
              {replaceTarget
                ? `Perbarui Dokumen (v${replaceTarget.version + 1})`
                : "Tambah Dokumen Berdasarkan Kategori"}
            </h2>
            <p className="text-xs text-[#5e5e66]">
              {replaceTarget
                ? replaceTarget.nama_doc
                : isPppk
                  ? "Pilih kategori berkas PPPK (kontrak, KGB, orientasi/profesi, ijazah, atau SKP), lalu unggah PDF."
                  : "Pilih kategori, jenis berkas (termasuk Golongan I/a–IV/e), lalu unggah PDF."}
            </p>
          </div>
          <form method="dialog">
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-full bg-[#f1f1f3] text-[#232327] text-xs font-bold"
            >
              Batal
            </button>
          </form>
        </div>

        <form onSubmit={handleSaveUpload} className="p-5 space-y-4">
          {!replaceTarget && (
            <div className="space-y-3 rounded-2xl bg-[#f1f1f3] p-3.5 border border-[#e0e0e5]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="vault-add-cat" className="block text-xs font-bold text-[#232327] mb-1">
                    1. Pilih Kategori
                  </label>
                  <select
                    id="vault-add-cat"
                    value={formCategory}
                    onChange={(e) =>
                      applyCategoryDefaults(e.target.value as VaultDocumentItem["category_id"])
                    }
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3 py-2 text-xs font-bold text-[#232327]"
                  >
                    {categoryConfigs.map((cfg) => (
                      <option key={cfg.id} value={cfg.id}>
                        {cfg.fullLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="vault-add-type" className="block text-xs font-bold text-[#232327] mb-1">
                    2. Pilih Jenis Dokumen
                  </label>
                  <select
                    id="vault-add-type"
                    value={formTemplateId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormTemplateId(val);
                      const found = slotCatalog.find((s) => s.slotId === val);
                      if (found) setTmtOrYear(found.defaultYearOrTmt);
                    }}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3 py-2 text-xs font-bold text-[#232327]"
                  >
                    {formCategory === "chrono" && !isPppk && (
                      <option value="SK_KP_RANK">SK Kenaikan Pangkat (Pilih Golongan I/a–IV/e)</option>
                    )}
                    {formCategory === "yearly" && (
                      <option value="SKP_TAHUN_BEBAS">
                        {isPppk ? "Evaluasi Kinerja PPPK (SKP)" : "SKP e-Kinerja Tahunan"}
                      </option>
                    )}
                    {slotCatalog
                      .filter((s) => s.category_id === formCategory && !s.isRankStep)
                      .map((s) => (
                        <option key={s.slotId} value={s.slotId}>
                          {s.nama_doc}
                        </option>
                      ))}
                    <option value="DOKUMEN_KUSTOM">+ Dokumen Baru (Tulis Judul Sendiri)</option>
                  </select>
                </div>
              </div>

              {formTemplateId === "SK_KP_RANK" && (
                <div>
                  <label htmlFor="vault-add-rank" className="block text-xs font-bold text-[#232327] mb-1">
                    3. Pilih Golongan Ruang (I/a s.d. IV/e)
                  </label>
                  <select
                    id="vault-add-rank"
                    value={formRankCode}
                    onChange={(e) => setFormRankCode(e.target.value)}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3 py-2 text-xs font-bold text-[#232327]"
                  >
                    {MASTER_RANKS.map((r) => (
                      <option key={r.id} value={r.kode_golongan}>
                        {r.kode_golongan} — {r.nama_pangkat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formTemplateId === "SKP_TAHUN_BEBAS" && (
                <div>
                  <label htmlFor="vault-add-year" className="block text-xs font-bold text-[#232327] mb-1">
                    3. Pilih Tahun Penilaian SKP
                  </label>
                  <select
                    id="vault-add-year"
                    value={formSkpYear}
                    onChange={(e) => {
                      setFormSkpYear(e.target.value);
                      setTmtOrYear(e.target.value);
                    }}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3 py-2 text-xs font-bold text-[#232327]"
                  >
                    {SKP_YEAR_OPTIONS.map((yr) => (
                      <option key={yr} value={yr}>
                        Tahun {yr}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formTemplateId === "DOKUMEN_KUSTOM" && (
                <div>
                  <label htmlFor="vault-add-custom" className="block text-xs font-bold text-[#232327] mb-1">
                    Nama / Judul Dokumen Baru
                  </label>
                  <input
                    id="vault-add-custom"
                    type="text"
                    required
                    placeholder="Contoh: Sertifikat Diklat Teknis / SK Penugasan"
                    value={formCustomTitle}
                    onChange={(e) => setFormCustomTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>
              )}

              {selectedModalTemplate && (
                <p className="text-[11px] text-[#5e5e66] leading-relaxed">
                  <strong>{selectedModalTemplate.dasarHukum}:</strong> {selectedModalTemplate.placeholderNote}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="vault-nomor" className="block text-xs font-bold text-[#232327] mb-1">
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
                className="w-full rounded-xl border border-[#d6d6dc] px-3.5 py-2 text-xs font-medium"
              />
            </div>

            <div>
              <label htmlFor="vault-tmt" className="block text-xs font-bold text-[#232327] mb-1">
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
                className="w-full rounded-xl border border-[#d6d6dc] px-3.5 py-2 text-xs font-medium"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sim-size" className="block text-xs font-bold text-[#232327] mb-1">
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
              className="w-full accent-[#232327]"
            />
            {simulatedSizeMb > 2 && (
              <div className="mt-2 rounded-xl bg-[#fbdcd5] border border-[#c8503a] p-2.5 text-[11px] font-semibold text-[#8a2413]">
                Berkas di atas 2 MB akan dikompresi sistem dan berisiko merusak TTE.
              </div>
            )}
          </div>

          <label className="flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-[#cfcdd9] bg-[#f1f1f3] hover:bg-[#efeff4] cursor-pointer text-center">
            <UploadCloud className="w-6 h-6 text-[#232327] mb-1" aria-hidden="true" />
            <span className="text-xs font-bold text-[#232327]">
              {selectedFileName || "Klik untuk memilih berkas PDF"}
            </span>
            <span className="text-[11px] text-[#5e5e66] mt-0.5">Maksimal 2 MB disarankan</span>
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
            className="w-full py-2.5 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs font-bold transition"
          >
            {replaceTarget ? "Simpan Pembaruan File" : "Simpan Dokumen ke Brankas"}
          </button>
        </form>
      </dialog>

      {/* Edit Metadata Modal */}
      <dialog
        ref={editDialogRef}
        aria-labelledby="dlg-vault-edit-title"
        className="m-auto rounded-[24px] p-0 w-[min(94dvw,500px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 border-b border-[#e0e0e5] flex items-center justify-between">
          <div>
            <h2 id="dlg-vault-edit-title" className="text-base font-extrabold text-[#232327]">
              Edit Informasi Dokumen
            </h2>
            <p className="text-xs text-[#5e5e66]">Perbaiki judul, kategori, nomor, atau TMT dokumen.</p>
          </div>
          <form method="dialog">
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-full bg-[#f1f1f3] text-[#232327] text-xs font-bold"
            >
              Batal
            </button>
          </form>
        </div>

        <form onSubmit={handleSaveEditMeta} className="p-5 space-y-4">
          <div>
            <label htmlFor="edit-doc-title" className="block text-xs font-bold text-[#232327] mb-1">
              Nama / Judul Dokumen
            </label>
            <input
              id="edit-doc-title"
              type="text"
              required
              value={formCustomTitle}
              onChange={(e) => setFormCustomTitle(e.target.value)}
              className="w-full rounded-xl border border-[#d6d6dc] px-3.5 py-2 text-xs font-medium"
            />
          </div>

          <div>
            <label htmlFor="edit-doc-cat" className="block text-xs font-bold text-[#232327] mb-1">
              Kategori Arsip
            </label>
            <select
              id="edit-doc-cat"
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value as VaultDocumentItem["category_id"])}
              className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3 py-2 text-xs font-bold text-[#232327]"
            >
              {categoryConfigs.map((cfg) => (
                <option key={cfg.id} value={cfg.id}>
                  {cfg.fullLabel}
                </option>
              ))}
            </select>
          </div>

          {!isPppk && editTarget?.kode_doc.startsWith("SK_KP_") && formCategory === "chrono" && (
            <div>
              <label htmlFor="edit-doc-rank" className="block text-xs font-bold text-[#232327] mb-1">
                Golongan Ruang Pangkat
              </label>
              <select
                id="edit-doc-rank"
                value={formRankCode}
                onChange={(e) => {
                  const nextGol = e.target.value;
                  setFormRankCode(nextGol);
                  const found = MASTER_RANKS.find((r) => r.kode_golongan === nextGol);
                  if (found) {
                    setFormCustomTitle(`SK Kenaikan Pangkat Gol. ${found.kode_golongan} (${found.nama_pangkat})`);
                  }
                }}
                className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3 py-2 text-xs font-bold text-[#232327]"
              >
                {MASTER_RANKS.map((r) => (
                  <option key={r.id} value={r.kode_golongan}>
                    {r.kode_golongan} — {r.nama_pangkat}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-doc-nomor" className="block text-xs font-bold text-[#232327] mb-1">
                Nomor Dokumen / SK
              </label>
              <input
                id="edit-doc-nomor"
                type="text"
                required
                value={nomorDokumen}
                onChange={(e) => setNomorDokumen(e.target.value)}
                className="w-full rounded-xl border border-[#d6d6dc] px-3.5 py-2 text-xs font-medium"
              />
            </div>

            <div>
              <label htmlFor="edit-doc-tmt" className="block text-xs font-bold text-[#232327] mb-1">
                Tahun / TMT
              </label>
              <input
                id="edit-doc-tmt"
                type="text"
                required
                value={tmtOrYear}
                onChange={(e) => setTmtOrYear(e.target.value)}
                className="w-full rounded-xl border border-[#d6d6dc] px-3.5 py-2 text-xs font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#232327] hover:bg-[#27272b] text-white text-xs font-bold transition"
          >
            Simpan Perubahan
          </button>
        </form>
      </dialog>

      {/* Delete Confirmation Modal */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="dlg-vault-delete-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,440px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-vault-delete-title" className="text-base font-extrabold text-[#232327]">
            Hapus Dokumen dari Brankas?
          </h2>
          <p className="text-xs text-[#5e5e66] leading-relaxed">
            Dokumen <strong>{deleteTarget?.nama_doc}</strong> ({deleteTarget?.tmt_or_year}) akan dihapus dari daftar arsip Anda.
          </p>
          {(deleteTarget?.status_verifikasi === "VERIFIED_OFFICIAL" ||
            deleteTarget?.status_verifikasi === "VERIFIED_UMPEG") && (
            <div className="rounded-xl bg-[#fbdcd5] border border-[#c8503a] p-3 text-[11px] font-semibold text-[#8a2413]">
              Perhatian: Dokumen ini sudah terverifikasi ({formatVaultStatus(deleteTarget.status_verifikasi)}). Pastikan Anda memang tidak lagi memerlukannya.
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <form method="dialog">
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold text-[#232327]"
              >
                Batal
              </button>
            </form>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 rounded-full bg-[#8a2413] hover:bg-[#8a2413] text-white text-xs font-bold transition"
            >
              Ya, Hapus Dokumen
            </button>
          </div>
        </div>
      </dialog>
    </AppShell>
  );
}
