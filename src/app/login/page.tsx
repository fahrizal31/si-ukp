"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, FolderCheck, BellRing } from "lucide-react";
import { useDemoSession } from "@/lib/demo-session";
import { DEMO_PERSONAS, ROLE_FLOWCHARTS, type PersonaKey } from "@/lib/mock-data";
import { RoleFlowchart } from "@/components/RoleFlowchart";
import { useToast } from "@/components/ToastRegion";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithNip, loginWithPersona } = useDemoSession();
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
            <div className="w-11 h-11 rounded-2xl bg-[#1e1b29] text-white flex items-center justify-center shadow-sm">
              <svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"
                  fill="#ffffff"
                />
                <circle cx="17.5" cy="7.5" r="2.5" fill="#f8cdd4" />
                <rect x="7" y="11" width="10" height="1.8" rx="0.9" fill="#1e1b29" />
                <rect x="7" y="14.2" width="6.5" height="1.8" rx="0.9" fill="#7b7889" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#1e1b29]">SI-UKP &amp; Brankas ASN</div>
              <div className="text-xs text-[#575468]">Layanan Kenaikan Pangkat</div>
            </div>
          </div>

          <h1 className="fluid-h1 font-extrabold text-[#1e1b29]">Masuk ke Portal</h1>
          <p className="text-xs sm:text-sm text-[#575468] mt-1">
            Masukkan NIP 18 digit atau pilih peran akun langsung di bawah tombol masuk.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-2xl bg-[#ffe6eb] border border-[#f5b4c1] px-4 py-3 text-xs font-medium text-[#6b1027]"
              >
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="nip-input" className="block text-xs font-bold text-[#1e1b29] mb-1.5">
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
                className="w-full rounded-2xl border border-[#dfdde8] px-4 py-2.5 text-sm text-[#1e1b29] tabular-nums bg-white"
              />
              {nipError && (
                <span id="nip-err" className="mt-1 block text-[11px] text-[#93000a] font-semibold">
                  {nipError}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="pwd-input" className="block text-xs font-bold text-[#1e1b29] mb-1.5">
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
                  className="w-full rounded-2xl border border-[#dfdde8] px-4 py-2.5 pr-11 text-sm text-[#1e1b29] bg-white"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#575468] hover:text-[#1e1b29]"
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
              className="w-full py-3 px-5 rounded-full bg-[#1e1b29] text-white text-sm font-bold hover:bg-[#312d42] flex items-center justify-center gap-2 transition shadow-sm"
            >
              <span>Masuk Aplikasi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {/* Pilihan Peran Akun tepat di bawah tombol Masuk */}
          <div className="mt-6 pt-5 border-t border-[#ecebf2] space-y-3">
            <div>
              <h2 className="text-sm font-extrabold text-[#1e1b29]">Masuk Cepat Sesuai Peran</h2>
              <p className="text-xs text-[#575468]">
                Klik kartu di bawah untuk langsung masuk sesuai kewenangan akun.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMO_PERSONAS.map((persona) => (
                <button
                  key={persona.key}
                  type="button"
                  onClick={() => handleQuickPersona(persona.key)}
                  style={{ backgroundColor: persona.pastelBg }}
                  className="text-left rounded-2xl p-3.5 border border-black/5 hover:border-[#1e1b29]/30 hover:brightness-[0.98] transition flex items-center justify-between gap-2 group"
                >
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-extrabold text-[#1e1b29]">
                      {persona.badge}
                    </span>
                    <div className="text-xs sm:text-[13px] font-extrabold text-[#1e1b29] mt-1 leading-tight truncate">
                      {persona.label}
                    </div>
                    <div className="text-[11px] text-[#484554] truncate mt-0.5">
                      {persona.user.nama_lengkap}
                    </div>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-[#1e1b29] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition">
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Kolom Kanan: Full Area Alur / Flowchart Kenaikan Pangkat */}
      <section className="bg-[#f6f6f9] fluid-pad flex flex-col justify-center cq-panel">
        <div className="wide-frame space-y-5 wide-pane-reveal cq-panel">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-xs font-extrabold">
                Panduan Resmi Layanan
              </span>
              <h2 className="fluid-h1 font-extrabold text-[#1e1b29] mt-2">
                {ROLE_FLOWCHARTS.PEGAWAI_PNS.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#4b4858] mt-1 max-w-2xl">
                {ROLE_FLOWCHARTS.PEGAWAI_PNS.subtitle}
              </p>
            </div>
          </div>

          {/* Rantai Pihak Terlibat (Alur Berjenjang Ringkas) */}
          <div className="bg-white rounded-[22px] p-4 border border-[#e7e6ee] grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
            <div className="rounded-2xl bg-[#ffd4db]/65 px-4 py-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#1e1b29] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                1
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#1e1b29]">Pegawai PNS</div>
                <div className="text-[11px] text-[#5d3f44]">Lengkapi Brankas &amp; Ajukan KP</div>
              </div>
            </div>

            <ArrowRight className="hidden md:block w-5 h-5 text-[#575468] shrink-0" aria-hidden="true" />

            <div className="rounded-2xl bg-[#ebe1fc]/75 px-4 py-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#1e1b29] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                2
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#1e1b29]">Admin Umpeg OPD</div>
                <div className="text-[11px] text-[#4a4359]">Periksa Berkas &amp; Surat Pengantar</div>
              </div>
            </div>

            <ArrowRight className="hidden md:block w-5 h-5 text-[#575468] shrink-0" aria-hidden="true" />

            <div className="rounded-2xl bg-[#d7eff5]/80 px-4 py-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#1e1b29] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                3
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#1e1b29]">BKPSDM &amp; BKN SIASN</div>
                <div className="text-[11px] text-[#22505a]">Verifikasi Lanjut &amp; Terbit SK</div>
              </div>
            </div>
          </div>

          {/* Diagram Flowchart 6 Langkah Berpanah */}
          <div className="rounded-[26px] bg-white border border-[#e7e6ee] p-5 sm:p-6 shadow-2xs">
            <RoleFlowchart config={ROLE_FLOWCHARTS.PEGAWAI_PNS} variant="login" />
          </div>

          {/* Ringkasan Kemudahan & Info Bendahara */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-[20px] bg-white border border-[#e7e6ee] p-4 flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#ebe1fc] text-[#1e1b29] flex items-center justify-center shrink-0">
                <FolderCheck className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-[#1e1b29]">
                  Sekali Unggah Pakai Berkali-kali
                </div>
                <p className="text-xs text-[#575468] mt-0.5 leading-relaxed">
                  SK pangkat, ijazah, dan SKP di Brankas terlampir otomatis pada setiap periode KP.
                </p>
              </div>
            </div>

            <div className="rounded-[20px] bg-[#eaf6f8] border border-[#cde6ec] p-4 flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-white text-[#1e1b29] flex items-center justify-center shrink-0">
                  <BellRing className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#1e1b29]">
                    Pantau Progres &amp; Info Bendahara
                  </div>
                  <p className="text-xs text-[#22505a] mt-0.5">
                    Modul Bendahara Gaji disiapkan untuk tahap pasca-SK terbit.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push("/keuangan")}
                className="px-3.5 py-2 rounded-full bg-white hover:bg-[#f6f6f9] border border-[#b9dce4] text-[#1e1b29] text-xs font-bold shrink-0 transition"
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
