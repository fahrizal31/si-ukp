"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  TrendingUp,
  Briefcase,
  Award,
  GraduationCap,
  BookOpen,
  HeartHandshake,
  Eye,
  UploadCloud,
  CalendarClock,
  XCircle,
  Send,
  AlertTriangle,
  ChevronDown,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  FileText,
  ShieldCheck,
  ExternalLink,
  Lock,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeaderBar } from "@/components/PageHeaderBar";
import { RbacGuard } from "@/components/RbacGuard";
import { PdfPreviewMock } from "@/components/PdfPreviewMock";
import { useDemoSession } from "@/lib/demo-session";
import {
  KP_PERIODS_2027,
  MASTER_EDUCATION_LEVELS,
  MASTER_RANKS,
  formatProposalStatus,
  formatVaultStatus,
  getNextRank,
  getPersonalVaultDocs,
  type KpProposalItem,
  type VaultDocumentItem,
} from "@/lib/mock-data";
import {
  analyzeKpEligibility,
  getKpJalurStandardSpec,
  isFungsionalRankJenjangChange,
  isVaultDocAllowedForKpSlot,
  type KpRequirementSlot,
} from "@/lib/vault-legal-catalog";
import { runSmoothTransition } from "@/lib/view-transition";
import { useToast } from "@/components/ToastRegion";

type KpWorkspaceTab = "wizard" | "bts" | "daftar";
type JalurKp = KpProposalItem["jenis_kp"];

const JALUR_TILES: {
  id: JalurKp;
  label: string;
  icon: React.ReactNode;
  shortDesc: string;
  wideDesc: string;
  pastelBg: string;
  matchingJobType?: "PELAKSANA" | "STRUKTURAL" | "FUNGSIONAL";
  disabled?: boolean;
  disabledBadge?: string;
}[] = [
  {
    id: "REGULER",
    label: "Reguler",
    icon: <Briefcase className="w-5 h-5" />,
    shortDesc: "Staf (Tiap 4 Thn)",
    wideDesc: "Untuk jabatan pelaksana/staf. Cukup SK Pangkat Terakhir & SKP 2 tahun.",
    pastelBg: "bg-[#e6e6ea]/55",
    matchingJobType: "PELAKSANA",
  },
  {
    id: "STRUKTURAL",
    label: "Struktural",
    icon: <TrendingUp className="w-5 h-5" />,
    shortDesc: "Pejabat Eselon",
    wideDesc: "Untuk pejabat struktural eselon dengan SK Pelantikan (atau Diklatpim/S-2 untuk IV/a).",
    pastelBg: "bg-[#fff3b8]/65",
    matchingJobType: "STRUKTURAL",
  },
  {
    id: "FUNGSIONAL",
    label: "Fungsional",
    icon: <Award className="w-5 h-5" />,
    shortDesc: "Fungsional & PAK",
    wideDesc: "Untuk jabatan fungsional tertentu berbasis angka kredit (PAK) & uji kompetensi.",
    pastelBg: "bg-[#fff3b8]/65",
    matchingJobType: "FUNGSIONAL",
  },
  {
    id: "PI",
    label: "Penyesuaian Ijazah",
    icon: <GraduationCap className="w-5 h-5" />,
    shortDesc: "Ujian PI",
    wideDesc: "Bagi PNS yang telah lulus pendidikan lebih tinggi & sertifikat ujian PI.",
    pastelBg: "bg-[#fbe57a]/45",
    disabled: true,
    disabledBadge: "Versi Penuh",
  },
  {
    id: "TUBEL",
    label: "Tugas Belajar",
    icon: <BookOpen className="w-5 h-5" />,
    shortDesc: "Sedang / Lulus Tubel",
    wideDesc: "Bagi PNS yang sedang atau telah selesai menjalankan tugas belajar.",
    pastelBg: "bg-[#f7f7f8]",
  },
  {
    id: "PENGABDIAN",
    label: "Pengabdian",
    icon: <HeartHandshake className="w-5 h-5" />,
    shortDesc: "Pra-Pensiun",
    wideDesc: "Kenaikan pangkat pengabdian menjelang batas usia pensiun (BUP).",
    pastelBg: "bg-[#f3f2f8]",
    disabled: true,
    disabledBadge: "Versi Penuh",
  },
];

