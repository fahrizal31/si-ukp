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
  Pencil,
  Trash2,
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
          label: "Unggah Perbaikan",
          toneClass: "bg-[#93000a] text-white hover:bg-[#720007]",
        }
      : {
          label: `Perbarui File (v${doc.version + 1})`,
          toneClass: "bg-[#1e1b29] text-white hover:bg-[#312d42]",
        };

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title={isPppk ? "Brankas Dokumen PPPK" : "Brankas Dokumen"}
        titleBadge={
          <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-xs font-extrabold">
            {visibleVaultDocs.length} Dokumen
          </span>
        }
        subtitle={
          isPppk
            ? "Kelola kontrak kerja, perpanjangan PK, KGB, izin profesi, ijazah, dan evaluasi kinerja PPPK sesuai kategori."
            : "Pilih kategori untuk menyaring berkas (misal Golongan I/a–IV/e), lalu tambah, ubah, perbarui, atau hapus dokumen sesuai kebutuhan."
        }
        tabListLabel="Kategori Dokumen Brankas"
        activeTab={category}
        onTabChange={(nextCat) => {
          runSmoothTransition(() => {
            setCategory(nextCat as CategoryFilter);
            setSubFilter("ALL");
          });
        }}
        tabs={categoryTiles.map((c) => ({
          id: c.id,
          label: c.label,
          badge: c.count,
        }))}
      />

      {!selectedDoc ? (
        <section className="bg-[#f6f6f9] fluid-pad flex-1 cq-panel">
          <div
            style={{ viewTransitionName: "vault-master-panel" }}
            className="wide-frame space-y-5 wide-pane-reveal"
          >
            {/* Strip Ringkas Pastel */}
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
                onClick={() => setStatusFilter("all")}
                className={`bg-[#fdebd2] rounded-2xl p-3.5 text-center transition hover:shadow-sm ${
                  statusFilter === "all" ? "ring-2 ring-[#5d4b32]" : ""
                }`}
              >
                <div className="text-lg font-extrabold text-[#5d4b32]">{visibleVaultDocs.length}</div>
                <div className="text-xs font-semibold text-[#5d4b32]">Total Tersimpan</div>
              </button>
            </div>

            {/* Bar Pencarian + Status + Tambah Dokumen */}
            <search>
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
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
                    placeholder="Cari nama dokumen, nomor SK, golongan, atau tahun..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white border border-[#e5e4ec] text-sm text-[#1e1b29]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="relative sm:w-52">
                    <label htmlFor="vault-status-filter" className="sr-only">
                      Filter status verifikasi
                    </label>
                    <select
                      id="vault-status-filter"
                      name="vault_status"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full appearance-none pl-4 pr-9 py-2.5 rounded-full bg-white border border-[#e5e4ec] text-xs sm:text-sm font-bold text-[#1e1b29]"
                    >
                      <option value="all">Semua Status ({visibleVaultDocs.length})</option>
                      <option value="verified">Terverifikasi ({verifiedCount})</option>
                      <option value="unverified">Menunggu Cek ({unverifiedCount})</option>
                      <option value="rejected">Perlu Revisi ({rejectedCount})</option>
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#575468] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => openAddModal()}
                    className="px-5 py-2.5 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Tambah Dokumen</span>
                  </button>
                </div>
              </div>
            </search>

            {/* Sub-Pemilih Kontekstual Berbasis Kategori */}
            {category !== "all" && activeCategoryConfig && (
              <div className="bg-white rounded-[22px] border border-[#ecebf2] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs sm:text-sm font-extrabold text-[#1e1b29]">
                    {activeCategoryConfig.subPickerTitle}
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#575468]">
                    Menampilkan dokumen yang relevan tanpa menumpuk kartu kosong.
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
                    className="w-full appearance-none pl-4 pr-9 py-2.5 rounded-full bg-[#f6f6f9] border border-[#e5e4ec] text-xs font-bold text-[#1e1b29]"
                  >
                    <option value="ALL">
                      Tampilkan Semua Tersimpan ({visibleVaultDocs.filter((d) => d.category_id === category).length})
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
                    className="w-4 h-4 text-[#575468] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>
            )}

            {/* Banner Ringkas Acuan Dasar Hukum (Expandable) */}
            <div className="bg-white rounded-[22px] border border-[#ecebf2] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowLegalBasis((prev) => !prev)}
                aria-expanded={showLegalBasis}
                className="w-full px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#faf9fc] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-[#ebe1fc] text-[#1e192c] flex items-center justify-center shrink-0">
                    <Scale className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#1e1b29]">
                      Referensi Standar Dokumen {isPppk ? "PPPK" : "PNS"} ({legalBasisList.length} Regulasi)
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f6f6f9] text-xs font-bold text-[#1e1b29] shrink-0">
                  <span>{showLegalBasis ? "Tutup" : "Lihat Dasar Hukum"}</span>
                  {showLegalBasis ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </span>
              </button>

              {showLegalBasis && (
                <div className="px-5 pb-5 pt-2 border-t border-[#ecebf2] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 bg-[#fcfbfe]">
                  {legalBasisList.map((item) => (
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

            {/* Area Kartu Dokumen (Hanya Dokumen Relevan) */}
            {filteredDocs.length === 0 ? (
              <div className="bg-white rounded-[22px] p-8 sm:p-10 text-center space-y-3 border-2 border-dashed border-[#dfd6c5]">
                {selectedSubTemplate ? (
                  <>
                    <div className="inline-flex px-3 py-1 rounded-full bg-[#fdebd2] text-[#5d4b32] text-xs font-bold">
                      {selectedSubTemplate.category_label}
                    </div>
                    <p className="text-base font-extrabold text-[#1e1b29]">
                      {selectedSubTemplate.nama_doc} Belum Tersedia
                    </p>
                    <p className="text-xs sm:text-sm text-[#575468] max-w-lg mx-auto leading-relaxed">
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
                        className="px-5 py-2.5 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2"
                      >
                        <UploadCloud className="w-4 h-4" aria-hidden="true" />
                        <span>Tambahkan Dokumen Ini</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubFilter("ALL")}
                        className="px-4 py-2.5 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29]"
                      >
                        Lihat Semua di Kategori Ini
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-base font-extrabold text-[#1e1b29]">
                      Belum ada dokumen yang cocok
                    </p>
                    <p className="text-xs sm:text-sm text-[#575468]">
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
                          className="px-4 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29]"
                        >
                          Reset Filter
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openAddModal()}
                        className="px-5 py-2.5 rounded-full bg-[#1e1b29] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tambah Dokumen</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="auto-grid-cards">
                {filteredDocs.map((doc) => {
                  const actionMeta = singleActionLabel(doc);
                  const isVerified =
                    doc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                    doc.status_verifikasi === "VERIFIED_UMPEG";
                  const isRejected = doc.status_verifikasi === "REJECTED";
                  const matchedSlot = slotCatalog.find((s) => matchVaultDocToSlot(doc, s));

                  return (
                    <article
                      key={doc.id}
                      className={`bg-white rounded-[22px] p-5 flex flex-col justify-between gap-4 border transition hover:shadow-md ${
                        isRejected ? "border-[#f5b4c1]" : "border-[#ecebf2]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          runSmoothTransition(() => setSelectedDocId(doc.id), detailPaneRef)
                        }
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
                        {matchedSlot && (
                          <p className="text-[11px] font-semibold text-[#575468]">
                            {matchedSlot.dasarHukum}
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
                          onClick={() =>
                            runSmoothTransition(() => setSelectedDocId(doc.id), detailPaneRef)
                          }
                          className="flex-1 py-2 px-3 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pratinjau &amp; Kelola</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openReplaceModal(doc)}
                          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${actionMeta.toneClass}`}
                        >
                          <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{actionMeta.label}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ) : (
        <div className="split-master-detail flex-1">
          {/* Daftar Dokumen Kiri (Ringkas — tanpa tombol ganda) */}
          <section
            style={{ viewTransitionName: "vault-master-panel" }}
            className="bg-white p-5 border-b xl:border-b-0 xl:border-r border-[#ecebf2] space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setSelectedDocId(null))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lihat Semua Dokumen</span>
              </button>
              <span className="text-xs font-bold text-[#575468]">{filteredDocs.length} dokumen</span>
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
                placeholder="Cari dokumen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 rounded-full bg-[#f6f6f9] border border-[#e5e4ec] text-xs text-[#1e1b29]"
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

          {/* Detail Dokumen & Pengelolaan (Perbarui File, Edit Info, Riwayat, Hapus) */}
          <section
            ref={detailPaneRef}
            tabIndex={-1}
            className="bg-[#f6f6f9] fluid-pad space-y-4 detail-pane-reveal focus:outline-none cq-panel"
          >
            {(() => {
              const singleBtn = singleActionLabel(selectedDoc);
              const matchedSlot = slotCatalog.find((s) => matchVaultDocToSlot(selectedDoc, s));

              return (
                <>
                  <div className="bg-white rounded-[22px] p-5 border border-[#ecebf2] space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-xs font-bold">
                          {selectedDoc.category_label}
                        </span>
                        <h2 className="text-lg font-extrabold text-[#1e1b29] mt-2">
                          {selectedDoc.nama_doc}
                        </h2>
                        <p className="text-xs font-mono text-[#575468] break-all mt-0.5">
                          {selectedDoc.standardized_filename}
                        </p>
                      </div>

                      <span
                        className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold ${
                          selectedDoc.status_verifikasi === "REJECTED"
                            ? "bg-[#ffe6eb] text-[#6b1027]"
                            : selectedDoc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                                selectedDoc.status_verifikasi === "VERIFIED_UMPEG"
                              ? "bg-[#d7eff5] text-[#1e1b29]"
                              : "bg-[#fdebd2] text-[#5d4b32]"
                        }`}
                      >
                        {formatVaultStatus(selectedDoc.status_verifikasi)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#f6f6f9] rounded-2xl p-3.5">
                      <div>
                        <div className="text-[#575468]">Nomor Dokumen</div>
                        <div className="font-bold text-[#1e1b29] mt-0.5">{selectedDoc.nomor_dokumen}</div>
                      </div>
                      <div>
                        <div className="text-[#575468]">Tahun / TMT</div>
                        <div className="font-bold text-[#1e1b29] mt-0.5">{selectedDoc.tmt_or_year}</div>
                      </div>
                      <div>
                        <div className="text-[#575468]">Versi &amp; Ukuran</div>
                        <div className="font-bold text-[#1e1b29] mt-0.5">
                          v{selectedDoc.version} · {selectedDoc.size_label}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#575468]">Status TTE</div>
                        <div className="font-bold text-[#1e1b29] mt-0.5">
                          {formatCompressionLabel(selectedDoc.compression_status)}
                        </div>
                      </div>
                    </div>

                    {matchedSlot && (
                      <div className="rounded-2xl bg-[#f6f6f9] px-4 py-2.5 text-xs text-[#4a4359]">
                        <strong>Dasar Hukum:</strong> {matchedSlot.dasarHukum} ({matchedSlot.jalurTerkait})
                      </div>
                    )}

                    {selectedDoc.catatan_revisi && (
                      <div className="rounded-2xl bg-[#ffe6eb] p-4 text-xs sm:text-sm text-[#6b1027]">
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
                        className="py-2.5 px-4 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs sm:text-sm font-bold text-[#1e1b29] inline-flex items-center gap-1.5 transition"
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
                          className="py-2.5 px-4 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs sm:text-sm font-bold text-[#1e1b29]"
                        >
                          Riwayat Versi ({selectedDoc.archived_versions.length})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openDeleteConfirmModal(selectedDoc)}
                        className="py-2.5 px-4 rounded-full bg-[#ffe6eb]/80 hover:bg-[#ffd4dd] text-xs sm:text-sm font-bold text-[#6b1027] inline-flex items-center gap-1.5 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => runSmoothTransition(() => setSelectedDocId(null))}
                        className="ml-auto py-2 px-4 rounded-full border border-[#dfdde8] bg-white hover:bg-[#f6f6f9] text-xs font-bold text-[#1e1b29]"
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
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,440px)] bg-white shadow-2xl border border-[#ecebf2] backdrop:bg-[#1e1b29]/40"
      >
        <div className="p-5 border-b border-[#ecebf2] flex items-center justify-between">
          <h2 id="dlg-vault-history-title" className="text-base font-extrabold text-[#1e1b29]">
            Riwayat Versi Dokumen
          </h2>
          <form method="dialog">
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-full bg-[#1e1b29] text-white text-xs font-bold"
            >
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

      {/* Add / Replace Document Modal */}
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
                : "Tambah Dokumen Berdasarkan Kategori"}
            </h2>
            <p className="text-xs text-[#575468]">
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
              className="px-3.5 py-1.5 rounded-full bg-[#f6f6f9] text-[#1e1b29] text-xs font-bold"
            >
              Batal
            </button>
          </form>
        </div>

        <form onSubmit={handleSaveUpload} className="p-5 space-y-4">
          {!replaceTarget && (
            <div className="space-y-3 rounded-2xl bg-[#f6f6f9] p-3.5 border border-[#ecebf2]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="vault-add-cat" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    1. Pilih Kategori
                  </label>
                  <select
                    id="vault-add-cat"
                    value={formCategory}
                    onChange={(e) =>
                      applyCategoryDefaults(e.target.value as VaultDocumentItem["category_id"])
                    }
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3 py-2 text-xs font-bold text-[#1e1b29]"
                  >
                    {categoryConfigs.map((cfg) => (
                      <option key={cfg.id} value={cfg.id}>
                        {cfg.fullLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="vault-add-type" className="block text-xs font-bold text-[#1e1b29] mb-1">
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
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3 py-2 text-xs font-bold text-[#1e1b29]"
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
                  <label htmlFor="vault-add-rank" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    3. Pilih Golongan Ruang (I/a s.d. IV/e)
                  </label>
                  <select
                    id="vault-add-rank"
                    value={formRankCode}
                    onChange={(e) => setFormRankCode(e.target.value)}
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

              {formTemplateId === "SKP_TAHUN_BEBAS" && (
                <div>
                  <label htmlFor="vault-add-year" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    3. Pilih Tahun Penilaian SKP
                  </label>
                  <select
                    id="vault-add-year"
                    value={formSkpYear}
                    onChange={(e) => {
                      setFormSkpYear(e.target.value);
                      setTmtOrYear(e.target.value);
                    }}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3 py-2 text-xs font-bold text-[#1e1b29]"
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
                  <label htmlFor="vault-add-custom" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Nama / Judul Dokumen Baru
                  </label>
                  <input
                    id="vault-add-custom"
                    type="text"
                    required
                    placeholder="Contoh: Sertifikat Diklat Teknis / SK Penugasan"
                    value={formCustomTitle}
                    onChange={(e) => setFormCustomTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>
              )}

              {selectedModalTemplate && (
                <p className="text-[11px] text-[#4a4359] leading-relaxed">
                  <strong>{selectedModalTemplate.dasarHukum}:</strong> {selectedModalTemplate.placeholderNote}
                </p>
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
            {replaceTarget ? "Simpan Pembaruan File" : "Simpan Dokumen ke Brankas"}
          </button>
        </form>
      </dialog>

      {/* Edit Metadata Modal */}
      <dialog
        ref={editDialogRef}
        aria-labelledby="dlg-vault-edit-title"
        className="m-auto rounded-[24px] p-0 w-[min(94dvw,500px)] bg-white shadow-2xl border border-[#ecebf2] backdrop:bg-[#1e1b29]/40"
      >
        <div className="p-5 border-b border-[#ecebf2] flex items-center justify-between">
          <div>
            <h2 id="dlg-vault-edit-title" className="text-base font-extrabold text-[#1e1b29]">
              Edit Informasi Dokumen
            </h2>
            <p className="text-xs text-[#575468]">Perbaiki judul, kategori, nomor, atau TMT dokumen.</p>
          </div>
          <form method="dialog">
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-full bg-[#f6f6f9] text-[#1e1b29] text-xs font-bold"
            >
              Batal
            </button>
          </form>
        </div>

        <form onSubmit={handleSaveEditMeta} className="p-5 space-y-4">
          <div>
            <label htmlFor="edit-doc-title" className="block text-xs font-bold text-[#1e1b29] mb-1">
              Nama / Judul Dokumen
            </label>
            <input
              id="edit-doc-title"
              type="text"
              required
              value={formCustomTitle}
              onChange={(e) => setFormCustomTitle(e.target.value)}
              className="w-full rounded-xl border border-[#dfdde8] px-3.5 py-2 text-xs font-medium"
            />
          </div>

          <div>
            <label htmlFor="edit-doc-cat" className="block text-xs font-bold text-[#1e1b29] mb-1">
              Kategori Arsip
            </label>
            <select
              id="edit-doc-cat"
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value as VaultDocumentItem["category_id"])}
              className="w-full rounded-xl border border-[#dfdde8] bg-white px-3 py-2 text-xs font-bold text-[#1e1b29]"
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
              <label htmlFor="edit-doc-rank" className="block text-xs font-bold text-[#1e1b29] mb-1">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-doc-nomor" className="block text-xs font-bold text-[#1e1b29] mb-1">
                Nomor Dokumen / SK
              </label>
              <input
                id="edit-doc-nomor"
                type="text"
                required
                value={nomorDokumen}
                onChange={(e) => setNomorDokumen(e.target.value)}
                className="w-full rounded-xl border border-[#dfdde8] px-3.5 py-2 text-xs font-medium"
              />
            </div>

            <div>
              <label htmlFor="edit-doc-tmt" className="block text-xs font-bold text-[#1e1b29] mb-1">
                Tahun / TMT
              </label>
              <input
                id="edit-doc-tmt"
                type="text"
                required
                value={tmtOrYear}
                onChange={(e) => setTmtOrYear(e.target.value)}
                className="w-full rounded-xl border border-[#dfdde8] px-3.5 py-2 text-xs font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs font-bold transition"
          >
            Simpan Perubahan
          </button>
        </form>
      </dialog>

      {/* Delete Confirmation Modal */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="dlg-vault-delete-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,440px)] bg-white shadow-2xl border border-[#ecebf2] backdrop:bg-[#1e1b29]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-vault-delete-title" className="text-base font-extrabold text-[#1e1b29]">
            Hapus Dokumen dari Brankas?
          </h2>
          <p className="text-xs text-[#4b4858] leading-relaxed">
            Dokumen <strong>{deleteTarget?.nama_doc}</strong> ({deleteTarget?.tmt_or_year}) akan dihapus dari daftar arsip Anda.
          </p>
          {(deleteTarget?.status_verifikasi === "VERIFIED_OFFICIAL" ||
            deleteTarget?.status_verifikasi === "VERIFIED_UMPEG") && (
            <div className="rounded-xl bg-[#ffe6eb] border border-[#f5b4c1] p-3 text-[11px] font-semibold text-[#6b1027]">
              Perhatian: Dokumen ini sudah terverifikasi ({formatVaultStatus(deleteTarget.status_verifikasi)}). Pastikan Anda memang tidak lagi memerlukannya.
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <form method="dialog">
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#f6f6f9] text-xs font-bold text-[#1e1b29]"
              >
                Batal
              </button>
            </form>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 rounded-full bg-[#93000a] hover:bg-[#720007] text-white text-xs font-bold transition"
            >
              Ya, Hapus Dokumen
            </button>
          </div>
        </div>
      </dialog>
    </AppShell>
  );
}
