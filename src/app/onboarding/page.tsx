"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Award,
  GraduationCap,
  ChevronDown,
  Pencil,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeaderBar } from "@/components/PageHeaderBar";
import { useDemoSession } from "@/lib/demo-session";
import {
  MASTER_EDUCATION_LEVELS,
  MASTER_ESELONS,
  MASTER_RANKS,
  getPersonInitials,
} from "@/lib/mock-data";
import { runSmoothTransition } from "@/lib/view-transition";
import { useToast } from "@/components/ToastRegion";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateProfile } = useDemoSession();
  const { pushToast } = useToast();

  const [editMode, setEditMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const [currentRankId, setCurrentRankId] = useState<number>(user.current_rank_id ?? 11);
  const [tmtPangkat, setTmtPangkat] = useState(user.tmt_pangkat_terakhir?.slice(0, 10) ?? "2023-04-01");
  const [jenisJabatan, setJenisJabatan] = useState<"PELAKSANA" | "FUNGSIONAL" | "STRUKTURAL">(
    (user.jenis_jabatan as "PELAKSANA" | "FUNGSIONAL" | "STRUKTURAL") ?? "FUNGSIONAL",
  );
  const [namaJabatan, setNamaJabatan] = useState(user.nama_jabatan ?? "");
  const [eselonId, setEselonId] = useState<string>(user.eselon_id ? String(user.eselon_id) : "9");
  const [tmtJabatan, setTmtJabatan] = useState(user.tmt_jabatan?.slice(0, 10) ?? "2024-03-01");
  const [tmtPelantikan, setTmtPelantikan] = useState(user.tmt_pelantikan?.slice(0, 10) ?? "");
  const [eduId, setEduId] = useState<number>(user.education_level_id ?? 8);
  const [noWhatsapp, setNoWhatsapp] = useState(user.no_whatsapp ?? "");
  const [email, setEmail] = useState(user.email ?? "");
  const [error, setError] = useState<string | null>(null);

  const editFormRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setCurrentRankId(user.current_rank_id ?? 11);
    setTmtPangkat(user.tmt_pangkat_terakhir?.slice(0, 10) ?? "2023-04-01");
    setJenisJabatan((user.jenis_jabatan as "PELAKSANA" | "FUNGSIONAL" | "STRUKTURAL") ?? "FUNGSIONAL");
    setNamaJabatan(user.nama_jabatan ?? "");
    setEselonId(user.eselon_id ? String(user.eselon_id) : "9");
    setTmtJabatan(user.tmt_jabatan?.slice(0, 10) ?? "");
    setTmtPelantikan(user.tmt_pelantikan?.slice(0, 10) ?? "");
    setEduId(user.education_level_id ?? 8);
    setNoWhatsapp(user.no_whatsapp ?? "");
    setEmail(user.email ?? "");
    setError(null);
  }, [user]);

  const hasMinLength = newPassword.length >= 8;
  const hasLetterAndNumber = /[a-zA-Z]/.test(newPassword) && /[0-9]/.test(newPassword);

  const selectedRank = MASTER_RANKS.find((r) => r.id === Number(currentRankId));
  const selectedEdu = MASTER_EDUCATION_LEVELS.find((e) => e.id === Number(eduId));
  const maxRankObj = MASTER_RANKS.find((r) => r.id === selectedEdu?.max_regular_rank_id);
  const selectedEselon = MASTER_ESELONS.find((es) => es.id === Number(eselonId));

  const missingPelantikan = jenisJabatan === "STRUKTURAL" && !tmtPelantikan;
  const needsCompletion = !user.is_profile_completed || missingPelantikan;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (newPassword && (!hasMinLength || !hasLetterAndNumber)) {
      setError("Kata sandi baru minimal 8 karakter dengan huruf dan angka.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }
    if (missingPelantikan) {
      setError("TMT Pelantikan wajib diisi untuk Jabatan Struktural.");
      return;
    }

    updateProfile({
      current_rank_id: Number(currentRankId),
      current_rank: selectedRank ?? null,
      tmt_pangkat_terakhir: tmtPangkat,
      jenis_jabatan: jenisJabatan,
      nama_jabatan: namaJabatan.trim(),
      eselon_id: Number(eselonId),
      eselon: selectedEselon ?? null,
      tmt_jabatan: tmtJabatan || null,
      tmt_pelantikan: tmtPelantikan || null,
      education_level_id: Number(eduId),
      education_level: selectedEdu ?? null,
      no_whatsapp: noWhatsapp.trim(),
      email: email.trim(),
      must_change_password: false,
      is_profile_completed: true,
    });

    pushToast("Profil disimpan", "Data kepegawaian siap divalidasi Umpeg.");
    router.push("/dashboard");
  }

  return (
    <AppShell user={user}>
      <PageHeaderBar
        title="Profil Pegawai"
        titleBadge={
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              needsCompletion ? "bg-[#fdebd2] text-[#5d4b32]" : "bg-[#d7eff5] text-[#1e1b29]"
            }`}
          >
            {needsCompletion ? "Perlu Dilengkapi" : "Siap Validasi Umpeg"}
          </span>
        }
        subtitle="Periksa ringkasan kepegawaian Anda, lalu klik ubah jika ingin memperbarui data atau kata sandi."
        actions={
          !editMode ? (
            <button
              type="button"
              onClick={() => runSmoothTransition(() => setEditMode(true), editFormRef)}
              className="px-5 py-2.5 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
              <span>{needsCompletion ? "Lengkapi Profil Sekarang" : "Ubah Data & Sandi"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => runSmoothTransition(() => setEditMode(false))}
              className="px-4 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali Ringkas</span>
            </button>
          )
        }
      />

      {!editMode ? (
        <section className="bg-[#f6f6f9] fluid-pad flex-1 cq-panel">
          <div
            style={{ viewTransitionName: "onboarding-master-panel" }}
            className="wide-frame space-y-5 wide-pane-reveal"
          >
            {needsCompletion ? (
              <div className="rounded-2xl bg-[#fdebd2] p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#5d4b32] border border-[#e7c494]">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-[#5d4b32]" aria-hidden="true" />
                  <div>
                    <strong className="block text-[#1e1b29]">Data Profil Belum Lengkap</strong>
                    {missingPelantikan
                      ? "Jabatan Struktural wajib mengisi TMT Pelantikan."
                      : "Lengkapi data profil dan kontak aktif sebelum mengajukan usulan."}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setEditMode(true), editFormRef)}
                  className="px-4 py-2 rounded-full bg-[#1e1b29] text-white text-xs font-bold shrink-0"
                >
                  Lengkapi Sekarang →
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#d7eff5] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#22505a]">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#1e1b29]" aria-hidden="true" />
                <div>
                  <strong className="block text-[#1e1b29]">Profil Dasar Terisi Lengkap</strong>
                  {user.is_profile_verified
                    ? "Profil Anda sudah diverifikasi oleh Admin Umpeg OPD."
                    : "Data siap diperiksa saat pengajuan kenaikan pangkat."}
                </div>
              </div>
            )}

            {/* 3 Kartu Ringkasan Pastel */}
            <div className="auto-grid-cards">
              <div className="bg-[#ffd4db] rounded-[22px] p-5 flex flex-col items-center text-center justify-center">
                <div className="w-14 h-14 rounded-full bg-[#1e1b29] text-white font-extrabold text-base flex items-center justify-center mb-2.5 ring-4 ring-white">
                  {getPersonInitials(user.nama_lengkap)}
                </div>
                <div className="text-base font-extrabold text-[#1e1b29]">{user.nama_lengkap}</div>
                <div className="text-xs font-semibold text-[#5d3f44] mt-0.5 tabular-nums">
                  NIP {user.nip} · {user.status_kepegawaian}
                </div>
              </div>

              <div className="bg-[#ebe1fc] rounded-[22px] p-5 flex flex-col justify-between">
                <div className="w-10 h-10 rounded-full bg-white text-[#1e1b29] flex items-center justify-center">
                  <Award className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="mt-3">
                  <div className="text-xs font-semibold text-[#4a4359]">Pangkat Saat Ini</div>
                  <div className="text-base font-extrabold text-[#1e192c] mt-0.5">
                    {selectedRank ? `${selectedRank.nama_pangkat} (${selectedRank.kode_golongan})` : "-"}
                  </div>
                  <div className="text-xs text-[#4a4359] mt-0.5">TMT {tmtPangkat || "-"}</div>
                </div>
              </div>

              <div className="bg-[#d7eff5] rounded-[22px] p-5 flex flex-col justify-between">
                <div className="w-10 h-10 rounded-full bg-white text-[#1e1b29] flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="mt-3">
                  <div className="text-xs font-semibold text-[#29555e]">Pendidikan Diakui</div>
                  <div className="text-base font-extrabold text-[#1e1b29] mt-0.5">
                    {selectedEdu?.kode_pendidikan ?? "-"}
                  </div>
                  <div className="text-xs text-[#29555e] mt-0.5">
                    Batas reguler: {maxRankObj?.kode_golongan ?? "-"}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[24px] p-6 border border-[#ecebf2] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eff5] pb-3">
                <h2 className="text-base font-extrabold text-[#1e1b29]">Rincian Jabatan, Unit Kerja &amp; Kontak</h2>
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setEditMode(true), editFormRef)}
                  className="text-xs sm:text-sm font-extrabold text-[#1e1b29] hover:underline underline-offset-4 inline-flex items-center gap-1"
                >
                  <span>Ubah Data Profil</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="auto-grid-cards text-xs sm:text-sm">
                <div className="rounded-2xl bg-[#f6f6f9] p-4">
                  <span className="text-xs text-[#575468] block">Perangkat Daerah</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">{user.nama_opd}</strong>
                </div>
                <div className="rounded-2xl bg-[#f6f6f9] p-4">
                  <span className="text-xs text-[#575468] block">Sub Unit Kerja</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">{user.sub_unit_kerja ?? "-"}</strong>
                </div>
                <div className="rounded-2xl bg-[#f6f6f9] p-4">
                  <span className="text-xs text-[#575468] block">Jabatan ({jenisJabatan})</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">{namaJabatan || "-"}</strong>
                </div>
                <div className="rounded-2xl bg-[#f6f6f9] p-4">
                  <span className="text-xs text-[#575468] block">Eselon</span>
                  <strong className="text-[#1e1b29] mt-0.5 block">
                    {selectedEselon?.kode_eselon === "NON_ESELON"
                      ? "Non-Eselon"
                      : `${selectedEselon?.kode_eselon ?? "-"} — ${selectedEselon?.nama_eselon ?? ""}`}
                  </strong>
                </div>
                <div className="rounded-2xl bg-[#f6f6f9] p-4">
                  <span className="text-xs text-[#575468] block">Nomor WhatsApp</span>
                  <strong className="text-[#1e1b29] mt-0.5 block tabular-nums">{noWhatsapp || "-"}</strong>
                </div>
                <div className="rounded-2xl bg-[#f6f6f9] p-4">
                  <span className="text-xs text-[#575468] block">Email Dinas</span>
                  <strong className="text-[#1e1b29] mt-0.5 block break-all">{email || "-"}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="split-master-detail flex-1">
          {/* Kolom Kiri Ringkas (Transisi dari tampilan lebar) */}
          <aside
            style={{ viewTransitionName: "onboarding-master-panel" }}
            className="bg-white p-5 sm:p-6 border-b xl:border-b-0 xl:border-r border-[#ecebf2] space-y-5"
          >
            <button
              type="button"
              onClick={() => runSmoothTransition(() => setEditMode(false))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f6f6f9] hover:bg-[#ecebf2] text-xs font-bold text-[#1e1b29]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kembali Ringkas</span>
            </button>

            <div className="bg-[#ffd4db] rounded-2xl p-5 text-center space-y-1.5">
              <div className="w-12 h-12 rounded-full bg-[#1e1b29] text-white font-extrabold text-sm flex items-center justify-center mx-auto ring-4 ring-white">
                {getPersonInitials(user.nama_lengkap)}
              </div>
              <div className="text-sm font-extrabold text-[#1e1b29] pt-1">{user.nama_lengkap}</div>
              <div className="text-[11px] font-semibold text-[#5d3f44] tabular-nums">
                NIP {user.nip} · {user.status_kepegawaian}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#ffe6eb] border border-[#f5b4c1] p-3.5 text-xs font-semibold text-[#6b1027]"
              >
                {error}
              </div>
            )}

            <fieldset className="rounded-2xl bg-[#f6f6f9] p-4 space-y-3.5 border-0 m-0">
              <legend className="sr-only">Kontak dan Kata Sandi</legend>
              <h2 className="text-sm font-extrabold text-[#1e1b29]">Kontak &amp; Sandi</h2>

              <input
                type="text"
                name="username_nip"
                autoComplete="username"
                value={user.nip}
                readOnly
                className="sr-only"
                aria-hidden="true"
                tabIndex={-1}
              />

              <div>
                <label htmlFor="wa-input" className="block text-xs font-bold text-[#1e1b29] mb-1">
                  Nomor WhatsApp
                </label>
                <input
                  id="wa-input"
                  name="no_whatsapp"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={noWhatsapp}
                  onChange={(e) => setNoWhatsapp(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 text-xs font-medium"
                />
              </div>

              <div>
                <label htmlFor="email-input" className="block text-xs font-bold text-[#1e1b29] mb-1">
                  Email
                </label>
                <input
                  id="email-input"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@pemda.go.id"
                  className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 text-xs font-medium"
                />
              </div>

              <div className="pt-2 border-t border-[#e5e4ec] space-y-3">
                <div>
                  <label htmlFor="new-pwd" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Kata Sandi Baru (Opsional)
                  </label>
                  <div className="relative">
                    <input
                      id="new-pwd"
                      name="new_password"
                      type={showPwd ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Kosongkan jika tidak diganti"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 pr-10 text-xs"
                    />
                    <button
                      type="button"
                      aria-pressed={showPwd}
                      aria-label={showPwd ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#575468] hover:text-[#1e1b29] p-1"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {newPassword.length > 0 && (
                    <p className="mt-1 text-[11px] text-[#575468]">
                      {hasMinLength && hasLetterAndNumber
                        ? "Kombinasi sandi sudah memenuhi syarat."
                        : "Minimal 8 karakter dengan kombinasi huruf & angka."}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="conf-pwd" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Ulangi Kata Sandi Baru
                  </label>
                  <input
                    id="conf-pwd"
                    name="confirm_password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Ulangi kata sandi baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 text-xs"
                  />
                </div>
              </div>
            </fieldset>
          </aside>

          {/* Kolom Kanan Form Data Kepegawaian */}
          <section
            ref={editFormRef}
            tabIndex={-1}
            className="bg-[#f6f6f9] fluid-pad flex flex-col gap-5 detail-pane-reveal focus:outline-none cq-panel"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold text-[#1e1b29]">Ubah Data Kepegawaian</h2>
              <span
                className={`px-3.5 py-1 rounded-full text-xs font-bold ${
                  needsCompletion ? "bg-[#fdebd2] text-[#5d4b32]" : "bg-[#d7eff5] text-[#1e1b29]"
                }`}
              >
                {needsCompletion ? "Perlu Dilengkapi" : "Siap Validasi Umpeg"}
              </span>
            </div>

            <div className="bg-white rounded-[22px] p-6 border border-[#ecebf2] space-y-5">
              <h3 className="text-sm font-extrabold text-[#1e1b29] border-b border-[#f0eff5] pb-3">
                Jabatan &amp; Unit Kerja
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onb-opd" className="block text-xs font-bold text-[#575468] mb-1">
                    Perangkat Daerah
                  </label>
                  <input
                    id="onb-opd"
                    name="opd_induk"
                    type="text"
                    readOnly
                    value={user.nama_opd}
                    className="w-full rounded-xl border border-[#e5e4ec] bg-[#f6f6f9] px-3.5 py-2 text-xs font-semibold text-[#1e1b29] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label htmlFor="onb-sub" className="block text-xs font-bold text-[#575468] mb-1">
                    Sub Unit Kerja
                  </label>
                  <input
                    id="onb-sub"
                    name="sub_unit"
                    type="text"
                    readOnly
                    value={user.sub_unit_kerja ?? "-"}
                    className="w-full rounded-xl border border-[#e5e4ec] bg-[#f6f6f9] px-3.5 py-2 text-xs font-semibold text-[#1e1b29] cursor-not-allowed"
                  />
                </div>

                <div>
                  <label htmlFor="rank-sel" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Pangkat / Golongan
                  </label>
                  <div className="relative">
                    <select
                      id="rank-sel"
                      name="current_rank"
                      value={currentRankId}
                      onChange={(e) => setCurrentRankId(Number(e.target.value))}
                      className="w-full appearance-none rounded-xl border border-[#dfdde8] bg-white pl-3.5 pr-9 py-2 text-xs font-medium text-[#1e1b29]"
                    >
                      {MASTER_RANKS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.kode_golongan} — {r.nama_pangkat}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#575468] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="tmt-pangkat" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    TMT Pangkat Terakhir
                  </label>
                  <input
                    id="tmt-pangkat"
                    name="tmt_pangkat"
                    type="date"
                    value={tmtPangkat}
                    onChange={(e) => setTmtPangkat(e.target.value)}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="jenis-jab" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Jenis Jabatan
                  </label>
                  <div className="relative">
                    <select
                      id="jenis-jab"
                      name="jenis_jabatan"
                      value={jenisJabatan}
                      onChange={(e) =>
                        setJenisJabatan(e.target.value as "PELAKSANA" | "FUNGSIONAL" | "STRUKTURAL")
                      }
                      className="w-full appearance-none rounded-xl border border-[#dfdde8] bg-white pl-3.5 pr-9 py-2 text-xs font-medium"
                    >
                      <option value="STRUKTURAL">Struktural</option>
                      <option value="FUNGSIONAL">Fungsional</option>
                      <option value="PELAKSANA">Pelaksana</option>
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#575468] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="nama-jab" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Nama Jabatan
                  </label>
                  <input
                    id="nama-jab"
                    name="nama_jabatan"
                    type="text"
                    required
                    value={namaJabatan}
                    onChange={(e) => setNamaJabatan(e.target.value)}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="eselon-sel" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Eselon
                  </label>
                  <div className="relative">
                    <select
                      id="eselon-sel"
                      name="eselon"
                      value={eselonId}
                      onChange={(e) => setEselonId(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-[#dfdde8] bg-white pl-3.5 pr-9 py-2 text-xs font-medium"
                    >
                      {MASTER_ESELONS.map((es) => (
                        <option key={es.id} value={es.id}>
                          {es.kode_eselon === "NON_ESELON" ? "Non-Eselon" : `${es.kode_eselon} — ${es.nama_eselon}`}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#575468] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edu-sel" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    Pendidikan Diakui
                  </label>
                  <div className="relative">
                    <select
                      id="edu-sel"
                      name="education_level"
                      value={eduId}
                      onChange={(e) => setEduId(Number(e.target.value))}
                      className="w-full appearance-none rounded-xl border border-[#dfdde8] bg-white pl-3.5 pr-9 py-2 text-xs font-medium"
                    >
                      {MASTER_EDUCATION_LEVELS.map((ed) => (
                        <option key={ed.id} value={ed.id}>
                          {ed.kode_pendidikan} — {ed.nama_jenjang}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#575468] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="tmt-jab" className="block text-xs font-bold text-[#1e1b29] mb-1">
                    TMT Jabatan
                  </label>
                  <input
                    id="tmt-jab"
                    name="tmt_jabatan"
                    type="date"
                    value={tmtJabatan}
                    onChange={(e) => setTmtJabatan(e.target.value)}
                    className="w-full rounded-xl border border-[#dfdde8] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tmt-pelantikan"
                    className="flex items-center justify-between text-xs font-bold text-[#1e1b29] mb-1"
                  >
                    <span>TMT Pelantikan</span>
                    {jenisJabatan === "STRUKTURAL" && (
                      <span className="text-[11px] font-bold text-[#93000a]">Wajib</span>
                    )}
                  </label>
                  <input
                    id="tmt-pelantikan"
                    name="tmt_pelantikan"
                    type="date"
                    required={jenisJabatan === "STRUKTURAL"}
                    value={tmtPelantikan}
                    onChange={(e) => setTmtPelantikan(e.target.value)}
                    className={`w-full rounded-xl px-3.5 py-2 text-xs font-medium ${
                      missingPelantikan
                        ? "border-2 border-[#e11d48] bg-[#ffe6eb]/40"
                        : "border border-[#dfdde8] bg-white"
                    }`}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#f0eff5] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#575468]">
                  {user.is_profile_verified && !needsCompletion
                    ? "Status: Terverifikasi Umpeg"
                    : "Status: Menunggu verifikasi Umpeg"}
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => runSmoothTransition(() => setEditMode(false))}
                    className="bg-[#f6f6f9] hover:bg-[#ecebf2] text-[#1e1b29] font-bold text-xs py-2.5 px-5 rounded-full transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-[#1e1b29] hover:bg-[#312d42] text-white font-bold text-xs py-2.5 px-6 rounded-full inline-flex items-center gap-2 transition"
                  >
                    <span>Simpan &amp; Lanjutkan</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </form>
      )}
    </AppShell>
  );
}