export default function KpWizardPage() {
  const { user, vaultDocs, proposals, upsertProposal, updateProposalStatus } = useDemoSession();
  const { pushToast } = useToast();

  const personalVaultDocs = useMemo(
    () => getPersonalVaultDocs(user, vaultDocs),
    [user, vaultDocs],
  );
  const myBtsProposal = proposals.find((p) => p.nip === user.nip && p.status === "BTS_BKN");
  const myProposals = proposals.filter((p) => p.nip === user.nip);

  const [activeTab, setActiveTab] = useState<KpWorkspaceTab>("wizard");
  const [selectedPeriodId, setSelectedPeriodId] = useState("2027-05");
  const [selectedJalur, setSelectedJalur] = useState<JalurKp | null>(null);
  const [isNaikJenjang, setIsNaikJenjang] = useState(true);
  const [orChoice, setOrChoice] = useState<"A" | "B">("A");
  const [selectedVaultDocMap, setSelectedVaultDocMap] = useState<Record<string, string>>({});
  const [declaredMyAsn, setDeclaredMyAsn] = useState(false);
  const [declaredHukdis, setDeclaredHukdis] = useState(false);
  const [catatanPemohon, setCatatanPemohon] = useState("");
  const [ssMyAsnFilename, setSsMyAsnFilename] = useState<string>("");
  const [btsUploadedFile, setBtsUploadedFile] = useState<string>("");
  const [btsDetailOpen, setBtsDetailOpen] = useState(false);
  const [selectedDaftarId, setSelectedDaftarId] = useState<string | null>(null);

  const [previewDocTitle, setPreviewDocTitle] = useState("SK Pangkat Terakhir & SKP 2 Tahun");
  const [previewDocFile, setPreviewDocFile] = useState<string>(`SK_KP_${user.nip}.pdf`);
  const [actionTargetId, setActionTargetId] = useState<string | null>(null);

  const wizardDetailRef = useRef<HTMLElement>(null);
  const btsDetailRef = useRef<HTMLElement>(null);
  const daftarDetailRef = useRef<HTMLElement>(null);
  const previewDialogRef = useRef<HTMLDialogElement>(null);
  const rolloverDialogRef = useRef<HTMLDialogElement>(null);
  const withdrawDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("tab") === "bts" && myBtsProposal) {
        setActiveTab("bts");
        setBtsDetailOpen(true);
      }
    }
  }, [myBtsProposal]);

  const selectedPeriod =
    KP_PERIODS_2027.find((p) => p.id === selectedPeriodId) ?? KP_PERIODS_2027[3];

  const currentRankKode = user.current_rank?.kode_golongan ?? "III/c";
  const nextRank = getNextRank(user.current_rank_id);
  const currentEdu = MASTER_EDUCATION_LEVELS.find((e) => e.id === user.education_level_id);
  const maxEduRank = MASTER_RANKS.find((r) => r.id === currentEdu?.max_regular_rank_id);

  const duplicateInPeriod = myProposals.find((p) => p.periode_id === selectedPeriodId);

  const jalurSpec = useMemo(
    () =>
      selectedJalur
        ? getKpJalurStandardSpec(selectedJalur, {
            currentRankCode: currentRankKode,
            targetRankCode: nextRank.kode_golongan,
            isNaikJenjang,
          })
        : null,
    [selectedJalur, currentRankKode, nextRank.kode_golongan, isNaikJenjang],
  );

  const eligibility = useMemo(
    () =>
      selectedJalur
        ? analyzeKpEligibility({
            user,
            periodId: selectedPeriodId,
            jalur: selectedJalur,
            nextRank,
            currentEdu,
            maxEduRank,
            duplicateInPeriod,
            vaultDocs: personalVaultDocs,
          })
        : null,
    [
      user,
      selectedPeriodId,
      selectedJalur,
      nextRank,
      currentEdu,
      maxEduRank,
      duplicateInPeriod,
      personalVaultDocs,
    ],
  );

  const activeRequiredSlots = useMemo(() => {
    if (!jalurSpec) return [];
    return jalurSpec.slots.filter((s) => !s.orGroup || s.orGroup === orChoice);
  }, [jalurSpec, orChoice]);

  // Urutkan dokumen Brankas terverifikasi lebih dulu, kunci golongan saat ini, dan hindari duplikasi SKP tahun yang sama
  const getCompliantDocsForSlot = (
    slot: KpRequirementSlot,
    excludeDocId?: string,
  ): { usable: VaultDocumentItem[]; rejected: VaultDocumentItem[] } => {
    const rankWeight = (status: VaultDocumentItem["status_verifikasi"]) =>
      status === "VERIFIED_OFFICIAL" ? 0 : status === "VERIFIED_UMPEG" ? 1 : status === "UNVERIFIED" ? 2 : 3;

    const allMatched = personalVaultDocs
      .filter((doc) => isVaultDocAllowedForKpSlot(doc, slot, currentRankKode))
      .sort((a, b) => rankWeight(a.status_verifikasi) - rankWeight(b.status_verifikasi));

    let usable = allMatched.filter(
      (doc) => doc.status_verifikasi !== "REJECTED" && doc.id !== excludeDocId,
    );
    if (slot.matchCurrentRankOnly) {
      const exactRankSk = usable.filter((d) => d.kode_doc !== "SK_PNS");
      if (exactRankSk.length > 0) {
        usable = exactRankSk;
      }
    }
    const rejected = allMatched.filter((doc) => doc.status_verifikasi === "REJECTED");
    return { usable, rejected };
  };

  const resolvedSlotDocs = useMemo(() => {
    const result: Record<string, VaultDocumentItem | null> = {};
    let pickedSkp1Id: string | undefined;

    for (const slot of activeRequiredSlots) {
      const { usable } = getCompliantDocsForSlot(
        slot,
        slot.slotKey === "skp_2" ? pickedSkp1Id : undefined,
      );
      const userPickedId = selectedVaultDocMap[slot.slotKey];
      const chosen =
        (userPickedId ? usable.find((d) => d.id === userPickedId) : undefined) ??
        usable[0] ??
        null;
      result[slot.slotKey] = chosen;
      if (slot.slotKey === "skp_1" && chosen) {
        pickedSkp1Id = chosen.id;
      }
    }
    return result;
  }, [activeRequiredSlots, personalVaultDocs, selectedVaultDocMap, currentRankKode]);

  const missingMandatorySlots = useMemo(
    () => activeRequiredSlots.filter((slot) => slot.required && !resolvedSlotDocs[slot.slotKey]),
    [activeRequiredSlots, resolvedSlotDocs],
  );

  if (user.status_kepegawaian !== "PNS") {
    return (
      <AppShell user={user}>
        <RbacGuard
          title="Usul Kenaikan Pangkat Khusus PNS"
          requiredSummary="Pegawai Negeri Sipil (PNS)"
          reason={`Status akun Anda saat ini adalah ${user.status_kepegawaian}. Pengajuan kenaikan pangkat hanya tersedia bagi PNS, sedangkan arsip tetap dapat dikelola di Brankas.`}
          suggestedPersonaKey="pns_bts"
          suggestedPersonaLabel="Pegawai PNS"
        />
      </AppShell>
    );
  }

  const selectedDaftarProp = myProposals.find((p) => p.id === selectedDaftarId) ?? null;

  function handleSelectJalur(jalurId: JalurKp) {
    const tile = JALUR_TILES.find((j) => j.id === jalurId);
    if (tile?.disabled) return;
    runSmoothTransition(() => {
      setSelectedJalur(jalurId);
      setOrChoice("A");
      setSelectedVaultDocMap({});
      if (jalurId === "FUNGSIONAL") {
        setIsNaikJenjang(
          isFungsionalRankJenjangChange(currentRankKode, nextRank.kode_golongan),
        );
      }
    }, wizardDetailRef);
  }

  function handleClearJalur() {
    runSmoothTransition(() => {
      setSelectedJalur(null);
      setSelectedVaultDocMap({});
    });
  }

  function handleSaveOrSubmit(isSubmit: boolean) {
    if (!selectedJalur || !jalurSpec) {
      pushToast("Pilih Jalur KP dahulu", "Tentukan salah satu jalur kenaikan pangkat.", "warning");
      return;
    }
    if (isSubmit && eligibility && eligibility.blockers.length > 0) {
      pushToast(
        "Belum memenuhi syarat jalur KP",
        eligibility.blockers[0],
        "warning",
      );
      return;
    }
    if (isSubmit && missingMandatorySlots.length > 0) {
      const firstMissing = missingMandatorySlots[0];
      pushToast(
        "Berkas Brankas belum memenuhi standar",
        `Lengkapi/perbaiki dokumen wajib "${firstMissing.label}" di Brankas terlebih dahulu.`,
        "warning",
      );
      return;
    }
    if (isSubmit && !ssMyAsnFilename) {
      pushToast(
        "Lampiran MyASN belum dipilih",
        "Unggah tangkapan layar profil MyASN sebelum mengirim usulan.",
        "warning",
      );
      return;
    }
    if (isSubmit && (!declaredMyAsn || !declaredHukdis)) {
      pushToast(
        "Pernyataan belum dicentang",
        "Centang kedua pernyataan sebelum mengirim usulan.",
        "warning",
      );
      return;
    }

    const attachedDocs: KpProposalItem["documents"] = [];
    activeRequiredSlots.forEach((slot) => {
      const chosen = resolvedSlotDocs[slot.slotKey];
      if (!chosen) return;
      const isOfficialOrUmpeg =
        chosen.status_verifikasi === "VERIFIED_OFFICIAL" ||
        chosen.status_verifikasi === "VERIFIED_UMPEG";
      attachedDocs.push({
        id: `d-${slot.slotKey}-${Date.now()}`,
        kode_doc: chosen.kode_doc,
        label: `${slot.label}: ${chosen.nama_doc}`,
        filename: chosen.standardized_filename,
        source: "AUTO_ATTACH_VAULT",
        status: isOfficialOrUmpeg ? "VALID" : "PENDING",
        requirement_group: slot.orGroup ? `${selectedJalur}_OR_${slot.orGroup}` : undefined,
        preview_subtitle: `Dari Brankas · ${chosen.tmt_or_year} · No. ${chosen.nomor_dokumen}`,
      });
    });

    const jalurDetailLabel = (() => {
      switch (selectedJalur) {
        case "FUNGSIONAL":
          return isNaikJenjang
            ? "KP Fungsional · Naik Jenjang Jabatan"
            : "KP Fungsional · Tetap Jenjang (PAK)";
        case "STRUKTURAL":
          return nextRank.kode_golongan === "IV/a"
            ? "KP Struktural · Lintas Ruang III/d → IV/a"
            : "KP Struktural · Pejabat Eselon";
        case "TUBEL":
          return orChoice === "A"
            ? "KP Tugas Belajar · Selesai Studi (Lulus)"
            : "KP Tugas Belajar · Sedang Menjalani Studi";
        case "REGULER":
          return currentRankKode === "II/d" && nextRank.kode_golongan === "III/a"
            ? "KP Reguler · Lintas Ruang II/d → III/a (STLUD I)"
            : "KP Reguler · Pelaksana / Staf";
        default:
          return `KP ${selectedJalur}`;
      }
    })();

    const newItem: KpProposalItem = {
      id: `prop-${user.nip}-${selectedPeriodId}`,
      nip: user.nip,
      nama_lengkap: user.nama_lengkap,
      opd_id: user.opd_id,
      nama_opd: user.nama_opd,
      sub_unit_kerja: user.sub_unit_kerja ?? "OPD Induk",
      jabatan: user.nama_jabatan ?? undefined,
      periode_id: selectedPeriod.id,
      periode_label: selectedPeriod.label.replace("Periode ", ""),
      jenis_kp: selectedJalur,
      jalur_detail_label: jalurDetailLabel,
      catatan_pemohon: catatanPemohon.trim() || undefined,
      golongan_asal: currentRankKode,
      golongan_tujuan: nextRank.kode_golongan,
      tmt_pangkat: user.tmt_pangkat_terakhir ?? "2023-04-01",
      pendidikan: user.education_level?.kode_pendidikan ?? "S-1",
      status: isSubmit ? "SUBMITTED" : "DRAFT",
      is_myasn_declared: declaredMyAsn,
      is_hukdis_clear: declaredHukdis,
      is_profile_verified: user.is_profile_verified,
      documents: [
        ...attachedDocs,
        {
          id: `d2-${Date.now()}`,
          kode_doc: "SS_MYASN",
          label: "Tangkapan Layar Profil MyASN",
          filename: ssMyAsnFilename || `SS_MYASN_${user.nip}.png`,
          source: "EPHEMERAL_UPLOAD",
          status: "PENDING",
          preview_subtitle: "Lampiran periode ini",
        },
      ],
    };

    upsertProposal(newItem);
    pushToast(
      isSubmit ? "Usulan dikirim ke Umpeg" : "Draf disimpan",
      `${selectedPeriod.label} · ${jalurDetailLabel} (${currentRankKode} → ${nextRank.kode_golongan})`,
    );
    if (isSubmit) {
      setCatatanPemohon("");
      runSmoothTransition(() => {
        setActiveTab("daftar");
        setSelectedDaftarId(newItem.id);
      }, daftarDetailRef);
    }
  }

  function handleSubmitBtsFix() {
    if (!myBtsProposal) return;
    updateProposalStatus(myBtsProposal.id, "READY_FOR_BKPSDM", {
      bts_note: "Perbaikan BTS sudah dikirim kembali oleh pegawai ke BKPSDM.",
    });
    pushToast("Perbaikan dikirim ke BKPSDM", "Berkas masuk kembali ke antrean BKPSDM.");
    runSmoothTransition(() => {
      setBtsDetailOpen(false);
      setActiveTab("daftar");
      setSelectedDaftarId(myBtsProposal.id);
    }, daftarDetailRef);
  }

  const activeJalurObj = selectedJalur
    ? JALUR_TILES.find((j) => j.id === selectedJalur)
    : null;
  const kpFilledCount = useMemo(() => {
    if (!jalurSpec) return 0;
    const mandatory = jalurSpec.slots.filter((s) => s.required && !s.orGroup);
    if (mandatory.length === 0) return 100;
    const readyCount = mandatory.filter((s) => Boolean(resolvedSlotDocs[s.slotKey])).length;
    return Math.round((readyCount / mandatory.length) * 100);
  }, [jalurSpec, resolvedSlotDocs]);

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title="Usul Kenaikan Pangkat"
        subtitle="Pilih periode dan jalur usulan"
        tabListLabel="Navigasi Pengajuan Kenaikan Pangkat"
        activeTab={activeTab}
        onTabChange={(nextId) => {
          runSmoothTransition(() => {
            setActiveTab(nextId as KpWorkspaceTab);
          });
        }}
        tabs={[
          { id: "wizard", label: "Pengajuan baru" },
          {
            id: "bts",
            label: "Perbaikan",
            badge: myBtsProposal ? 1 : 0,
          },
          { id: "daftar", label: "Daftar usulan", badge: myProposals.length },
        ]}
      />

      {/* TAB 1: PENGAJUAN BARU — BENTO KANVAS #f1f1f3 (IDENTIK PROTOTIPE isKp) */}
      {activeTab === "wizard" && (
        <section className="flex-1 cq-panel">
          <div
            style={{ viewTransitionName: "kp-master-panel" }}
            className="flex flex-col gap-4 wide-pane-reveal pb-6"
          >
            {/* 4 Kartu KPI Usul KP (3 Putih + 1 Kuning #f7d530) */}
            <div className="flex flex-wrap gap-4">
              <div className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327]">
                <div className="text-[13px] text-[#5e5e66]">Periode dipilih</div>
                <strong className="block mt-1.5 text-[24px] font-bold leading-tight">
                  {selectedPeriod.label.replace("Periode ", "")}
                </strong>
              </div>
              <div className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327]">
                <div className="text-[13px] text-[#5e5e66]">Jalur</div>
                <strong className="block mt-1.5 text-[24px] font-bold leading-tight">
                  {activeJalurObj ? activeJalurObj.label : "Belum dipilih"}
                </strong>
              </div>
              <div className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327]">
                <div className="text-[13px] text-[#5e5e66]">Golongan saat ini</div>
                <strong className="block mt-1.5 text-[24px] font-bold leading-tight">
                  {currentRankKode}
                </strong>
              </div>
              <div className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-[#f7d530] text-[#232327]">
                <div className="text-[13px] text-[#232327]">
                  {selectedJalur ? "Kelengkapan berkas" : "Target golongan"}
                </div>
                <div className="flex justify-between items-baseline gap-2 mt-1.5">
                  <strong className="text-[24px] font-bold leading-tight tabular-nums">
                    {selectedJalur ? `${kpFilledCount}%` : nextRank.kode_golongan}
                  </strong>
                  <span className="text-[13px]">Draf</span>
                </div>
              </div>
            </div>

            {/* 2 Kartu Pilihan Berdampingan: 1. Pilih periode & 2. Pilih jalur */}
            <div className="flex flex-wrap gap-4">
              <section className="flex-[1_1_420px] min-w-0 bg-white rounded-[20px] p-[22px] flex flex-col gap-3.5">
                <h2 className="m-0 text-[18px] font-bold text-[#232327]">1. Pilih periode</h2>
                <p className="m-0 text-[14px] leading-[1.55] text-[#5e5e66]">
                  Tanggal dalam kurung adalah batas pengajuan ke Umpeg OPD.
                </p>
                <div className="flex flex-wrap gap-2">
                  {KP_PERIODS_2027.map((per) => {
                    const isOn = selectedPeriodId === per.id;
                    return (
                      <button
                        key={per.id}
                        type="button"
                        aria-pressed={isOn}
                        onClick={() => setSelectedPeriodId(per.id)}
                        className={`bento-btn border ${
                          isOn
                            ? "bg-[#27272b] border-[#27272b] text-white"
                            : "bg-white border-[#d6d6dc] text-[#232327]"
                        }`}
                      >
                        {per.label.replace("Periode ", "")} ({per.cutoffOpd})
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="flex-[1_1_420px] min-w-0 bg-white rounded-[20px] p-[22px] flex flex-col gap-3.5">
                <h2 className="m-0 text-[18px] font-bold text-[#232327]">2. Pilih jalur</h2>
                <p className="m-0 text-[14px] leading-[1.55] text-[#5e5e66]">
                  Pilih jalur kenaikan pangkat untuk memeriksa syarat dan melampirkan berkas dari Brankas.
                </p>
                <div className="flex flex-wrap gap-2">
                  {JALUR_TILES.map((jalur) => {
                    const isOn = selectedJalur === jalur.id;
                    const isLocked = Boolean(jalur.disabled);
                    return (
                      <button
                        key={jalur.id}
                        type="button"
                        disabled={isLocked}
                        aria-disabled={isLocked}
                        aria-pressed={isOn}
                        onClick={() => handleSelectJalur(jalur.id)}
                        className={`bento-btn border ${
                          isLocked
                            ? "bg-[#ececef] border-[#d6d6dc] text-[#4c4c54]"
                            : isOn
                              ? "bg-[#27272b] border-[#27272b] text-white"
                              : "bg-white border-[#d6d6dc] text-[#232327]"
                        }`}
                      >
                        <span>
                          {jalur.label}
                          {isLocked ? " · versi penuh" : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Row 3: Kelengkapan Berkas Terstandar & Kirim Usulan (Hanya terbuka setelah memilih jalur) */}
            {selectedJalur && jalurSpec && (() => {
              const standardSlots = jalurSpec.slots.filter((s) => !s.orGroup);
              const orSlotA = jalurSpec.slots.find((s) => s.orGroup === "A");
              const orSlotB = jalurSpec.slots.find((s) => s.orGroup === "B");
              const activeOrSlot = orChoice === "A" ? orSlotA : orSlotB;

              const renderSlotPickerCard = (slot: KpRequirementSlot) => {
                const excludeId =
                  slot.slotKey === "skp_2" ? resolvedSlotDocs["skp_1"]?.id : undefined;
                const { usable, rejected } = getCompliantDocsForSlot(slot, excludeId);
                const chosenDoc = resolvedSlotDocs[slot.slotKey];

                return (
                  <div
                    key={slot.slotKey}
                    className="py-3.5 border-b border-[#ebebee] last:border-b-0 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[14px] font-bold text-[#232327]">
                          {slot.label}
                        </div>
                        <p className="text-[12px] text-[#5e5e66] mt-0.5">{slot.standardRule}</p>
                      </div>

                      {chosenDoc && (
                        <span
                          className={`px-2.5 py-1 rounded-full text-[12px] font-bold shrink-0 ${
                            chosenDoc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                            chosenDoc.status_verifikasi === "VERIFIED_UMPEG"
                              ? "bg-[#e6e6ea] text-[#27272b]"
                              : "bg-[#fff3b8] text-[#6b4a00]"
                          }`}
                        >
                          {formatVaultStatus(chosenDoc.status_verifikasi)}
                        </span>
                      )}
                    </div>

                    {usable.length > 0 && chosenDoc ? (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                        <div className="relative flex-1">
                          <label htmlFor={`kp-slot-${slot.slotKey}`} className="sr-only">
                            Pilih {slot.label} dari Brankas
                          </label>
                          <select
                            id={`kp-slot-${slot.slotKey}`}
                            value={chosenDoc.id}
                            onChange={(e) =>
                              setSelectedVaultDocMap((prev) => ({
                                ...prev,
                                [slot.slotKey]: e.target.value,
                              }))
                            }
                            className="w-full appearance-none min-h-[44px] rounded-[12px] border border-[#d0d0d6] bg-white pl-3.5 pr-9 text-[13px] font-bold text-[#232327]"
                          >
                            {usable.map((doc) => (
                              <option key={doc.id} value={doc.id}>
                                {doc.nama_doc} · {doc.tmt_or_year} ({formatVaultStatus(doc.status_verifikasi)})
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setPreviewDocTitle(chosenDoc.nama_doc);
                            setPreviewDocFile(chosenDoc.standardized_filename);
                            previewDialogRef.current?.showModal();
                          }}
                          className="bento-btn bg-[#ececef] text-[#232327] shrink-0"
                        >
                          Pratinjau
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`rounded-[14px] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          rejected.length > 0
                            ? "bg-[#fbdcd5] text-[#8a2413]"
                            : "bg-[#f7f7f8] text-[#232327]"
                        }`}
                      >
                        <div className="text-[13px]">
                          {rejected.length > 0
                            ? `${rejected[0].nama_doc} perlu diperbaiki terlebih dahulu di Brankas.`
                            : slot.slotKey === "skp_2"
                              ? "Perlu 2 dokumen SKP dari tahun yang berbeda di Brankas."
                              : "Dokumen belum tersedia di Brankas."}
                        </div>
                        <Link href="/vault" className="bento-btn bg-[#27272b] text-white shrink-0">
                          {rejected.length > 0 ? "Perbaiki di Brankas" : "Buka Brankas"}
                        </Link>
                      </div>
                    )}
                  </div>
                );
              };

              return (
                <div className="flex flex-wrap gap-4">
                  {/* Kiri: Berkas wajib dari Brankas */}
                  <section
                    ref={wizardDetailRef}
                    tabIndex={-1}
                    className="flex-[2_1_520px] min-w-0 bg-white rounded-[20px] p-[22px] flex flex-col gap-3 focus:outline-none"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="m-0 text-[18px] font-bold text-[#232327]">
                        Berkas wajib · {activeJalurObj?.label} ({currentRankKode} → {nextRank.kode_golongan})
                      </h2>
                      <button
                        type="button"
                        onClick={handleClearJalur}
                        className="text-[13px] font-bold text-[#5e5e66] hover:text-[#232327]"
                      >
                        Tutup rincian
                      </button>
                    </div>

                    <div>
                      {standardSlots.map((slot) => renderSlotPickerCard(slot))}

                      {orSlotA && orSlotB && jalurSpec.orGroupTitle ? (
                        <div className="py-3.5 border-b border-[#ebebee] space-y-3">
                          <div className="text-[14px] font-bold text-[#232327]">
                            {jalurSpec.orGroupTitle}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              aria-pressed={orChoice === "A"}
                              onClick={() => setOrChoice("A")}
                              className={`bento-btn border ${
                                orChoice === "A"
                                  ? "bg-[#27272b] border-[#27272b] text-white"
                                  : "bg-white border-[#d6d6dc] text-[#232327]"
                              }`}
                            >
                              {orSlotA.orOptionTitle ?? orSlotA.label}
                            </button>
                            <button
                              type="button"
                              aria-pressed={orChoice === "B"}
                              onClick={() => setOrChoice("B")}
                              className={`bento-btn border ${
                                orChoice === "B"
                                  ? "bg-[#27272b] border-[#27272b] text-white"
                                  : "bg-white border-[#d6d6dc] text-[#232327]"
                              }`}
                            >
                              {orSlotB.orOptionTitle ?? orSlotB.label}
                            </button>
                          </div>
                          {activeOrSlot && renderSlotPickerCard(activeOrSlot)}
                        </div>
                      ) : null}
                    </div>

                    {/* Unggah Tangkapan Layar Profil MyASN */}
                    <div className="pt-2 space-y-2">
                      <div className="text-[14px] font-bold text-[#232327]">
                        Tangkapan layar profil MyASN (PDF / JPG / PNG, maks. 2 MB)
                      </div>
                      <label className="block w-full p-5 border-2 border-dashed border-[#a9a9b2] rounded-[14px] bg-[#f7f7f8] cursor-pointer text-[13px] font-bold text-[#232327] text-center">
                        <span>
                          {ssMyAsnFilename
                            ? `${ssMyAsnFilename} (klik untuk ganti)`
                            : "Pilih berkas tangkapan layar profil MyASN"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const extOk = /\.(pdf|jpe?g|png)$/i.test(f.name);
                            if (!extOk) {
                              pushToast("Format berkas ditolak", "Gunakan PNG, JPG, atau PDF.", "warning");
                              e.target.value = "";
                              return;
                            }
                            if (f.size > 2 * 1024 * 1024) {
                              pushToast("Ukuran berkas melebihi standar", "Maksimal 2 MB.", "warning");
                              e.target.value = "";
                              return;
                            }
                            setSsMyAsnFilename(f.name);
                            pushToast("Lampiran MyASN dipilih", f.name);
                          }}
                        />
                      </label>
                    </div>
                  </section>

                  {/* Kanan: Cek Syarat & Kirim Pengajuan */}
                  <section className="flex-[1_1_280px] min-w-0 bg-white rounded-[20px] p-[22px] flex flex-col gap-4 self-start">
                    <h2 className="m-0 text-[18px] font-bold text-[#232327]">Ringkasan &amp; kirim</h2>

                    {selectedJalur === "FUNGSIONAL" && (
                      <label className="flex items-center justify-between gap-3 py-2 border-b border-[#ebebee] cursor-pointer text-[13px] font-bold text-[#232327]">
                        <span>Naik jenjang jabatan ({currentRankKode} → {nextRank.kode_golongan})</span>
                        <input
                          id="toggle-naik-jenjang"
                          type="checkbox"
                          checked={isNaikJenjang}
                          onChange={(e) => setIsNaikJenjang(e.target.checked)}
                          className="w-4 h-4 accent-[#232327]"
                        />
                      </label>
                    )}

                    {eligibility && (
                      <dl className="m-0 flex flex-col">
                        {eligibility.checks.map((chk) => (
                          <div
                            key={chk.id}
                            className="flex justify-between gap-3 py-2.5 border-b border-[#ebebee] text-[13px]"
                          >
                            <dt className="text-[#5e5e66]">{chk.label}</dt>
                            <dd
                              className={`m-0 font-bold text-right ${
                                chk.status === "BLOCK"
                                  ? "text-[#8a2413]"
                                  : chk.status === "WARNING"
                                    ? "text-[#6b4a00]"
                                    : "text-[#232327]"
                              }`}
                            >
                              {chk.status === "BLOCK"
                                ? "Belum memenuhi"
                                : chk.status === "WARNING"
                                  ? "Perlu cek"
                                  : "Memenuhi"}
                            </dd>
                          </div>
                        ))}
                        <div className="flex justify-between gap-3 py-2.5 border-b border-[#ebebee] text-[13px]">
                          <dt className="text-[#5e5e66]">Berkas Brankas</dt>
                          <dd className="m-0 font-bold text-right text-[#232327]">
                            {missingMandatorySlots.length === 0
                              ? "Lengkap"
                              : `${missingMandatorySlots.length} belum siap`}
                          </dd>
                        </div>
                      </dl>
                    )}

                    <div>
                      <label htmlFor="kp-catatan-pemohon" className="block text-[13px] font-bold text-[#232327] mb-1.5">
                        Catatan untuk Umpeg (opsional)
                      </label>
                      <input
                        id="kp-catatan-pemohon"
                        type="text"
                        placeholder="Catatan singkat untuk pemeriksa"
                        value={catatanPemohon}
                        onChange={(e) => setCatatanPemohon(e.target.value)}
                        className="w-full min-h-[44px] rounded-[12px] border border-[#d0d0d6] bg-white px-3.5 text-[14px] text-[#232327]"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <label className="flex items-start gap-2.5 cursor-pointer text-[13px] text-[#232327]">
                        <input
                          type="checkbox"
                          checked={declaredMyAsn}
                          onChange={(e) => setDeclaredMyAsn(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-[#232327]"
                        />
                        <span>Data profil MyASN BKN sudah sesuai dan terbaru.</span>
                      </label>
                      <label className="flex items-start gap-2.5 cursor-pointer text-[13px] text-[#232327]">
                        <input
                          type="checkbox"
                          checked={declaredHukdis}
                          onChange={(e) => setDeclaredHukdis(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-[#232327]"
                        />
                        <span>Tidak sedang menjalani hukuman disiplin atau cuti di luar tanggungan negara.</span>
                      </label>
                    </div>

                    <div className="flex flex-col gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSaveOrSubmit(true)}
                        className="bento-btn bg-[#27272b] text-white w-full"
                      >
                        Kirim pengajuan
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveOrSubmit(false)}
                        className="bento-btn bg-[#ececef] text-[#232327] w-full"
                      >
                        Simpan draf
                      </button>
                    </div>
                  </section>
                </div>
              );
            })()}
          </div>
        </section>
      )}

      {/* TAB 2: PERBAIKAN BKN (BTS) — RINGKAS LEBAR -> KLIK BUKA FORM DI SAMPING */}
      {activeTab === "bts" && (
        <section className="bg-[#f1f1f3] fluid-pad flex-1 flex flex-col cq-panel">
          {!myBtsProposal ? (
            <div className="max-w-xl mx-auto my-auto bg-white rounded-[24px] p-8 text-center space-y-3 border border-[#e0e0e5] wide-pane-reveal">
              <CheckCircle2 className="w-10 h-10 text-[#232327] mx-auto" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-[#232327]">Tidak Ada Perbaikan Berkas</h2>
              <p className="text-sm text-[#5e5e66]">Seluruh usulan aktif berjalan tanpa catatan revisi BKN.</p>
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setActiveTab("wizard"))}
                className="px-5 py-2.5 rounded-full bg-[#232327] text-white text-sm font-bold"
              >
                Kembali ke Pengajuan
              </button>
            </div>
          ) : !btsDetailOpen ? (
            <div
              style={{ viewTransitionName: "kp-bts-panel" }}
              className="max-w-3xl mx-auto w-full bg-white rounded-[24px] p-6 sm:p-8 border border-[#c8503a] space-y-5 wide-pane-reveal"
            >
              <div className="rounded-2xl bg-[#fbdcd5] p-5 space-y-2.5 text-sm text-[#8a2413]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-base text-[#8a2413]">
                    Perlu Perbaikan BKN · Periode {myBtsProposal.periode_label}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white text-[#8a2413] text-xs font-extrabold">
                    Tenggat {myBtsProposal.bts_deadline_at}
                  </span>
                </div>
                <div className="text-xs font-semibold">
                  Pemeriksa BKPSDM: {myBtsProposal.assigned_bkpsdm_name}
                </div>
                <p className="pt-2 border-t border-[#c8503a] leading-relaxed text-sm font-medium">
                  {myBtsProposal.bts_note}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs sm:text-sm text-[#5e5e66]">
                  Klik tombol di kanan untuk mengunggah perbaikan dan mengirim ulang ke BKPSDM.
                </span>
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setBtsDetailOpen(true), btsDetailRef)}
                  className="px-6 py-3 rounded-full bg-[#8a2413] hover:bg-[#8a2413] text-white text-sm font-bold inline-flex items-center gap-2 transition"
                >
                  <span>Buka Form Perbaikan</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="split-master-detail gap-5 flex-1">
              <div
                style={{ viewTransitionName: "kp-bts-panel" }}
                className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#e0e0e5] space-y-4 h-fit"
              >
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setBtsDetailOpen(false))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tampilkan Ringkas</span>
                </button>

                <div className="rounded-2xl bg-[#fbdcd5] p-4 space-y-2 text-xs text-[#8a2413]">
                  <div className="font-extrabold text-sm text-[#8a2413]">
                    Revisi Periode {myBtsProposal.periode_label}
                  </div>
                  <div>
                    <strong>Tenggat:</strong> {myBtsProposal.bts_deadline_at}
                  </div>
                  <div>
                    <strong>Pemeriksa:</strong> {myBtsProposal.assigned_bkpsdm_name}
                  </div>
                  <p className="pt-2 border-t border-[#c8503a] leading-relaxed">
                    {myBtsProposal.bts_note}
                  </p>
                </div>
              </div>

              <section
                ref={btsDetailRef}
                tabIndex={-1}
                className="bg-white rounded-[24px] p-6 sm:p-8 border border-[#e0e0e5] space-y-5 h-fit detail-pane-reveal focus:outline-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-[#232327]">
                    Unggah Tangkapan Layar Profil MyASN Terbaru
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-[#fbdcd5] text-[#8a2413] text-xs font-bold">
                    Perlu Revisi
                  </span>
                </div>

                <label className="flex flex-col items-center justify-center p-7 rounded-2xl border-2 border-dashed border-[#a67680] bg-[#fcfbfc] hover:bg-[#f1f1f3] cursor-pointer text-center transition">
                  <UploadCloud className="w-8 h-8 text-[#232327] mb-2" aria-hidden="true" />
                  <span className="text-sm font-bold text-[#232327]">
                    {btsUploadedFile || "Klik untuk memilih berkas perbaikan (PDF / PNG / JPG)"}
                  </span>
                  <span className="text-xs text-[#5e5e66] mt-1">Maksimal 2 MB</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setBtsUploadedFile(`Siap kirim: ${f.name}`);
                        pushToast("Berkas dipilih", f.name);
                      }
                    }}
                  />
                </label>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#f3f3f6]">
                  <button
                    type="button"
                    onClick={() => runSmoothTransition(() => setBtsDetailOpen(false))}
                    className="px-4 py-2.5 rounded-full bg-[#f1f1f3] text-xs sm:text-sm font-bold text-[#232327]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitBtsFix}
                    className="px-5 py-2.5 rounded-full bg-[#8a2413] hover:bg-[#8a2413] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <span>Kirim Perbaikan ke BKPSDM</span>
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </section>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: DAFTAR USULAN — GRID LEBAR -> KLIK KARTU TAMPIL DETAIL DI SAMPING */}
      {activeTab === "daftar" && (
        <>
          {!selectedDaftarProp ? (
            <section className="bg-[#f1f1f3] fluid-pad flex-1 cq-panel">
              <div
                style={{ viewTransitionName: "kp-daftar-panel" }}
                className="wide-frame space-y-5 wide-pane-reveal"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#232327]">Daftar Usulan KP</h2>
                    <p className="text-xs sm:text-sm text-[#5e5e66] mt-0.5">
                      Klik salah satu usulan untuk melihat lampiran berkas dan menu tindak lanjut.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => runSmoothTransition(() => setActiveTab("wizard"))}
                    className="px-4 py-2 rounded-full bg-[#232327] text-white text-xs sm:text-sm font-bold"
                  >
                    + Buat Pengajuan Baru
                  </button>
                </div>

                <div className="auto-grid-cards">
                  {myProposals.map((prop) => (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() =>
                        runSmoothTransition(() => setSelectedDaftarId(prop.id), daftarDetailRef)
                      }
                      className="text-left bg-white rounded-[22px] p-5 border border-[#e0e0e5] hover:border-[#232327] hover:shadow-md flex flex-col justify-between gap-4 transition group"
                    >
                      <div className="space-y-3 w-full">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full bg-[#fff3b8] text-[#232327] text-xs font-bold">
                            {prop.jenis_kp} · {prop.golongan_asal} → {prop.golongan_tujuan}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              prop.status === "BTS_BKN"
                                ? "bg-[#fbdcd5] text-[#8a2413]"
                                : "bg-[#e6e6ea] text-[#232327]"
                            }`}
                          >
                            {formatProposalStatus(prop.status)}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-extrabold text-[#232327]">
                            Periode {prop.periode_label}
                          </h3>
                          <p className="text-xs text-[#5e5e66] mt-0.5">
                            {prop.nama_opd} · {prop.documents.length} lampiran berkas
                          </p>
                        </div>

                        {prop.bts_note && (
                          <div className="rounded-xl bg-[#fbdcd5] p-3 text-xs text-[#8a2413]">
                            <strong>Catatan:</strong> {prop.bts_note}
                          </div>
                        )}
                      </div>

                      <div className="w-full flex items-center justify-between text-xs font-extrabold text-[#232327] pt-3 border-t border-[#f3f3f6]">
                        <span>Lihat Detail &amp; Berkas</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <div className="split-master-detail flex-1">
              <section
                style={{ viewTransitionName: "kp-daftar-panel" }}
                className="bg-white p-5 sm:p-6 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] space-y-4"
              >
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setSelectedDaftarId(null))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lihat Semua Usulan ({myProposals.length})</span>
                </button>

                <div className="space-y-2.5">
                  {myProposals.map((prop) => {
                    const active = prop.id === selectedDaftarProp.id;
                    return (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() =>
                          runSmoothTransition(() => setSelectedDaftarId(prop.id), daftarDetailRef)
                        }
                        className={`w-full text-left rounded-2xl p-4 space-y-1.5 transition ${
                          active
                            ? "bg-white border-2 border-[#232327] shadow-sm"
                            : "bg-white border border-[#d6d6dc] hover:border-[#9e9ab0]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#232327]">
                            Periode {prop.periode_label}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              prop.status === "BTS_BKN"
                                ? "bg-[#fbdcd5] text-[#8a2413]"
                                : "bg-[#e6e6ea] text-[#232327]"
                            }`}
                          >
                            {formatProposalStatus(prop.status)}
                          </span>
                        </div>
                        <div className="text-xs text-[#5e5e66]">
                          {prop.jenis_kp} · {prop.golongan_asal} → {prop.golongan_tujuan} ·{" "}
                          {prop.documents.length} lampiran
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section
                ref={daftarDetailRef}
                tabIndex={-1}
                className="bg-[#f1f1f3] fluid-pad space-y-5 detail-pane-reveal focus:outline-none cq-panel"
              >
                <div className="bg-white rounded-[24px] p-6 border border-[#e0e0e5] space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="px-3 py-1 rounded-full bg-[#fff3b8] text-[#232327] text-xs font-extrabold">
                        {selectedDaftarProp.jenis_kp} · {selectedDaftarProp.golongan_asal} →{" "}
                        {selectedDaftarProp.golongan_tujuan}
                      </span>
                      <h2 className="text-lg font-extrabold text-[#232327] mt-2">
                        Usulan KP Periode {selectedDaftarProp.periode_label}
                      </h2>
                      <p className="text-xs text-[#5e5e66] mt-0.5">
                        {selectedDaftarProp.nama_opd} · TMT {selectedDaftarProp.tmt_pangkat.slice(0, 10)}
                      </p>
                    </div>
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold ${
                        selectedDaftarProp.status === "BTS_BKN"
                          ? "bg-[#fbdcd5] text-[#8a2413]"
                          : "bg-[#e6e6ea] text-[#232327]"
                      }`}
                    >
                      {formatProposalStatus(selectedDaftarProp.status)}
                    </span>
                  </div>

                  {selectedDaftarProp.bts_note && (
                    <div className="rounded-2xl bg-[#fbdcd5] p-4 text-xs sm:text-sm text-[#8a2413]">
                      <strong>Catatan Revisi:</strong> {selectedDaftarProp.bts_note}
                    </div>
                  )}

                  <div className="space-y-2.5 pt-2 border-t border-[#f3f3f6]">
                    <h3 className="text-sm font-extrabold text-[#232327]">
                      Lampiran Berkas ({selectedDaftarProp.documents.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedDaftarProp.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="rounded-2xl bg-[#f1f1f3] p-3.5 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-[#232327] shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#232327] truncate">{doc.label}</div>
                              <div className="text-[11px] text-[#5e5e66] truncate">{doc.filename}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewDocTitle(doc.label);
                              setPreviewDocFile(doc.filename);
                              previewDialogRef.current?.showModal();
                            }}
                            className="px-3 py-1.5 rounded-full bg-white hover:bg-[#232327] hover:text-white text-xs font-bold text-[#232327] shrink-0 transition"
                          >
                            Pratinjau
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-3 border-t border-[#f3f3f6]">
                    {selectedDaftarProp.status === "BTS_BKN" && (
                      <button
                        type="button"
                        onClick={() =>
                          runSmoothTransition(() => {
                            setActiveTab("bts");
                            setBtsDetailOpen(true);
                          }, btsDetailRef)
                        }
                        className="px-5 py-2.5 rounded-full bg-[#8a2413] text-white text-xs sm:text-sm font-bold"
                      >
                        Buka Perbaikan BTS
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActionTargetId(selectedDaftarProp.id);
                        rolloverDialogRef.current?.showModal();
                      }}
                      className="px-5 py-2.5 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-[#232327] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                    >
                      <CalendarClock className="w-4 h-4" aria-hidden="true" />
                      <span>Pindah Periode</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActionTargetId(selectedDaftarProp.id);
                        withdrawDialogRef.current?.showModal();
                      }}
                      className="px-5 py-2.5 rounded-full bg-[#fbdcd5] text-[#8a2413] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Batalkan Usulan</span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}
        </>
      )}

      {/* Preview Auto-Attach Dialog */}
      <dialog
        ref={previewDialogRef}
        aria-labelledby="dlg-kp-preview-title"
        className="m-auto rounded-[24px] p-0 w-[min(94dvw,680px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-4 sm:p-5 border-b border-[#e0e0e5] flex items-center justify-between">
          <h2 id="dlg-kp-preview-title" className="text-sm font-extrabold text-[#232327]">
            {previewDocTitle}
          </h2>
          <form method="dialog">
            <button type="submit" className="px-3.5 py-1.5 rounded-full bg-[#232327] text-white text-xs font-bold">
              Tutup
            </button>
          </form>
        </div>
        <div className="p-4">
          <PdfPreviewMock
            filename={previewDocFile}
            docTitle={previewDocTitle}
            subjectName={user.nama_lengkap}
            subjectNip={user.nip}
            rankLabel={currentRankKode}
            opdLabel={user.nama_opd}
          />
        </div>
      </dialog>

      {/* Rollover Confirmation Dialog */}
      <dialog
        ref={rolloverDialogRef}
        aria-labelledby="dlg-rollover-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,420px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-rollover-title" className="text-base font-extrabold text-[#232327]">
            Pindahkan Usulan ke Mei 2027?
          </h2>
          <p className="text-xs text-[#5e5e66]">
            Dokumen dari Brankas tetap terpasang tanpa perlu unggah ulang.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <form method="dialog">
              <button type="submit" className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold text-[#232327]">
                Batal
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                if (actionTargetId) {
                  updateProposalStatus(actionTargetId, "DRAFT", {
                    periode_id: "2027-05",
                    periode_label: "1 Mei 2027",
                  });
                }
                rolloverDialogRef.current?.close();
                pushToast("Periode dipindahkan", "Usulan dialihkan ke 1 Mei 2027.");
              }}
              className="px-4 py-2 rounded-full bg-[#232327] text-white text-xs font-bold"
            >
              Pindahkan
            </button>
          </div>
        </div>
      </dialog>

      {/* Withdraw Confirmation Dialog */}
      <dialog
        ref={withdrawDialogRef}
        aria-labelledby="dlg-withdraw-title"
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,400px)] bg-white shadow-2xl border border-[#e0e0e5] backdrop:bg-[#232327]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-withdraw-title" className="text-base font-extrabold text-[#8a2413]">
            Batalkan Usulan Kenaikan Pangkat?
          </h2>
          <p className="text-xs text-[#5e5e66]">Usulan dikembalikan ke draf sebelum masuk pemeriksaan BKN.</p>
          <div className="flex justify-end gap-2 pt-2">
            <form method="dialog">
              <button type="submit" autoFocus className="px-4 py-2 rounded-full bg-[#f1f1f3] text-xs font-bold text-[#232327]">
                Batal
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                if (actionTargetId) {
                  updateProposalStatus(actionTargetId, "DRAFT");
                }
                withdrawDialogRef.current?.close();
                pushToast("Usulan dibatalkan", "Dikembalikan ke draf.", "warning");
              }}
              className="px-4 py-2 rounded-full bg-[#8a2413] text-white text-xs font-bold"
            >
              Batalkan Usulan
            </button>
          </div>
        </div>
      </dialog>
    </AppShell>
  );
}
