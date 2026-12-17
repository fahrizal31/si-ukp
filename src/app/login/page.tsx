"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, FolderCheck, BellRing, RotateCcw } from "lucide-react";
import { useDemoSession } from "@/lib/demo-session";
import { DEMO_PERSONAS, ROLE_FLOWCHARTS, type PersonaKey } from "@/lib/mock-data";
import { RoleFlowchart } from "@/components/RoleFlowchart";
import { useToast } from "@/components/ToastRegion";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithNip, loginWithPersona, resetDemoState } = useDemoSession();
  const { pushToast } = useToast();

  const [nip, setNip] = useState("199004122015032001");
  const [password, setPassword] = useState("SiUkp@2026!");
  const [showPassword, setShowPassword] = useState(false);
  const [nipError, setNipError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function validateNip(value: string): string | null {
    const cleaned = value.trim();
    if (!cleaned) return "NIP wajib diisi.";
    if (!/^\d{18}$/.test(cleaned)) return "Format NIP harus 18 digit angka.";
    return null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nipValidation = validateNip(nip);
    setNipError(nipValidation);
    if (nipValidation || !password.trim()) {
      setFormError("Periksa kembali NIP 18 digit dan kata sandi Anda.");
      return;
    }

    setFormError(null);
    const key = loginWithNip(nip);
    const chosen = DEMO_PERSONAS.find((p) => p.key === key) ?? DEMO_PERSONAS[0];
    pushToast("Selamat Datang", `${chosen.user.nama_lengkap} (${chosen.label})`);
    router.push(chosen.defaultRoute);
  }

  function handleQuickPersona(key: PersonaKey) {
    const chosen = DEMO_PERSONAS.find((p) => p.key === key) ?? DEMO_PERSONAS[0];
    loginWithPersona(key);
    pushToast(`Masuk sebagai ${chosen.label}`, chosen.user.nama_lengkap, "info");
    router.push(chosen.defaultRoute);
  }

  return (
    <div className="w-full min-h-[100dvh] bg-white grid grid-cols-1 lg:grid-cols-[clamp(390px,31dvw,500px)_minmax(0,1fr)]">
      {/* Kolom Kiri: Form Masuk + Pilihan Peran Akun di Bawah Tombol Masuk */}
      <section className="bg-white px-[max(1.25rem,env(safe-area-inset-left,0px))] py-7 sm:p-9 2xl:p-11 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[#f1f0f6]">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-[#232327] text-white flex items-center justify-center shadow-sm">
              <svg
                aria-hidden="true"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#f7d530"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 11 12 6 18 11" />
                <polyline points="6 17 12 12 18 17" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-bold text-[#232327]">SI-UKP &amp; Brankas ASN</div>
              <div className="text-xs text-[#5e5e66]">Layanan Kenaikan Pangkat</div>
            </div>
          </div>

          <h1 className="fluid-h1 font-extrabold text-[#232327]">Masuk ke Portal</h1>
          <p className="text-xs sm:text-sm text-[#5e5e66] mt-1">
            Masukkan NIP 18 digit atau pilih peran akun langsung di bawah tombol masuk.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-2xl bg-[#fbdcd5] border border-[#c8503a] px-4 py-3 text-xs font-medium text-[#8a2413]"
              >
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="nip-input" className="block text-xs font-bold text-[#232327] mb-1.5">
                NIP (18 Digit)
              </label>
              <input
                id="nip-input"
                name="nip"
                type="text"
                inputMode="numeric"
                maxLength={18}
                required
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={nipError ? "true" : undefined}
                aria-describedby={nipError ? "nip-err" : undefined}
                placeholder="199004122015032001"
                value={nip}
                onChange={(e) => {
                  setNip(e.target.value);
                  if (nipError) setNipError(null);
                }}
                onBlur={() => setNipError(validateNip(nip))}
                className="w-full rounded-2xl border border-[#d6d6dc] px-4 py-2.5 text-sm text-[#232327] tabular-nums bg-white"
              />
              {nipError && (
                <span id="nip-err" className="mt-1 block text-[11px] text-[#8a2413] font-semibold">
                  {nipError}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="pwd-input" className="block text-xs font-bold text-[#232327] mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="pwd-input"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-[#d6d6dc] px-4 py-2.5 pr-11 text-sm text-[#232327] bg-white"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#5e5e66] hover:text-[#232327]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-5 rounded-full bg-[#232327] text-white text-sm font-bold hover:bg-[#27272b] flex items-center justify-center gap-2 transition shadow-sm"
            >
              <span>Masuk Aplikasi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {/* Pilihan Peran Akun tepat di bawah tombol Masuk */}
          <div className="mt-6 pt-5 border-t border-[#e0e0e5] space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[#232327]">Masuk Cepat Sesuai Peran</h2>
                <p className="text-xs text-[#5e5e66]">
                  Klik kartu di bawah untuk langsung masuk sesuai kewenangan akun.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetDemoState();
                  pushToast("Data dikembalikan ke kondisi awal", undefined, "info");
                }}
                title="Reset data demo ke awal"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#f1f1f3] hover:bg-[#e6e6ea] text-[11px] font-bold text-[#232327] shrink-0 transition"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMO_PERSONAS.map((persona) => (
                <button
                  key={persona.key}
                  type="button"
                  onClick={() => handleQuickPersona(persona.key)}
                  style={{ backgroundColor: persona.pastelBg }}
                  className="text-left rounded-2xl p-3.5 border border-black/5 hover:border-[#232327]/30 hover:brightness-[0.98] transition flex items-center justify-between gap-2 group"
                >
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-extrabold text-[#232327]">
                      {persona.badge}
                    </span>
                    <div className="text-xs sm:text-[13px] font-extrabold text-[#232327] mt-1 leading-tight truncate">
                      {persona.label}
                    </div>
                    <div className="text-[11px] text-[#484554] truncate mt-0.5">
                      {persona.user.nama_lengkap}
                    </div>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-[#232327] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition">
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Kolom Kanan: Full Area Alur / Flowchart Kenaikan Pangkat */}
      <section className="bg-[#f1f1f3] fluid-pad flex flex-col justify-center cq-panel">
        <div className="wide-frame space-y-5 wide-pane-reveal cq-panel">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#f7d530] text-[#232327] text-xs font-bold">
                Panduan Resmi Layanan
              </span>
              <h2 className="fluid-h1 font-extrabold text-[#232327] mt-2">
                {ROLE_FLOWCHARTS.PEGAWAI_PNS.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5e5e66] mt-1 max-w-2xl">
                {ROLE_FLOWCHARTS.PEGAWAI_PNS.subtitle}
              </p>
            </div>
          </div>

          {/* Rantai Pihak Terlibat (Alur Berjenjang Ringkas) */}
          <div className="bg-white rounded-[22px] p-4 border border-[#e0e0e5] grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
            <div className="rounded-2xl bg-[#fbe57a]/65 px-4 py-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#232327] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                1
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#232327]">Pegawai PNS</div>
                <div className="text-[11px] text-[#6b4a00]">Lengkapi Brankas &amp; Ajukan KP</div>
              </div>
            </div>

            <ArrowRight className="hidden md:block w-5 h-5 text-[#5e5e66] shrink-0" aria-hidden="true" />

            <div className="rounded-2xl bg-[#fff3b8]/75 px-4 py-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#232327] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                2
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#232327]">Admin Umpeg OPD</div>
                <div className="text-[11px] text-[#5e5e66]">Periksa Berkas &amp; Surat Pengantar</div>
              </div>
            </div>

            <ArrowRight className="hidden md:block w-5 h-5 text-[#5e5e66] shrink-0" aria-hidden="true" />

            <div className="rounded-2xl bg-[#e6e6ea]/80 px-4 py-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#232327] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                3
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#232327]">BKPSDM &amp; BKN SIASN</div>
                <div className="text-[11px] text-[#27272b]">Verifikasi Lanjut &amp; Terbit SK</div>
              </div>
            </div>
          </div>

          {/* Diagram Flowchart 6 Langkah Berpanah */}
          <div className="rounded-[26px] bg-white border border-[#e0e0e5] p-5 sm:p-6 shadow-2xs">
            <RoleFlowchart config={ROLE_FLOWCHARTS.PEGAWAI_PNS} variant="login" />
          </div>

          {/* Ringkasan Kemudahan & Info Bendahara */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-[20px] bg-white border border-[#e0e0e5] p-4 flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#fff3b8] text-[#232327] flex items-center justify-center shrink-0">
                <FolderCheck className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-[#232327]">
                  Sekali Unggah Pakai Berkali-kali
                </div>
                <p className="text-xs text-[#5e5e66] mt-0.5 leading-relaxed">
                  SK pangkat, ijazah, dan SKP di Brankas terlampir otomatis pada setiap periode KP.
                </p>
              </div>
            </div>

            <div className="rounded-[20px] bg-[#f7f7f8] border border-[#e0e0e5] p-4 flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-white text-[#232327] flex items-center justify-center shrink-0">
                  <BellRing className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#232327]">
                    Pantau Progres &amp; Info Bendahara
                  </div>
                  <p className="text-xs text-[#27272b] mt-0.5">
                    Modul Bendahara Gaji disiapkan untuk tahap pasca-SK terbit.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push("/keuangan")}
                className="px-3.5 py-2 rounded-full bg-white hover:bg-[#f1f1f3] border border-[#d6d6dc] text-[#232327] text-xs font-bold shrink-0 transition"
              >
                Catatan →
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
