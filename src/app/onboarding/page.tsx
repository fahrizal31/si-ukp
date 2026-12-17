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
        subtitle="Data kepegawaian Anda"
        actions={
          !editMode ? (
            <button
              type="button"
              onClick={() => runSmoothTransition(() => setEditMode(true), editFormRef)}
              className="bento-btn bg-[#27272b] text-white"
            >
              <span>{needsCompletion ? "Lengkapi profil" : "Ubah data & sandi"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => runSmoothTransition(() => setEditMode(false))}
              className="bento-btn bg-white border border-[#d6d6dc] text-[#232327]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali</span>
            </button>
          )
        }
      />

      {!editMode ? (
        <section className="flex-1 cq-panel">
          <div
            style={{ viewTransitionName: "onboarding-master-panel" }}
            className="flex flex-col gap-4 wide-pane-reveal pb-6"
          >
            {needsCompletion && (
              <div className="rounded-[20px] bg-[#fff3b8] p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#6b4a00] border border-[#f7d530]">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-[#6b4a00]" aria-hidden="true" />
                  <div>
                    <strong className="block text-[#232327]">Data Profil Belum Lengkap</strong>
                    {missingPelantikan
                      ? "Jabatan Struktural wajib mengisi TMT Pelantikan."
                      : "Lengkapi data profil dan kontak aktif sebelum mengajukan usulan."}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setEditMode(true), editFormRef)}
                  className="bento-btn bg-[#27272b] text-white shrink-0"
                >
                  Lengkapi sekarang
                </button>
              </div>
            )}

            {/* 4 Kartu KPI Profil (Persis template isProfil: 3 Putih + 1 Kuning #f7d530) */}
            <div className="flex flex-wrap gap-4">
              <div className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327]">
                <div className="text-[13px] text-[#5e5e66]">Golongan</div>
                <div className="flex justify-between items-baseline gap-2 mt-1.5">
                  <strong className="text-[24px] font-bold">{selectedRank?.kode_golongan ?? "-"}</strong>
                  <span className="text-[13px] text-[#5e5e66]">{selectedRank?.nama_pangkat ?? ""}</span>
                </div>
              </div>
              <div className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327]">
                <div className="text-[13px] text-[#5e5e66]">TMT</div>
                <strong className="block mt-1.5 text-[24px] font-bold tabular-nums">
                  {tmtPangkat || "-"}
                </strong>
              </div>
              <div className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-white text-[#232327]">
                <div className="text-[13px] text-[#5e5e66]">Pendidikan</div>
                <div className="flex justify-between items-baseline gap-2 mt-1.5">
                  <strong className="text-[24px] font-bold">{selectedEdu?.kode_pendidikan ?? "-"}</strong>
                  <span className="text-[13px] text-[#5e5e66]">Maks. {maxRankObj?.kode_golongan ?? "-"}</span>
                </div>
              </div>
              <div className="flex-[1_1_220px] min-h-[100px] rounded-[20px] px-[22px] py-[18px] bg-[#f7d530] text-[#232327]">
                <div className="text-[13px] text-[#232327]">Status data</div>
                <strong className="block mt-1.5 text-[24px] font-bold">
                  {user.is_profile_verified ? "Terverifikasi" : needsCompletion ? "Belum lengkap" : "Siap cek"}
                </strong>
              </div>
            </div>

            {/* 3 Kartu Rincian Bersih dengan <dl> bergaris bawah tipis (Persis template isProfil) */}
            <div className="flex flex-wrap gap-4">
              <section className="flex-[1_1_280px] min-w-0 bg-white rounded-[20px] p-[22px] flex flex-col gap-3.5">
                <h2 className="m-0 text-[18px] font-bold text-[#232327]">Data pegawai</h2>
                <dl className="m-0 flex flex-col">
                  <div className="flex justify-between gap-3 py-[11px] border-b border-[#ebebee] text-[14px]">
                    <dt className="text-[#5e5e66]">Nama</dt>
                    <dd className="m-0 font-bold text-right text-[#232327]">{user.nama_lengkap}</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-[11px] border-b border-[#ebebee] text-[14px]">
                    <dt className="text-[#5e5e66]">NIP</dt>
                    <dd className="m-0 font-bold tabular-nums text-[#232327]">{user.nip}</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-[11px] border-b border-[#ebebee] text-[14px]">
                    <dt className="text-[#5e5e66]">Status</dt>
                    <dd className="m-0 font-bold text-[#232327]">{user.status_kepegawaian}</dd>
                  </div>
                </dl>
              </section>

              <section className="flex-[1_1_280px] min-w-0 bg-white rounded-[20px] p-[22px] flex flex-col gap-3.5">
                <h2 className="m-0 text-[18px] font-bold text-[#232327]">Jabatan dan unit kerja</h2>
                <dl className="m-0 flex flex-col">
                  <div className="flex justify-between gap-3 py-[11px] border-b border-[#ebebee] text-[14px]">
                    <dt className="text-[#5e5e66]">Jabatan</dt>
                    <dd className="m-0 font-bold text-right text-[#232327]">{namaJabatan || "-"}</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-[11px] border-b border-[#ebebee] text-[14px]">
                    <dt className="text-[#5e5e66]">Jenis</dt>
                    <dd className="m-0 font-bold text-[#232327]">
                      {jenisJabatan}
                      {selectedEselon && selectedEselon.kode_eselon !== "NON_ESELON"
                        ? ` · ${selectedEselon.kode_eselon}`
                        : ""}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-[11px] border-b border-[#ebebee] text-[14px]">
                    <dt className="text-[#5e5e66]">Perangkat daerah</dt>
                    <dd className="m-0 font-bold text-right text-[#232327]">{user.nama_opd}</dd>
                  </div>
                </dl>
              </section>

              <section className="flex-[1_1_280px] min-w-0 bg-white rounded-[20px] p-[22px] flex flex-col justify-between gap-3.5">
                <div className="space-y-2.5">
                  <h2 className="m-0 text-[18px] font-bold text-[#232327]">Akun</h2>
                  <p className="m-0 text-[14px] leading-[1.55] text-[#5e5e66]">
                    Ubah nomor WhatsApp ({noWhatsapp || "-"}), email dinas ({email || "-"}), dan kata sandi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => runSmoothTransition(() => setEditMode(true), editFormRef)}
                  className="bento-btn bg-[#27272b] text-white"
                >
                  Ubah data &amp; sandi
                </button>
              </section>
            </div>
          </div>
        </section>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="split-master-detail flex-1">
          {/* Kolom Kiri Ringkas (Transisi dari tampilan lebar) */}
          <aside
            style={{ viewTransitionName: "onboarding-master-panel" }}
            className="bg-white p-5 sm:p-6 border-b xl:border-b-0 xl:border-r border-[#e0e0e5] space-y-5"
          >
            <button
              type="button"
              onClick={() => runSmoothTransition(() => setEditMode(false))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f1f1f3] hover:bg-[#e0e0e5] text-xs font-bold text-[#232327]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kembali Ringkas</span>
            </button>

            <div className="bg-[#fbe57a] rounded-2xl p-5 text-center space-y-1.5">
              <div className="w-12 h-12 rounded-full bg-[#232327] text-white font-extrabold text-sm flex items-center justify-center mx-auto ring-4 ring-white">
                {getPersonInitials(user.nama_lengkap)}
              </div>
              <div className="text-sm font-extrabold text-[#232327] pt-1">{user.nama_lengkap}</div>
              <div className="text-[11px] font-semibold text-[#6b4a00] tabular-nums">
                NIP {user.nip} · {user.status_kepegawaian}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#fbdcd5] border border-[#c8503a] p-3.5 text-xs font-semibold text-[#8a2413]"
              >
                {error}
              </div>
            )}

            <fieldset className="rounded-2xl bg-[#f1f1f3] p-4 space-y-3.5 border-0 m-0">
              <legend className="sr-only">Kontak dan Kata Sandi</legend>
              <h2 className="text-sm font-extrabold text-[#232327]">Kontak &amp; Sandi</h2>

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
                <label htmlFor="wa-input" className="block text-xs font-bold text-[#232327] mb-1">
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
                  className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2 text-xs font-medium"
                />
              </div>

              <div>
                <label htmlFor="email-input" className="block text-xs font-bold text-[#232327] mb-1">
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
                  className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2 text-xs font-medium"
                />
              </div>

              <div className="pt-2 border-t border-[#d6d6dc] space-y-3">
                <div>
                  <label htmlFor="new-pwd" className="block text-xs font-bold text-[#232327] mb-1">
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
                      className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2 pr-10 text-xs"
                    />
                    <button
                      type="button"
                      aria-pressed={showPwd}
                      aria-label={showPwd ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5e66] hover:text-[#232327] p-1"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {newPassword.length > 0 && (
                    <p className="mt-1 text-[11px] text-[#5e5e66]">
                      {hasMinLength && hasLetterAndNumber
                        ? "Kombinasi sandi sudah memenuhi syarat."
                        : "Minimal 8 karakter dengan kombinasi huruf & angka."}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="conf-pwd" className="block text-xs font-bold text-[#232327] mb-1">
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
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2 text-xs"
                  />
                </div>
              </div>
            </fieldset>
          </aside>

          {/* Kolom Kanan Form Data Kepegawaian */}
          <section
            ref={editFormRef}
            tabIndex={-1}
            className="bg-[#f1f1f3] fluid-pad flex flex-col gap-5 detail-pane-reveal focus:outline-none cq-panel"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold text-[#232327]">Ubah Data Kepegawaian</h2>
              <span
                className={`px-3.5 py-1 rounded-full text-xs font-bold ${
                  needsCompletion ? "bg-[#fff3b8] text-[#6b4a00]" : "bg-[#e6e6ea] text-[#232327]"
                }`}
              >
                {needsCompletion ? "Perlu Dilengkapi" : "Siap Validasi Umpeg"}
              </span>
            </div>

            <div className="bg-white rounded-[22px] p-6 border border-[#e0e0e5] space-y-5">
              <h3 className="text-sm font-extrabold text-[#232327] border-b border-[#f0eff5] pb-3">
                Jabatan &amp; Unit Kerja
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onb-opd" className="block text-xs font-bold text-[#5e5e66] mb-1">
                    Perangkat Daerah
                  </label>
                  <input
                    id="onb-opd"
                    name="opd_induk"
                    type="text"
                    readOnly
                    value={user.nama_opd}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-[#f1f1f3] px-3.5 py-2 text-xs font-semibold text-[#232327] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label htmlFor="onb-sub" className="block text-xs font-bold text-[#5e5e66] mb-1">
                    Sub Unit Kerja
                  </label>
                  <input
                    id="onb-sub"
                    name="sub_unit"
                    type="text"
                    readOnly
                    value={user.sub_unit_kerja ?? "-"}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-[#f1f1f3] px-3.5 py-2 text-xs font-semibold text-[#232327] cursor-not-allowed"
                  />
                </div>

                <div>
                  <label htmlFor="rank-sel" className="block text-xs font-bold text-[#232327] mb-1">
                    Pangkat / Golongan
                  </label>
                  <div className="relative">
                    <select
                      id="rank-sel"
                      name="current_rank"
                      value={currentRankId}
                      onChange={(e) => setCurrentRankId(Number(e.target.value))}
                      className="w-full appearance-none rounded-xl border border-[#d6d6dc] bg-white pl-3.5 pr-9 py-2 text-xs font-medium text-[#232327]"
                    >
                      {MASTER_RANKS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.kode_golongan} — {r.nama_pangkat}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="tmt-pangkat" className="block text-xs font-bold text-[#232327] mb-1">
                    TMT Pangkat Terakhir
                  </label>
                  <input
                    id="tmt-pangkat"
                    name="tmt_pangkat"
                    type="date"
                    value={tmtPangkat}
                    onChange={(e) => setTmtPangkat(e.target.value)}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="jenis-jab" className="block text-xs font-bold text-[#232327] mb-1">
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
                      className="w-full appearance-none rounded-xl border border-[#d6d6dc] bg-white pl-3.5 pr-9 py-2 text-xs font-medium"
                    >
                      <option value="STRUKTURAL">Struktural</option>
                      <option value="FUNGSIONAL">Fungsional</option>
                      <option value="PELAKSANA">Pelaksana</option>
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="nama-jab" className="block text-xs font-bold text-[#232327] mb-1">
                    Nama Jabatan
                  </label>
                  <input
                    id="nama-jab"
                    name="nama_jabatan"
                    type="text"
                    required
                    value={namaJabatan}
                    onChange={(e) => setNamaJabatan(e.target.value)}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="eselon-sel" className="block text-xs font-bold text-[#232327] mb-1">
                    Eselon
                  </label>
                  <div className="relative">
                    <select
                      id="eselon-sel"
                      name="eselon"
                      value={eselonId}
                      onChange={(e) => setEselonId(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-[#d6d6dc] bg-white pl-3.5 pr-9 py-2 text-xs font-medium"
                    >
                      {MASTER_ESELONS.map((es) => (
                        <option key={es.id} value={es.id}>
                          {es.kode_eselon === "NON_ESELON" ? "Non-Eselon" : `${es.kode_eselon} — ${es.nama_eselon}`}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edu-sel" className="block text-xs font-bold text-[#232327] mb-1">
                    Pendidikan Diakui
                  </label>
                  <div className="relative">
                    <select
                      id="edu-sel"
                      name="education_level"
                      value={eduId}
                      onChange={(e) => setEduId(Number(e.target.value))}
                      className="w-full appearance-none rounded-xl border border-[#d6d6dc] bg-white pl-3.5 pr-9 py-2 text-xs font-medium"
                    >
                      {MASTER_EDUCATION_LEVELS.map((ed) => (
                        <option key={ed.id} value={ed.id}>
                          {ed.kode_pendidikan} — {ed.nama_jenjang}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#5e5e66] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="tmt-jab" className="block text-xs font-bold text-[#232327] mb-1">
                    TMT Jabatan
                  </label>
                  <input
                    id="tmt-jab"
                    name="tmt_jabatan"
                    type="date"
                    value={tmtJabatan}
                    onChange={(e) => setTmtJabatan(e.target.value)}
                    className="w-full rounded-xl border border-[#d6d6dc] bg-white px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tmt-pelantikan"
                    className="flex items-center justify-between text-xs font-bold text-[#232327] mb-1"
                  >
                    <span>TMT Pelantikan</span>
                    {jenisJabatan === "STRUKTURAL" && (
                      <span className="text-[11px] font-bold text-[#8a2413]">Wajib</span>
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
                        ? "border-2 border-[#c8503a] bg-[#fbdcd5]/40"
                        : "border border-[#d6d6dc] bg-white"
                    }`}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#f0eff5] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#5e5e66]">
                  {user.is_profile_verified && !needsCompletion
                    ? "Status: Terverifikasi Umpeg"
                    : "Status: Menunggu verifikasi Umpeg"}
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => runSmoothTransition(() => setEditMode(false))}
                    className="bg-[#f1f1f3] hover:bg-[#e0e0e5] text-[#232327] font-bold text-xs py-2.5 px-5 rounded-full transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-[#232327] hover:bg-[#27272b] text-white font-bold text-xs py-2.5 px-6 rounded-full inline-flex items-center gap-2 transition"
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
