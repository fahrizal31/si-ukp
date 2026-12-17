"use client";

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LogOut,
  ArrowRight,
  X,
  ClipboardCheck,
  ShieldCheck,
  Settings,
} from "lucide-react";
import type { EmployeeSession } from "@/lib/api";
import { useDemoSession } from "@/lib/demo-session";
import {
  ROLE_FLOWCHARTS,
  formatRoleLabel,
  type FlowchartRoleKey,
} from "@/lib/mock-data";
import { RoleFlowchart } from "@/components/RoleFlowchart";

interface AppShellProps {
  user?: EmployeeSession;
  children: React.ReactNode;
}

interface QuickHit {
  id: string;
  label: string;
  sublabel: string;
  href: string;
}

interface HeaderUtilityValue {
  renderSearchAndBell: () => React.ReactNode;
}

const HeaderUtilityContext = createContext<HeaderUtilityValue | null>(null);

export function useHeaderUtility() {
  return useContext(HeaderUtilityContext);
}

export function AppShell({ user: propUser, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user: ctxUser,
    activePersonaKey,
    logout,
    notifications,
    vaultDocs,
    welcomeFlowOpen,
    openWelcomeFlow,
    closeWelcomeFlow,
  } = useDemoSession();
  const notifDialogRef = useRef<HTMLDialogElement>(null);
  const flowDialogRef = useRef<HTMLDialogElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const user = propUser ?? ctxUser;

  const flowchartKey: FlowchartRoleKey =
    user.role === "ADMIN_UMPEG"
      ? "ADMIN_UMPEG"
      : user.role === "SUPERADMIN" || user.role === "VERIFIKATOR_BKPSDM"
        ? "SUPERADMIN"
        : user.status_kepegawaian === "PPPK"
          ? "PEGAWAI_PPPK"
          : "PEGAWAI_PNS";
  const flowchartConfig = ROLE_FLOWCHARTS[flowchartKey];

  useEffect(() => {
    const dialog = flowDialogRef.current;
    if (!dialog) return;
    if (welcomeFlowOpen && dialog.isConnected && !dialog.open) {
      dialog.showModal();
    } else if (!welcomeFlowOpen && dialog.open) {
      dialog.close();
    }
  }, [welcomeFlowOpen, activePersonaKey]);

  const myNotifications =
    user.role === "SUPERADMIN"
      ? notifications
      : notifications.filter((n) => n.recipient_nip === user.nip);

  // Exact prototype rail icons & SVG strokes (stroke="#27272b" / currentColor, strokeWidth 1.8)
  const navItems = useMemo<
    {
      id: string;
      href: string;
      label: string;
      isActive: boolean;
      icon: React.ReactNode;
      show: boolean;
    }[]
  >(
    () => [
      {
        id: "home",
        href: "/dashboard",
        label: "Beranda",
        isActive: pathname === "/dashboard",
        icon: (
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="7" height="7" rx="2" />
            <rect x="13" y="4" width="7" height="7" rx="2" />
            <rect x="4" y="13" width="7" height="7" rx="2" />
            <rect x="13" y="13" width="7" height="7" rx="2" />
          </svg>
        ),
        show: true,
      },
      {
        id: "brankas",
        href: "/vault",
        label: "Brankas",
        isActive: pathname === "/vault" || pathname.startsWith("/vault/"),
        icon: (
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 7h6l2 2h10v10H3z" />
          </svg>
        ),
        show: true,
      },
      {
        id: "kp",
        href: "/kp",
        label: "Usul KP",
        isActive: pathname === "/kp" || pathname.startsWith("/kp/"),
        icon: (
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        ),
        show: user.status_kepegawaian === "PNS",
      },
      {
        id: "umpeg",
        href: "/umpeg",
        label: "Verifikasi Umpeg OPD",
        isActive: pathname === "/umpeg",
        icon: <ClipboardCheck className="w-[21px] h-[21px]" strokeWidth={1.8} aria-hidden="true" />,
        show: user.role === "ADMIN_UMPEG",
      },
      {
        id: "bkpsdm",
        href: "/bkpsdm",
        label: "Verifikasi BKPSDM",
        isActive: pathname === "/bkpsdm",
        icon: <ShieldCheck className="w-[21px] h-[21px]" strokeWidth={1.8} aria-hidden="true" />,
        show: user.role === "SUPERADMIN" || user.role === "VERIFIKATOR_BKPSDM",
      },
      {
        id: "admin",
        href: "/admin",
        label: "Pengaturan Sistem",
        isActive: pathname === "/admin",
        icon: <Settings className="w-[21px] h-[21px]" strokeWidth={1.8} aria-hidden="true" />,
        show: user.role === "SUPERADMIN",
      },
    ],
    [pathname, user.role, user.status_kepegawaian]
  );

  const searchHits: QuickHit[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];

    const menuHits: QuickHit[] = [
      { id: "m-brankas", label: "Brankas Dokumen", sublabel: "Menu", href: "/vault" },
      ...(user.status_kepegawaian === "PNS"
        ? [
            { id: "m-kp", label: "Usul Kenaikan Pangkat", sublabel: "Menu", href: "/kp" },
            { id: "m-bts", label: "Perbaikan berkas BKN", sublabel: "Menu", href: "/kp?tab=bts" },
          ]
        : []),
      ...(user.role === "ADMIN_UMPEG"
        ? [{ id: "m-umpeg", label: "Verifikasi Umpeg OPD", sublabel: "Menu", href: "/umpeg" }]
        : []),
      ...(user.role === "SUPERADMIN" || user.role === "VERIFIKATOR_BKPSDM"
        ? [{ id: "m-bkpsdm", label: "Antrean BKPSDM", sublabel: "Menu", href: "/bkpsdm" }]
        : []),
      { id: "m-skp", label: "SKP Tahunan", sublabel: "Menu", href: "/vault?cat=yearly" },
      { id: "m-profil", label: "Profil Pegawai", sublabel: "Menu", href: "/onboarding" },
    ];

    const userDocs =
      user.role === "SUPERADMIN"
        ? vaultDocs
        : vaultDocs.filter((d) => d.owner_nip === user.nip);

    const docHits: QuickHit[] = userDocs.map((d) => ({
      id: `doc-${d.id}`,
      label: d.nama_doc,
      sublabel: d.status_verifikasi === "VERIFIED_OFFICIAL" ? "Sah BKN" : d.status_verifikasi === "VERIFIED_UMPEG" ? "Terverifikasi Umpeg" : d.status_verifikasi === "REJECTED" ? "Perlu Perbaikan" : "Menunggu Verifikasi",
      href: `/vault?q=${encodeURIComponent(d.nama_doc)}`,
    }));

    return [...menuHits, ...docHits]
      .filter((hit) => hit.label.toLowerCase().includes(q))
      .slice(0, 6);
  }, [searchQuery, vaultDocs, user.role, user.nip, user.status_kepegawaian]);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchHits.length > 0) {
      const target = searchHits[0].href;
      setSearchQuery("");
      setSearchFocused(false);
      router.push(target);
      return;
    }
    if (searchQuery.trim()) {
      router.push(`/vault?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchFocused(false);
    }
  }

  const headerUtilityValue = useMemo<HeaderUtilityValue>(
    () => ({
      renderSearchAndBell: () => (
        <div className="flex items-center gap-2.5 sm:gap-3 w-full lg:w-auto justify-end min-w-0">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="relative flex items-center gap-1.5 bg-white rounded-full p-[5px] flex-1 lg:flex-initial lg:w-[clamp(320px,28dvw,460px)] min-w-0"
          >
            <label htmlFor="global-search-input" className="sr-only">
              Cari layanan atau dokumen
            </label>
            <input
              id="global-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => {
                setTimeout(() => setSearchFocused(false), 160);
              }}
              placeholder="Cari layanan atau dokumen"
              className="flex-1 min-w-0 border-0 bg-transparent px-3.5 text-[14px] text-[#232327] placeholder:text-[#5e5e66] outline-none"
            />
            <button
              type="submit"
              className="min-h-[44px] px-[18px] rounded-full bg-[#232327] text-white text-[13px] font-bold hover:brightness-95 transition shrink-0"
            >
              Cari
            </button>

            {searchFocused && searchHits.length > 0 && (
              <div className="absolute left-0 right-0 top-[62px] bg-white rounded-[18px] p-2 shadow-[0_18px_40px_rgba(35,35,39,0.16)] border border-[#e0e0e5] z-30">
                {searchHits.map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchQuery("");
                      setSearchFocused(false);
                      router.push(hit.href);
                    }}
                    className="w-full min-h-[44px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#f1f1f3] flex items-center justify-between gap-3 text-left text-[14px] text-[#232327] transition"
                  >
                    <strong className="truncate">{hit.label}</strong>
                    <span className="text-[12px] text-[#5e5e66] shrink-0">{hit.sublabel}</span>
                  </button>
                ))}
              </div>
            )}
          </form>

          <button
            type="button"
            onClick={() => notifDialogRef.current?.showModal()}
            aria-label={`Notifikasi, ${myNotifications.length} pesan`}
            title="Notifikasi"
            className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#232327] relative shrink-0 hover:brightness-95 transition"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#232327"
              strokeWidth="1.8"
            >
              <path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 20h4" />
            </svg>
            {myNotifications.length > 0 && (
              <span
                className="absolute top-[11px] right-[12px] w-2 h-2 rounded-full bg-[#b3341f]"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      ),
    }),
    [searchQuery, searchFocused, searchHits, myNotifications.length]
  );

  return (
    <HeaderUtilityContext.Provider value={headerUtilityValue}>
      <div className="w-full max-w-[2200px] mx-auto min-h-[100dvh] bg-[#f1f1f3] text-[#232327] px-[max(0.875rem,env(safe-area-inset-left,0px))] pr-[max(0.875rem,env(safe-area-inset-right,0px))] py-[max(0.875rem,env(safe-area-inset-top,0px))] sm:p-[clamp(1.25rem,1.8dvw,2.25rem)] flex flex-col lg:flex-row items-stretch lg:items-start gap-4 sm:gap-5 lg:gap-6">
        {/* 1. Rail Ikon Kiri (Baris Rapi di Ponsel/Tablet -> Rail Vertikal Sticky di Desktop/iMac) */}
        <aside className="w-full lg:w-16 shrink-0 flex flex-col items-stretch lg:items-center gap-3 lg:gap-[22px] lg:sticky lg:top-7">
          <div className="flex items-center justify-between lg:justify-center w-full">
            <Link
              href="/dashboard"
              aria-label="SI-UKP Beranda"
              title="SI-UKP & Brankas ASN"
              className="flex items-center gap-2.5 lg:justify-center shrink-0"
            >
              <svg
                aria-hidden="true"
                width="40"
                height="40"
                viewBox="0 0 44 44"
                fill="none"
                stroke="#27272b"
                strokeWidth="5"
                strokeLinecap="round"
                className="w-9 h-9 lg:w-11 lg:h-11"
              >
                <path d="M10 30l12-9 12 9M10 21l12-9 12 9" />
              </svg>
              <span className="lg:hidden text-[15px] font-bold text-[#232327] tracking-tight">
                SI-UKP
              </span>
            </Link>

            {/* Tombol Keluar untuk Mobile/Tablet (di kanan baris atas rail) */}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar & Ganti Akun"
              title="Keluar & Ganti Akun"
              className="lg:hidden min-h-[44px] px-3.5 rounded-full bg-white flex items-center justify-center gap-1.5 shrink-0 text-[#5e5e66] hover:bg-[#fbdcd5] hover:text-[#8a2413] text-xs font-bold transition"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>

          <nav
            aria-label="Layanan"
            className="w-full lg:w-16 bg-white rounded-full p-1.5 sm:p-2 flex flex-row lg:flex-col items-center justify-evenly lg:justify-start gap-1 sm:gap-2 overflow-x-auto single-row-scroll"
          >
            {navItems
              .filter((item) => item.show)
              .map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  aria-current={item.isActive ? "page" : undefined}
                  className={
                    item.isActive
                      ? "w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 bg-[#f7d530] text-[#232327] transition"
                      : "w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 bg-transparent text-[#3d3d44] hover:bg-[#f1f1f3] transition"
                  }
                >
                  {item.icon}
                </Link>
              ))}

            <button
              type="button"
              onClick={() => openWelcomeFlow()}
              aria-label="Alur pengajuan"
              title="Alur pengajuan"
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 transition ${
                welcomeFlowOpen
                  ? "bg-[#f7d530] text-[#232327]"
                  : "bg-transparent text-[#3d3d44] hover:bg-[#f1f1f3]"
              }`}
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <rect x="4" y="5" width="16" height="15" rx="2" />
                <path d="M8 3v4M16 3v4M4 10h16" />
              </svg>
            </button>

            <Link
              href="/onboarding"
              aria-label="Profil"
              title={`Profil · ${user.nama_lengkap}`}
              aria-current={pathname === "/onboarding" ? "page" : undefined}
              className={
                pathname === "/onboarding"
                  ? "w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 bg-[#f7d530] text-[#232327] transition"
                  : "w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 bg-transparent text-[#3d3d44] hover:bg-[#f1f1f3] transition"
              }
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c1-8 15-8 16 0" />
              </svg>
            </Link>
          </nav>

          {/* Tombol Keluar untuk Desktop/iMac */}
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar & Ganti Akun"
            title="Keluar & Ganti Akun"
            className="hidden lg:flex w-12 h-12 rounded-full bg-white items-center justify-center shrink-0 text-[#5e5e66] hover:bg-[#fbdcd5] hover:text-[#8a2413] transition"
          >
            <LogOut className="w-[19px] h-[19px]" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </aside>

        {/* 2. Kanvas Utama Kanan */}
        <main className="flex-1 min-w-0 w-full cq-workspace flex flex-col">
          {children}
        </main>

        {/* Modal Notifikasi */}
        <dialog
          ref={notifDialogRef}
          aria-labelledby="dlg-notif-title"
          className="rounded-[20px] p-0 w-[min(94dvw,500px)] bg-white shadow-2xl border border-[#e0e0e5]"
        >
          <div className="p-5 border-b border-[#e0e0e5] flex items-center justify-between gap-3">
            <div>
              <h1 id="dlg-notif-title" className="text-base font-bold text-[#232327]">
                Notifikasi · {user.nama_lengkap}
              </h1>
              <p className="text-xs text-[#5e5e66]">Pesan tentang usulan dan berkas Anda</p>
            </div>
            <form method="dialog">
              <button
                type="submit"
                className="bento-btn bg-[#27272b] text-white"
              >
                Tutup
              </button>
            </form>
          </div>

          <div className="p-5 space-y-3 max-h-[60vh] overflow-y-auto">
            {myNotifications.length === 0 ? (
              <div className="rounded-2xl bg-[#f7f7f8] p-6 text-center text-xs text-[#5e5e66]">
                Belum ada notifikasi baru untuk akun Anda.
              </div>
            ) : (
              myNotifications.map((n) => (
                <div key={n.id} className="rounded-2xl bg-[#f7f7f8] border border-[#e0e0e5] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        n.status === "FAILED"
                          ? "bg-[#fbdcd5] text-[#8a2413]"
                          : "bg-[#fff3b8] text-[#6b4a00]"
                      }`}
                    >
                      {n.channel} · {n.status === "FAILED" ? "Gagal Kirim" : "Terkirim"}
                    </span>
                    <span className="text-[11px] text-[#5e5e66] tabular-nums">{n.timestamp}</span>
                  </div>
                  <div className="text-[13px] font-bold text-[#232327]">{n.subject}</div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-[#5e5e66]">{n.recipient_contact}</span>
                    <button
                      type="button"
                      onClick={() => {
                        notifDialogRef.current?.close();
                        router.push(n.target_route);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#232327] underline underline-offset-2"
                    >
                      <span>Buka Halaman</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </dialog>

        {/* Modal Panduan Alur Kerja */}
        <dialog
          ref={flowDialogRef}
          onClose={() => {
            if (welcomeFlowOpen) closeWelcomeFlow();
          }}
          aria-labelledby="dlg-flow-title"
          className="m-auto rounded-[20px] p-0 w-[min(94dvw,1060px)] max-h-[90dvh] bg-white shadow-2xl border border-[#e0e0e5] overflow-hidden"
        >
          <div className="px-6 py-4 bg-white border-b border-[#e0e0e5] flex items-center justify-between gap-4">
            <h2 id="dlg-flow-title" className="text-base font-bold text-[#232327]">
              Alur Pengajuan · {user.nama_lengkap} ({formatRoleLabel(user.role)})
            </h2>
            <button
              type="button"
              onClick={() => closeWelcomeFlow()}
              aria-label="Tutup panduan alur kerja"
              className="w-9 h-9 rounded-full bg-[#f1f1f3] hover:bg-[#27272b] hover:text-white text-[#232327] flex items-center justify-center transition shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5 sm:p-6 overflow-y-auto max-h-[calc(90dvh-132px)]">
            <RoleFlowchart
              config={flowchartConfig}
              variant="modal"
              onStepNavigate={(href) => {
                closeWelcomeFlow();
                router.push(href);
              }}
            />
          </div>

          <div className="px-6 py-3.5 bg-[#f7f7f8] border-t border-[#e0e0e5] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => closeWelcomeFlow()}
              className="bento-btn bg-[#ececef] text-[#232327]"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                closeWelcomeFlow();
                router.push(flowchartConfig.primaryCtaHref);
              }}
              className="bento-btn bg-[#27272b] text-white"
            >
              <span>{flowchartConfig.primaryCtaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </dialog>
      </div>
    </HeaderUtilityContext.Provider>
  );
}
