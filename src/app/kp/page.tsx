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
  disabled?: boolean;
  disabledBadge?: string;
}[] = [
  {
    id: "REGULER",
    label: "Reguler",
    icon: <Briefcase className="w-5 h-5" />,
    shortDesc: "Pelaksana",
    wideDesc: "Untuk jabatan pelaksana/staf. Cukup SK Pangkat Terakhir & SKP 2 tahun.",
    pastelBg: "bg-[#d7eff5]/55",
  },
  {
    id: "STRUKTURAL",
    label: "Struktural",
    icon: <TrendingUp className="w-5 h-5" />,
    shortDesc: "Eselon",
    wideDesc: "Untuk pejabat struktural eselon dengan Diklatpim/PKA atau Ijazah S-2.",
    pastelBg: "bg-[#fdebd2]/65",
  },
  {
    id: "FUNGSIONAL",
    label: "Fungsional",
    icon: <Award className="w-5 h-5" />,
    shortDesc: "Wajib PAK",
    wideDesc: "Untuk jabatan fungsional tertentu berbasis angka kredit (PAK) & uji kompetensi.",
    pastelBg: "bg-[#ebe1fc]/65",
  },
  {
    id: "PI",
    label: "Penyesuaian Ijazah",
    icon: <GraduationCap className="w-5 h-5" />,
    shortDesc: "Ujian PI",
    wideDesc: "Bagi PNS yang telah lulus pendidikan lebih tinggi & sertifikat ujian PI.",
    pastelBg: "bg-[#ffd4db]/45",
    disabled: true,
    disabledBadge: "Versi Penuh",
  },
  {
    id: "TUBEL",
    label: "Tugas Belajar",
    icon: <BookOpen className="w-5 h-5" />,
    shortDesc: "SK Tubel",
    wideDesc: "Bagi PNS yang sedang atau telah selesai menjalankan tugas belajar.",
    pastelBg: "bg-[#eaf6f8]",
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
      `${selectedPeriod.label} · ${selectedJalur} (${currentRankKode} → ${nextRank.kode_golongan})`,
    );
    if (isSubmit) {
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

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title="Usul Kenaikan Pangkat"
        titleBadge={
          <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-xs font-extrabold">
            Gol. {currentRankKode}
          </span>
        }
        subtitle="Pilih menu di kanan, lalu klik salah satu pilihan untuk membuka detail di samping."
        tabListLabel="Navigasi Pengajuan Kenaikan Pangkat"
        activeTab={activeTab}
        onTabChange={(nextId) => {
          runSmoothTransition(() => {
            setActiveTab(nextId as KpWorkspaceTab);
          });
        }}
        tabs={[
          { id: "wizard", label: "Pengajuan Baru" },
          {
            id: "bts",
            label: "Perbaikan",
            badge: myBtsProposal ? 1 : 0,
            tone: myBtsProposal ? "alert" : "default",
          },
          { id: "daftar", label: "Daftar Usulan", badge: myProposals.length },
        ]}
      />

      {/* TAB 1: PENGAJUAN BARU — LEBAR DULU -> KLIK JALUR -> DETAIL MUNCUL LEMBUT DI SAMPING */}
      {activeTab === "wizard" && (
        <>
          {!selectedJalur || !jalurSpec ? (
            <section className="bg-[#f6f6f9] fluid-pad flex-1 cq-panel">
              <div
                style={{ viewTransitionName: "kp-master-panel" }}
                className="wide-frame space-y-5 wide-pane-reveal"
              >
                <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#ecebf2] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-base font-extrabold text-[#1e1b29]">
                      1. Pilih Periode Kenaikan Pangkat
                    </h2>
                    <p className="text-xs sm:text-sm text-[#575468] mt-0.5">
                      Golongan saat ini <strong>{currentRankKode}</strong> · Target{" "}
                      <strong>{nextRank.kode_golongan}</strong>
                    </p>
                  </div>
                  <div className="relative w-full sm:w-80 shrink-0">
                    <label htmlFor="kp-period-wide" className="sr-only">
                      Periode Kenaikan Pangkat
                    </label>
                    <select
                      id="kp-period-wide"
                      name="kp_period"
                      value={selectedPeriodId}
                      onChange={(e) => setSelectedPeriodId(e.target.value)}
                      className="w-full appearance-none rounded-2xl border border-[#dfdde8] bg-[#f6f6f9] pl-4 pr-10 py-3 text-sm font-bold text-[#1e1b29]"
                    >
                      {KP_PERIODS_2027.map((per) => (
                        <option key={per.id} value={per.id}>
                          {per.label} (Batas {per.cutoffOpd})
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#4b4858] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="bg-white rounded-[24px] p-5 sm:p-7 border border-[#ecebf2] space-y-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#1e1b29]">
                      2. Klik Salah Satu Jalur Kenaikan Pangkat
                    </h2>
                    <p className="text-xs sm:text-sm text-[#575468] mt-0.5">
                      Setelah diklik, formulir kelengkapan berkas akan muncul lembut di sebelah kanan.
                    </p>
                  </div>

                  <div className="auto-grid-cards">
                    {JALUR_TILES.map((jalur) => {
                      const isLocked = Boolean(jalur.disabled);
                      return (
                        <button
                          key={jalur.id}
                          type="button"
                          disabled={isLocked}
                          aria-disabled={isLocked}
                          onClick={() => handleSelectJalur(jalur.id)}
                          className={`group text-left rounded-[22px] p-5 flex flex-col justify-between gap-4 transition ${jalur.pastelBg} ${
                            isLocked
                              ? "border border-dashed border-[#cfcedb] opacity-75 cursor-not-allowed"
                              : "border border-[#e3e2eb] hover:border-[#1e1b29] hover:shadow-md"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div
                              className={`w-11 h-11 rounded-2xl bg-white text-[#1e1b29] flex items-center justify-center shadow-2xs transition shrink-0 ${
                                isLocked ? "opacity-80" : "group-hover:bg-[#1e1b29] group-hover:text-white"
                              }`}
                            >
                              {jalur.icon}
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#1e1b29] text-xs font-bold inline-flex items-center gap-1">
                              {isLocked && <Lock className="w-3 h-3 text-[#575468]" aria-hidden="true" />}
                              <span>{isLocked ? (jalur.disabledBadge ?? jalur.shortDesc) : jalur.shortDesc}</span>
                            </span>
                          </div>

                          <div>
                            <h3 className="text-base font-extrabold text-[#1e1b29] leading-snug">
                              {jalur.label}
                            </h3>
                            <p className="text-xs text-[#4b4858] mt-1 leading-relaxed">{jalur.wideDesc}</p>
                          </div>

                          <div
                            className={`flex items-center justify-between text-xs font-extrabold pt-2 border-t border-black/10 ${
                              isLocked ? "text-[#575468]" : "text-[#1e1b29]"
                            }`}
                          >
                            <span>{isLocked ? "Tersedia di Versi Penuh" : "Pilih Jalur Ini"}</span>
                            {isLocked ? (
                              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowRight
                                className="w-4 h-4 transition-transform group-hover:translate-x-1"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <div className="split-master-detail flex-1">
              {/* Kolom Kiri (Ringkas setelah memilih jalur) */}
              <section
                style={{ viewTransitionName: "kp-master-panel" }}
                className="bg-white p-5 sm:p-6 border-b xl:border-b-0 xl:border-r border-[#ecebf2] space-y-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleClearJalur}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29] transition"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Lihat Semua Jalur</span>
                  </button>
                  <span className="text-xs font-bold text-[#575468]">Langkah 1–2</span>
                </div>

                <div>
                  <label htmlFor="kp-period" className="block text-xs font-bold text-[#1e1b29] mb-1.5">
                    1. Periode KP
                  </label>
                  <div className="relative">
                    <select
                      id="kp-period"
                      name="kp_period"
                      value={selectedPeriodId}
                      onChange={(e) => setSelectedPeriodId(e.target.value)}
                      className="w-full appearance-none rounded-2xl border border-[#dfdde8] bg-[#f6f6f9] pl-4 pr-10 py-2.5 text-xs font-bold text-[#1e1b29]"
                    >
                      {KP_PERIODS_2027.map((per) => (
                        <option key={per.id} value={per.id}>
                          {per.label} (Batas {per.cutoffOpd})
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#7b7889] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#1e1b29] mb-2">2. Jalur KP Dipilih</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {JALUR_TILES.map((jalur) => {
                      const active = selectedJalur === jalur.id;
                      const isLocked = Boolean(jalur.disabled);
                      return (
                        <button
                          key={jalur.id}
                          type="button"
                          disabled={isLocked}
                          aria-disabled={isLocked}
                          onClick={() => handleSelectJalur(jalur.id)}
                          className={`p-3 rounded-2xl flex items-center gap-2.5 text-left transition ${
                            isLocked
                              ? "border border-dashed border-[#dfdde8] bg-[#f6f6f9] opacity-65 cursor-not-allowed"
                              : active
                                ? "border-2 border-[#1e1b29] bg-white shadow-sm"
                                : "border border-[#dfdde8] bg-white hover:border-[#9e9ab0]"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              active ? "bg-[#1e1b29] text-white" : "bg-[#f6f6f9] text-[#1e1b29]"
                            }`}
                          >
                            {jalur.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-extrabold text-[#1e1b29] leading-tight">
                              {jalur.label}
                            </div>
                            <div className="text-[11px] font-medium text-[#575468] inline-flex items-center gap-1">
                              {isLocked && <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />}
                              <span>{isLocked ? (jalur.disabledBadge ?? jalur.shortDesc) : jalur.shortDesc}</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedJalur === "FUNGSIONAL" && (
                  <label className="p-3.5 rounded-2xl bg-[#f6f6f9] flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <span className="text-xs font-bold text-[#1e1b29] block">Naik Jenjang Jabatan</span>
                      <span className="text-[11px] font-semibold text-[#575468]">
                        Target: {currentRankKode} → {nextRank.kode_golongan}
                      </span>
                    </div>
                    <input
                      id="toggle-naik-jenjang"
                      type="checkbox"
                      checked={isNaikJenjang}
                      onChange={(e) => setIsNaikJenjang(e.target.checked)}
                      className="w-5 h-5 rounded accent-[#1e1b29]"
                    />
                  </label>
                )}

                {eligibility && (
                  <div
                    className={`p-4 rounded-2xl border space-y-2.5 ${
                      eligibility.blockers.length > 0
                        ? "bg-[#ffe6eb] border-[#f5b4c1]"
                        : eligibility.warnings.length > 0 || missingMandatorySlots.length > 0
                          ? "bg-[#fdebd2] border-[#e7c494]"
                          : "bg-[#ebe1fc]/70 border-[#d6c5f5]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold ${
                          eligibility.blockers.length > 0 ? "text-[#6b1027]" : "text-[#1e1b29]"
                        }`}
                      >
                        {eligibility.blockers.length > 0
                          ? "Cek Syarat: Belum Memenuhi"
                          : eligibility.warnings.length > 0 || missingMandatorySlots.length > 0
                            ? "Cek Syarat: Perlu Perhatian"
                            : "Cek Syarat: Memenuhi"}
                      </span>
                      {eligibility.blockers.length > 0 ||
                      eligibility.warnings.length > 0 ||
                      missingMandatorySlots.length > 0 ? (
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 ${
                            eligibility.blockers.length > 0 ? "text-[#6b1027]" : "text-[#5d4b32]"
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <BadgeCheck className="w-4 h-4 text-[#1e1b29] shrink-0" aria-hidden="true" />
                      )}
                    </div>

                    <ul className="space-y-1.5 text-xs text-[#2b2638]">
                      {eligibility.checks.map((chk) => (
                        <li key={chk.id} className="leading-relaxed">
                          <span
                            className={`font-bold ${
                              chk.status === "BLOCK"
                                ? "text-[#6b1027]"
                                : chk.status === "WARNING"
                                  ? "text-[#5d4b32]"
                                  : "text-[#1e1b29]"
                            }`}
                          >
                            {chk.label}:
                          </span>{" "}
                          {chk.detail}
                        </li>
                      ))}
                      <li className="leading-relaxed">
                        <span className="font-bold text-[#1e1b29]">Berkas Brankas:</span>{" "}
                        {missingMandatorySlots.length === 0
                          ? `Semua berkas wajib ${currentRankKode} → ${nextRank.kode_golongan} siap diserahkan.`
                          : `${missingMandatorySlots.length} berkas wajib belum siap/masih perlu revisi.`}
                      </li>
                    </ul>
                  </div>
                )}
              </section>

              {/* Panel Kanan Detail Kelengkapan Berkas Terstandar dari Brankas */}
              <section
                ref={wizardDetailRef}
                tabIndex={-1}
                className="bg-[#f6f6f9] fluid-pad flex flex-col justify-between gap-5 detail-pane-reveal focus:outline-none cq-panel"
              >
                {(() => {
                  const standardSlots = jalurSpec.slots.filter((s) => !s.orGroup);
                  const orSlotA = jalurSpec.slots.find((s) => s.orGroup === "A");
                  const orSlotB = jalurSpec.slots.find((s) => s.orGroup === "B");
                  const activeOrSlot = orChoice === "A" ? orSlotA : orSlotB;

                  const renderSlotPickerCard = (slot: KpRequirementSlot, compact = false) => {
                    const excludeId =
                      slot.slotKey === "skp_2" ? resolvedSlotDocs["skp_1"]?.id : undefined;
                    const { usable, rejected } = getCompliantDocsForSlot(slot, excludeId);
                    const chosenDoc = resolvedSlotDocs[slot.slotKey];

                    return (
                      <div
                        key={slot.slotKey}
                        className={
                          compact
                            ? "rounded-2xl bg-[#f9f9fc] border border-[#e3e1ee] p-3.5 space-y-2.5"
                            : "p-4 rounded-2xl bg-white border border-[#ecebf2] space-y-2.5"
                        }
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xs sm:text-sm font-extrabold text-[#1e1b29]">
                                {slot.label}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  slot.required
                                    ? "bg-[#ebe1fc] text-[#1e192c]"
                                    : "bg-[#f6f6f9] text-[#575468]"
                                }`}
                              >
                                {slot.required ? "Wajib" : "Opsional"}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#575468] mt-0.5">{slot.standardRule}</p>
                          </div>

                          {chosenDoc && (
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                                chosenDoc.status_verifikasi === "VERIFIED_OFFICIAL" ||
                                chosenDoc.status_verifikasi === "VERIFIED_UMPEG"
                                  ? "bg-[#d7eff5] text-[#1e1b29]"
                                  : "bg-[#fdebd2] text-[#5d4b32]"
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
                                className="w-full appearance-none rounded-xl border border-[#dfdde8] bg-[#f6f6f9] pl-3.5 pr-9 py-2.5 text-xs font-bold text-[#1e1b29]"
                              >
                                {usable.map((doc) => (
                                  <option key={doc.id} value={doc.id}>
                                    {doc.nama_doc} · {doc.tmt_or_year} ({formatVaultStatus(doc.status_verifikasi)})
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                className="w-4 h-4 text-[#575468] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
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
                              className="px-4 py-2.5 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29] inline-flex items-center justify-center gap-1.5 shrink-0"
                            >
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Pratinjau</span>
                            </button>
                          </div>
                        ) : (
                          <div
                            className={`rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              rejected.length > 0
                                ? "bg-[#ffe6eb] border border-[#f5b4c1] text-[#6b1027]"
                                : "bg-[#fdebd2]/65 border border-[#e7c494] text-[#5d4b32]"
                            }`}
                          >
                            <div className="text-xs leading-relaxed">
                              {rejected.length > 0 ? (
                                <>
                                  <strong>Berkas Ditolak Pemeriksa:</strong> {rejected[0].nama_doc} berstatus{" "}
                                  <em>Perlu Revisi</em> sehingga tidak dapat diserahkan sebelum diperbaiki di Brankas.
                                </>
                              ) : slot.slotKey === "skp_2" ? (
                                <>
                                  <strong>SKP Tahun ke-2 Belum Tersedia:</strong> Standar mewajibkan 2 dokumen SKP dari tahun yang berbeda di Brankas.
                                </>
                              ) : (
                                <>
                                  <strong>Belum Tersedia di Brankas:</strong> Unggah berkas sesuai standar melalui menu Brankas terlebih dahulu.
                                </>
                              )}
                            </div>

                            <Link
                              href="/vault"
                              className="px-3.5 py-2 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
                            >
                              <span>{rejected.length > 0 ? "Perbaiki di Brankas" : "Lengkapi di Brankas"}</span>
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        )}

                        {chosenDoc && (
                          <div className="text-[11px] font-mono text-[#575468] truncate">
                            File terpilih: {chosenDoc.standardized_filename} · No. {chosenDoc.nomor_dokumen} ({chosenDoc.size_label})
                          </div>
                        )}

                        {usable.length > 0 && rejected.length > 0 && (
                          <p className="text-[11px] font-semibold text-[#6b1027]">
                            Catatan standar: {rejected.length} berkas sejenis berstatus Perlu Revisi otomatis disaring agar tidak ikut terkirim.
                          </p>
                        )}
                      </div>
                    );
                  };

                  return (
                    <>
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-lg font-extrabold text-[#1e1b29]">
                            3. Kelengkapan Berkas Terstandar ({selectedJalur})
                          </h2>
                          <span className="px-3.5 py-1 rounded-full bg-white text-xs font-extrabold text-[#1e1b29] border border-[#ecebf2]">
                            {currentRankKode} → {nextRank.kode_golongan}
                          </span>
                        </div>

                        <div className="rounded-2xl bg-[#d7eff5]/65 border border-[#b4dfe9] px-4 py-3 flex items-start gap-2.5 text-xs text-[#1e1b29]">
                          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#194a54]" aria-hidden="true" />
                          <div>
                            <strong>Standar Penyerahan Berkas Aktif:</strong> Pilih dokumen langsung dari{" "}
                            <strong>Brankas Dokumen</strong>. Setiap kotak hanya menampilkan jenis berkas yang sesuai syarat resmi jalur{" "}
                            <strong>{selectedJalur}</strong> dan otomatis menolak berkas berstatus <em>Perlu Revisi</em>.
                          </div>
                        </div>

                        {standardSlots.map((slot) => renderSlotPickerCard(slot))}

                        {orSlotA && orSlotB && jalurSpec.orGroupTitle ? (
                          <div className="p-4 rounded-2xl bg-white border-2 border-[#ebe1fc] space-y-3">
                            <div className="text-xs sm:text-sm font-bold text-[#1e1b29]">
                              {jalurSpec.orGroupTitle}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label
                                className={`cursor-pointer p-3.5 rounded-2xl flex items-start gap-2.5 transition ${
                                  orChoice === "A"
                                    ? "border-2 border-[#1e1b29] bg-white"
                                    : "border border-[#dfdde8] bg-[#f9f9fc]"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="syarat_or_group"
                                  checked={orChoice === "A"}
                                  onChange={() => setOrChoice("A")}
                                  className="mt-0.5 accent-[#1e1b29]"
                                />
                                <div>
                                  <div className="text-xs font-bold text-[#1e1b29]">
                                    {orSlotA.orOptionTitle ?? orSlotA.label}
                                  </div>
                                  <div className="text-[11px] text-[#575468] mt-0.5">
                                    {orSlotA.orOptionSub ?? orSlotA.standardRule}
                                  </div>
                                </div>
                              </label>
                              <label
                                className={`cursor-pointer p-3.5 rounded-2xl flex items-start gap-2.5 transition ${
                                  orChoice === "B"
                                    ? "border-2 border-[#1e1b29] bg-white"
                                    : "border border-[#dfdde8] bg-[#f9f9fc]"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="syarat_or_group"
                                  checked={orChoice === "B"}
                                  onChange={() => setOrChoice("B")}
                                  className="mt-0.5 accent-[#1e1b29]"
                                />
                                <div>
                                  <div className="text-xs font-bold text-[#1e1b29]">
                                    {orSlotB.orOptionTitle ?? orSlotB.label}
                                  </div>
                                  <div className="text-[11px] text-[#575468] mt-0.5">
                                    {orSlotB.orOptionSub ?? orSlotB.standardRule}
                                  </div>
                                </div>
                              </label>
                            </div>

                            {activeOrSlot && renderSlotPickerCard(activeOrSlot, true)}
                          </div>
                        ) : (
                          jalurSpec.singleNote && (
                            <div className="p-4 rounded-2xl bg-white border border-[#ebe1fc] text-xs sm:text-sm text-[#4b4858] leading-relaxed">
                              {jalurSpec.singleNote}
                            </div>
                          )
                        )}

                        <div className="p-4 rounded-2xl bg-white border border-[#ecebf2] space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-extrabold text-[#1e1b29]">
                              Tangkapan Layar Profil MyASN
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#ebe1fc] text-[#1e192c] text-[11px] font-bold">
                              Wajib Periode Ini
                            </span>
                          </div>
                          <p className="text-[11px] text-[#575468]">
                            Standar format: hanya menerima PNG, JPG, atau PDF maksimal 2 MB.
                          </p>
                          <label className="flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-[#cfcdd9] bg-[#f6f6f9] hover:bg-[#efeff4] cursor-pointer text-center transition">
                            <UploadCloud className="w-6 h-6 text-[#1e1b29] mb-1" aria-hidden="true" />
                            <span className="text-xs sm:text-sm font-bold text-[#1e1b29]">
                              {ssMyAsnFilename
                                ? `${ssMyAsnFilename} (klik untuk ganti)`
                                : "Klik untuk memilih berkas tangkapan layar MyASN"}
                            </span>
                            <span className="text-xs text-[#575468] mt-0.5">PNG / JPG / PDF maksimal 2 MB</span>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const extOk = /\.(pdf|jpe?g|png)$/i.test(f.name);
                                if (!extOk) {
                                  pushToast(
                                    "Format berkas ditolak",
                                    "Lampiran MyASN wajib berformat PNG, JPG, atau PDF.",
                                    "warning",
                                  );
                                  e.target.value = "";
                                  return;
                                }
                                if (f.size > 2 * 1024 * 1024) {
                                  pushToast(
                                    "Ukuran berkas melebihi standar",
                                    "Ukuran maksimal lampiran MyASN adalah 2 MB.",
                                    "warning",
                                  );
                                  e.target.value = "";
                                  return;
                                }
                                setSsMyAsnFilename(f.name);
                                pushToast("Lampiran MyASN dipilih", f.name);
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="p-5 rounded-[22px] bg-white border border-[#ecebf2] space-y-4">
                        <div className="space-y-2.5">
                          <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={declaredMyAsn}
                              onChange={(e) => setDeclaredMyAsn(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded accent-[#1e1b29]"
                            />
                            <span className="text-xs sm:text-sm font-medium text-[#1e1b29]">
                              Data profil saya di MyASN BKN sudah sesuai dan diperbarui.
                            </span>
                          </label>
                          <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={declaredHukdis}
                              onChange={(e) => setDeclaredHukdis(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded accent-[#1e1b29]"
                            />
                            <span className="text-xs sm:text-sm font-medium text-[#1e1b29]">
                              Tidak sedang menjalani hukuman disiplin sedang/berat atau cuti di luar tanggungan negara.
                            </span>
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#f3f3f6]">
                          <button
                            type="button"
                            onClick={() => handleSaveOrSubmit(false)}
                            className="px-5 py-2.5 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs sm:text-sm font-bold text-[#1e1b29] transition"
                          >
                            Simpan Draf
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveOrSubmit(true)}
                            className="px-5 py-2.5 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 transition"
                          >
                            <span>Kirim ke Umpeg OPD</span>
                            <Send className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </section>
            </div>
          )}
        </>
      )}

      {/* TAB 2: PERBAIKAN BKN (BTS) — RINGKAS LEBAR -> KLIK BUKA FORM DI SAMPING */}
      {activeTab === "bts" && (
        <section className="bg-[#f6f6f9] fluid-pad flex-1 flex flex-col cq-panel">
          {!myBtsProposal ? (
            <div className="max-w-xl mx-auto my-auto bg-white rounded-[24px] p-8 text-center space-y-3 border border-[#ecebf2] wide-pane-reveal">
              <CheckCircle2 className="w-10 h-10 text-[#1e1b29] mx-auto" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-[#1e1b29]">Tidak Ada Perbaikan Berkas</h2>
              <p className="text-sm text-[#575468]">Seluruh usulan aktif berjalan tanpa catatan revisi BKN.</p>
              <button
                type="button"
                onClick={() => runSmoothTransition(() => setActiveTab("wizard"))}
                className="px-5 py-2.5 rounded-full bg-[#1e1b29] text-white text-sm font-bold"
              >
                Kembali ke Pengajuan
              </button>
            </div>
          ) : !btsDetailOpen ? (
            <div
              style={{ viewTransitionName: "kp-bts-panel" }}
              className="max-w-3xl mx-auto w-full bg-white rounded-[24px] p-6 sm:p-8 border border-[#f5b4c1] space-y-5 wide-pane-reveal"
            >
              <div className="rounded-2xl bg-[#ffe6eb] p-5 space-y-2.5 text-sm text-[#6b1027]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-base text-[#6b1027]">
                    Perlu Perbaikan BKN · Periode {myBtsProposal.periode_label}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white text-[#93000a] text-xs font-extrabold">
                    Tenggat {myBtsProposal.bts_deadline_at}
                  </span>
                </div>
                <div className="text-xs font-semibold">
                  Pemeriksa BKPSDM: {myBtsProposal.assigned_bkpsdm_name}
                </div>
                <p className="pt-2 border-t border-[#f5b4c1] leading-relaxed text-sm font-medium">
                  {myBtsProposal.bts_note}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs sm:text-sm text-[#575468]">
                  Klik tombol di kanan untuk mengunggah perbaikan dan mengirim ulang ke BKPSDM.
                </span>
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setBtsDetailOpen(true), btsDetailRef)}
                  className="px-6 py-3 rounded-full bg-[#93000a] hover:bg-[#720007] text-white text-sm font-bold inline-flex items-center gap-2 transition"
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
                className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#ecebf2] space-y-4 h-fit"
              >
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setBtsDetailOpen(false))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tampilkan Ringkas</span>
                </button>

                <div className="rounded-2xl bg-[#ffe6eb] p-4 space-y-2 text-xs text-[#6b1027]">
                  <div className="font-extrabold text-sm text-[#6b1027]">
                    Revisi Periode {myBtsProposal.periode_label}
                  </div>
                  <div>
                    <strong>Tenggat:</strong> {myBtsProposal.bts_deadline_at}
                  </div>
                  <div>
                    <strong>Pemeriksa:</strong> {myBtsProposal.assigned_bkpsdm_name}
                  </div>
                  <p className="pt-2 border-t border-[#f5b4c1] leading-relaxed">
                    {myBtsProposal.bts_note}
                  </p>
                </div>
              </div>

              <section
                ref={btsDetailRef}
                tabIndex={-1}
                className="bg-white rounded-[24px] p-6 sm:p-8 border border-[#ecebf2] space-y-5 h-fit detail-pane-reveal focus:outline-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-[#1e1b29]">
                    Unggah Tangkapan Layar Profil MyASN Terbaru
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-[#ffe6eb] text-[#6b1027] text-xs font-bold">
                    Perlu Revisi
                  </span>
                </div>

                <label className="flex flex-col items-center justify-center p-7 rounded-2xl border-2 border-dashed border-[#a67680] bg-[#fcfbfc] hover:bg-[#f6f6f9] cursor-pointer text-center transition">
                  <UploadCloud className="w-8 h-8 text-[#1e1b29] mb-2" aria-hidden="true" />
                  <span className="text-sm font-bold text-[#1e1b29]">
                    {btsUploadedFile || "Klik untuk memilih berkas perbaikan (PDF / PNG / JPG)"}
                  </span>
                  <span className="text-xs text-[#575468] mt-1">Maksimal 2 MB</span>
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
                    className="px-4 py-2.5 rounded-full bg-[#f6f6f9] text-xs sm:text-sm font-bold text-[#1e1b29]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitBtsFix}
                    className="px-5 py-2.5 rounded-full bg-[#93000a] hover:bg-[#720007] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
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
            <section className="bg-[#f6f6f9] fluid-pad flex-1 cq-panel">
              <div
                style={{ viewTransitionName: "kp-daftar-panel" }}
                className="wide-frame space-y-5 wide-pane-reveal"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#1e1b29]">Daftar Usulan KP</h2>
                    <p className="text-xs sm:text-sm text-[#575468] mt-0.5">
                      Klik salah satu usulan untuk melihat lampiran berkas dan menu tindak lanjut.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => runSmoothTransition(() => setActiveTab("wizard"))}
                    className="px-4 py-2 rounded-full bg-[#1e1b29] text-white text-xs sm:text-sm font-bold"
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
                      className="text-left bg-white rounded-[22px] p-5 border border-[#ecebf2] hover:border-[#1e1b29] hover:shadow-md flex flex-col justify-between gap-4 transition group"
                    >
                      <div className="space-y-3 w-full">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e1b29] text-xs font-bold">
                            {prop.jenis_kp} · {prop.golongan_asal} → {prop.golongan_tujuan}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              prop.status === "BTS_BKN"
                                ? "bg-[#ffe6eb] text-[#6b1027]"
                                : "bg-[#d7eff5] text-[#1e1b29]"
                            }`}
                          >
                            {formatProposalStatus(prop.status)}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-extrabold text-[#1e1b29]">
                            Periode {prop.periode_label}
                          </h3>
                          <p className="text-xs text-[#575468] mt-0.5">
                            {prop.nama_opd} · {prop.documents.length} lampiran berkas
                          </p>
                        </div>

                        {prop.bts_note && (
                          <div className="rounded-xl bg-[#ffe6eb] p-3 text-xs text-[#6b1027]">
                            <strong>Catatan:</strong> {prop.bts_note}
                          </div>
                        )}
                      </div>

                      <div className="w-full flex items-center justify-between text-xs font-extrabold text-[#1e1b29] pt-3 border-t border-[#f3f3f6]">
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
                className="bg-white p-5 sm:p-6 border-b xl:border-b-0 xl:border-r border-[#ecebf2] space-y-4"
              >
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setSelectedDaftarId(null))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29]"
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
                            ? "bg-white border-2 border-[#1e1b29] shadow-sm"
                            : "bg-white border border-[#dfdde8] hover:border-[#9e9ab0]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#1e1b29]">
                            Periode {prop.periode_label}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              prop.status === "BTS_BKN"
                                ? "bg-[#ffe6eb] text-[#6b1027]"
                                : "bg-[#d7eff5] text-[#1e1b29]"
                            }`}
                          >
                            {formatProposalStatus(prop.status)}
                          </span>
                        </div>
                        <div className="text-xs text-[#4b4858]">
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
                className="bg-[#f6f6f9] fluid-pad space-y-5 detail-pane-reveal focus:outline-none cq-panel"
              >
                <div className="bg-white rounded-[24px] p-6 border border-[#ecebf2] space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-xs font-extrabold">
                        {selectedDaftarProp.jenis_kp} · {selectedDaftarProp.golongan_asal} →{" "}
                        {selectedDaftarProp.golongan_tujuan}
                      </span>
                      <h2 className="text-lg font-extrabold text-[#1e1b29] mt-2">
                        Usulan KP Periode {selectedDaftarProp.periode_label}
                      </h2>
                      <p className="text-xs text-[#575468] mt-0.5">
                        {selectedDaftarProp.nama_opd} · TMT {selectedDaftarProp.tmt_pangkat.slice(0, 10)}
                      </p>
                    </div>
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold ${
                        selectedDaftarProp.status === "BTS_BKN"
                          ? "bg-[#ffe6eb] text-[#6b1027]"
                          : "bg-[#d7eff5] text-[#1e1b29]"
                      }`}
                    >
                      {formatProposalStatus(selectedDaftarProp.status)}
                    </span>
                  </div>

                  {selectedDaftarProp.bts_note && (
                    <div className="rounded-2xl bg-[#ffe6eb] p-4 text-xs sm:text-sm text-[#6b1027]">
                      <strong>Catatan Revisi:</strong> {selectedDaftarProp.bts_note}
                    </div>
                  )}

                  <div className="space-y-2.5 pt-2 border-t border-[#f3f3f6]">
                    <h3 className="text-sm font-extrabold text-[#1e1b29]">
                      Lampiran Berkas ({selectedDaftarProp.documents.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedDaftarProp.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="rounded-2xl bg-[#f6f6f9] p-3.5 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-[#1e1b29] shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#1e1b29] truncate">{doc.label}</div>
                              <div className="text-[11px] text-[#575468] truncate">{doc.filename}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewDocTitle(doc.label);
                              setPreviewDocFile(doc.filename);
                              previewDialogRef.current?.showModal();
                            }}
                            className="px-3 py-1.5 rounded-full bg-white hover:bg-[#1e1b29] hover:text-white text-xs font-bold text-[#1e1b29] shrink-0 transition"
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
                        className="px-5 py-2.5 rounded-full bg-[#93000a] text-white text-xs sm:text-sm font-bold"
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
                      className="px-5 py-2.5 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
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
                      className="px-5 py-2.5 rounded-full bg-[#ffe6eb] text-[#6b1027] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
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
        className="m-auto rounded-[24px] p-0 w-[min(94dvw,680px)] bg-white shadow-2xl border border-[#ecebf2] backdrop:bg-[#1e1b29]/40"
      >
        <div className="p-4 sm:p-5 border-b border-[#ecebf2] flex items-center justify-between">
          <h2 id="dlg-kp-preview-title" className="text-sm font-extrabold text-[#1e1b29]">
            {previewDocTitle}
          </h2>
          <form method="dialog">
            <button type="submit" className="px-3.5 py-1.5 rounded-full bg-[#1e1b29] text-white text-xs font-bold">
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
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,420px)] bg-white shadow-2xl border border-[#ecebf2] backdrop:bg-[#1e1b29]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-rollover-title" className="text-base font-extrabold text-[#1e1b29]">
            Pindahkan Usulan ke Mei 2027?
          </h2>
          <p className="text-xs text-[#4b4858]">
            Dokumen dari Brankas tetap terpasang tanpa perlu unggah ulang.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <form method="dialog">
              <button type="submit" className="px-4 py-2 rounded-full bg-[#f6f6f9] text-xs font-bold text-[#1e1b29]">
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
              className="px-4 py-2 rounded-full bg-[#1e1b29] text-white text-xs font-bold"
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
        className="m-auto rounded-[24px] p-0 w-[min(92dvw,400px)] bg-white shadow-2xl border border-[#ecebf2] backdrop:bg-[#1e1b29]/40"
      >
        <div className="p-5 space-y-4">
          <h2 id="dlg-withdraw-title" className="text-base font-extrabold text-[#6b1027]">
            Batalkan Usulan Kenaikan Pangkat?
          </h2>
          <p className="text-xs text-[#4b4858]">Usulan dikembalikan ke draf sebelum masuk pemeriksaan BKN.</p>
          <div className="flex justify-end gap-2 pt-2">
            <form method="dialog">
              <button type="submit" autoFocus className="px-4 py-2 rounded-full bg-[#f6f6f9] text-xs font-bold text-[#1e1b29]">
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
              className="px-4 py-2 rounded-full bg-[#93000a] text-white text-xs font-bold"
            >
              Batalkan Usulan
            </button>
          </div>
        </div>
      </dialog>
    </AppShell>
  );
}
