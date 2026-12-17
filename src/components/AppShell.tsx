"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  FolderOpen,
  FilePlus2,
  ClipboardCheck,
  ShieldCheck,
  Settings,
  LogOut,
  Bell,
  RotateCcw,
  ArrowRight,
  ChevronDown,
  GitMerge,
  X,
} from "lucide-react";
import type { EmployeeSession } from "@/lib/api";
import { useDemoSession } from "@/lib/demo-session";
import {
  DEMO_PERSONAS,
  ROLE_FLOWCHARTS,
  formatRoleLabel,
  getPersonInitials,
  type FlowchartRoleKey,
  type PersonaKey,
} from "@/lib/mock-data";
import { RoleFlowchart } from "@/components/RoleFlowchart";
import { useToast } from "@/components/ToastRegion";

interface AppShellProps {
  user?: EmployeeSession;
  children: React.ReactNode;
}

export function AppShell({ user: propUser, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    ready,
    user: ctxUser,
    activePersonaKey,
    switchPersona,
    logout,
    notifications,
    resetDemoState,
    welcomeFlowOpen,
    openWelcomeFlow,
    closeWelcomeFlow,
  } = useDemoSession();
  const { pushToast } = useToast();
  const notifDialogRef = useRef<HTMLDialogElement>(null);
  const flowDialogRef = useRef<HTMLDialogElement>(null);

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

  // Privacy: Non-Superadmin only sees notifications addressed to them (or their OPD queue)
  const myNotifications =
    user.role === "SUPERADMIN"
      ? notifications
      : notifications.filter((n) => n.recipient_nip === user.nip);

  const navItems: {
    href: string;
    shortLabel: string;
    label: string;
    icon: React.ReactNode;
    show: boolean;
  }[] = [
      { href: "/dashboard", shortLabel: "Beranda", label: "Beranda", icon: <Home className="w-5 h-5" />, show: true },
      { href: "/vault", shortLabel: "Brankas", label: "Brankas Dokumen ASN", icon: <FolderOpen className="w-5 h-5" />, show: true },
      {
        href: "/kp",
        shortLabel: "Usul KP",
        label: "Usul Kenaikan Pangkat (Khusus PNS)",
        icon: <FilePlus2 className="w-5 h-5" />,
        show: user.status_kepegawaian === "PNS",
      },
      {
        href: "/umpeg",
        shortLabel: "Umpeg",
        label: "Verifikasi Kepegawaian OPD",
        icon: <ClipboardCheck className="w-5 h-5" />,
        show: user.role === "ADMIN_UMPEG",
      },
      {
        href: "/bkpsdm",
        shortLabel: "BKPSDM",
        label: "Verifikasi Kepangkatan BKPSDM",
        icon: <ShieldCheck className="w-5 h-5" />,
        show: user.role === "SUPERADMIN" || user.role === "VERIFIKATOR_BKPSDM",
      },
      {
        href: "/admin",
        shortLabel: "Admin",
        label: "Pengaturan Sistem & Audit",
        icon: <Settings className="w-5 h-5" />,
        show: user.role === "SUPERADMIN",
      },
    ];

  function handleRoleChange(key: PersonaKey) {
    const chosen = DEMO_PERSONAS.find((p) => p.key === key) ?? DEMO_PERSONAS[0];
    switchPersona(key);
    pushToast(chosen.label, `Beralih ke halaman ${formatRoleLabel(chosen.user.role)}.`, "info");
    router.push(chosen.defaultRoute);
  }

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <div className="w-full min-h-[100dvh] bg-white grid grid-cols-1 lg:grid-cols-[100px_minmax(0,1fr)] 2xl:grid-cols-[112px_minmax(0,1fr)]">
      {/* 1. Responsive Floating Dark Pill Sidebar (Mobile Top Dock -> Desktop/iMac Sticky Rail) */}
      <aside className="bg-white px-[max(0.875rem,env(safe-area-inset-left,0px))] pr-[max(0.875rem,env(safe-area-inset-right,0px))] pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-3 lg:py-5 lg:px-3 flex flex-col lg:items-center justify-between gap-3 lg:gap-4 border-b lg:border-b-0 lg:border-r border-[#f0eff5] lg:sticky lg:top-0 lg:h-[100dvh]">
        <div className="flex items-center justify-between lg:justify-center gap-3 lg:flex-col shrink-0">
          <div className="flex items-center gap-2.5 lg:flex-col">
            <Link
              href="/dashboard"
              aria-label="Beranda SI-UKP & Brankas ASN"
              className="w-11 h-11 lg:w-12 lg:h-12 rounded-2xl bg-[#1e1b29] text-white flex items-center justify-center shadow-md hover:scale-105 transition shrink-0"
            >
              <svg aria-hidden="true" className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"
                  fill="#ffffff"
                />
                <circle cx="17.5" cy="7.5" r="2.5" fill="#f8cdd4" />
                <rect x="7" y="11" width="10" height="1.8" rx="0.9" fill="#1e1b29" />
                <rect x="7" y="14.2" width="6.5" height="1.8" rx="0.9" fill="#7b7889" />
              </svg>
            </Link>
            <div className="lg:hidden">
              <span className="font-extrabold text-sm text-[#1e1b29] block leading-tight">SI-UKP Vault</span>
              <span className="text-[11px] text-[#575468] block leading-tight">Layanan Kenaikan Pangkat</span>
            </div>
          </div>
          <span className="lg:hidden px-2.5 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-[11px] font-bold">
            {formatRoleLabel(user.role)}
          </span>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="w-full lg:w-auto bg-[#1e1b29] text-white rounded-2xl lg:rounded-[28px] p-1.5 lg:px-2 lg:py-3 grid grid-cols-3 sm:flex sm:flex-wrap sm:justify-center lg:flex-col lg:items-center gap-1 lg:gap-1.5 lg:overflow-x-hidden lg:overflow-y-auto shadow-lg"
        >
          {navItems
            .filter((item) => item.show)
            .map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "w-full sm:w-16 lg:w-14 min-h-[48px] py-1.5 px-1 rounded-xl lg:rounded-2xl flex flex-col items-center justify-center gap-1 shrink-0 bg-[#f8cdd4] text-[#1e1b29] shadow-sm transition"
                      : "w-full sm:w-16 lg:w-14 min-h-[48px] py-1.5 px-1 rounded-xl lg:rounded-2xl flex flex-col items-center justify-center gap-1 shrink-0 text-white/90 hover:text-[#f8cdd4] hover:bg-white/10 transition"
                  }
                >
                  {item.icon}
                  <span className="text-[10px] font-bold leading-none tracking-tight text-center">
                    {item.shortLabel}
                  </span>
                </Link>
              );
            })}

          <div className="hidden lg:block w-8 h-px bg-white/15 my-1" aria-hidden="true" />

          <button
            type="button"
            onClick={() => notifDialogRef.current?.showModal()}
            aria-label={`Lihat Notifikasi (${myNotifications.length})`}
            title="Kotak Notifikasi Anda"
            className="w-full sm:w-16 lg:w-14 min-h-[48px] py-1.5 px-1 rounded-xl lg:rounded-2xl flex flex-col items-center justify-center gap-1 text-white/90 hover:text-[#f8cdd4] hover:bg-white/10 shrink-0 relative transition"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            <span className="text-[10px] font-bold leading-none">Notif</span>
            {myNotifications.length > 0 && (
              <span
                className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-[#f8cdd4]"
                aria-hidden="true"
              />
            )}
          </button>

          <Link
            href="/onboarding"
            aria-label={`Profil Saya (${user.nama_lengkap})`}
            title={`Profil & Gatekeeper (${user.nama_lengkap})`}
            aria-current={pathname === "/onboarding" ? "page" : undefined}
            className={`w-full sm:w-16 lg:w-14 min-h-[48px] py-1.5 px-1 rounded-xl lg:rounded-2xl flex flex-col items-center justify-center gap-1 shrink-0 transition ${
              pathname === "/onboarding" ? "bg-[#f8cdd4] text-[#1e1b29]" : "text-white/90 hover:bg-white/10"
            }`}
          >
            <span className="w-6 h-6 lg:w-7 lg:h-7 rounded-full bg-[#f8cdd4] text-[#1e1b29] font-extrabold text-[11px] flex items-center justify-center border border-white">
              {getPersonInitials(user.nama_lengkap)}
            </span>
            <span className="text-[10px] font-bold leading-none">Profil</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar Aplikasi"
            title="Keluar Aplikasi"
            className="w-full sm:w-16 lg:w-14 min-h-[48px] py-1.5 px-1 rounded-xl lg:rounded-2xl flex flex-col items-center justify-center gap-1 text-white/80 hover:text-[#f8cdd4] hover:bg-white/10 shrink-0 transition"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span className="text-[10px] font-bold leading-none">Keluar</span>
          </button>
        </nav>

        <div className="hidden lg:block text-[11px] text-[#7b7889] font-semibold">SI-UKP v2.1</div>
      </aside>

      {/* Main Content + Clean Role Preview Bar */}
      <main className="min-w-0 flex flex-col cq-workspace">
        <div className="bg-[#f9f9fc] border-b border-[#ecebf2] px-4 sm:px-6 lg:px-7 2xl:px-9 py-2.5">
          <div className="wide-frame flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="hidden lg:inline-block px-3 py-1 rounded-full bg-[#ebe1fc] text-[#1e192c] text-[11px] font-bold">
                {formatRoleLabel(user.role)}
              </span>
              <span className="text-xs sm:text-sm text-[#4b4858] truncate">
                <strong className="text-[#1e1b29]">{ready ? user.nama_lengkap : "Memuat..."}</strong> ·{" "}
                {user.nama_opd}
              </span>
            </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="rbac-persona-select" className="text-xs font-medium text-[#69657a]">
              Lihat sebagai
            </label>
            <div className="relative">
              <select
                id="rbac-persona-select"
                name="rbac_persona"
                value={activePersonaKey}
                onChange={(e) => handleRoleChange(e.target.value as PersonaKey)}
                className="appearance-none rounded-full border border-[#dfdde8] bg-white pl-3.5 pr-8 py-1.5 text-xs font-bold text-[#1e1b29] cursor-pointer shadow-2xs"
              >
                {DEMO_PERSONAS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#7b7889] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={() => openWelcomeFlow()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f5effb] border border-[#dfc8f6] hover:bg-[#eadcf8] text-xs font-bold text-[#1e1b29] transition"
            >
              <GitMerge className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Alur Kerja</span>
            </button>

            <button
              type="button"
              onClick={() => {
                resetDemoState();
                pushToast("Data direset", undefined, "info");
              }}
              title="Kembalikan data ke kondisi awal"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#dfdde8] hover:bg-[#f3f3f6] text-xs font-semibold text-[#1e1b29] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">{children}</div>
      </main>

      {/* Scoped Notification Modal */}
      <dialog
        ref={notifDialogRef}
        aria-labelledby="dlg-notif-title"
        className="rounded-[24px] p-0 w-[min(94dvw,480px)] bg-white shadow-2xl border border-[#ecebf2]"
      >
        <div className="p-5 border-b border-[#efeff4] flex items-center justify-between">
          <div>
            <h1 id="dlg-notif-title" className="text-base font-extrabold text-[#1e1b29]">
              Notifikasi untuk {user.nama_lengkap}
            </h1>
            <p className="text-xs text-[#7b7889]">Hanya menampilkan pemberitahuan sesuai hak akses Anda</p>
          </div>
          <form method="dialog">
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full bg-[#1e1b29] text-white text-xs font-bold"
            >
              Tutup
            </button>
          </form>
        </div>

        <div className="p-5 space-y-3 max-h-[60vh] overflow-y-auto">
          {myNotifications.length === 0 ? (
            <div className="rounded-2xl bg-[#f6f6f9] p-6 text-center text-xs text-[#7b7889]">
              Belum ada notifikasi baru untuk akun Anda.
            </div>
          ) : (
            myNotifications.map((n) => (
              <div key={n.id} className="rounded-2xl bg-[#f6f6f9] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${n.status === "FAILED"
                      ? "bg-[#ffe6eb] text-[#6b1027]"
                      : "bg-[#ebe1fc] text-[#1e1b29]"
                      }`}
                  >
                    {n.channel} • {n.status === "FAILED" ? "Gagal Kirim" : "Terkirim"}
                  </span>
                  <span className="text-[11px] text-[#7b7889]">{n.timestamp}</span>
                </div>
                <div className="text-xs font-bold text-[#1e1b29]">{n.subject}</div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-[#7b7889]">{n.recipient_contact}</span>
                  <button
                    type="button"
                    onClick={() => {
                      notifDialogRef.current?.close();
                      router.push(n.target_route);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1e1b29] underline underline-offset-2"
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

      {/* Role Workflow / Flowchart Popup Modal */}
      <dialog
        ref={flowDialogRef}
        onClose={() => {
          if (welcomeFlowOpen) closeWelcomeFlow();
        }}
        aria-labelledby="dlg-flow-title"
        className="m-auto rounded-[28px] p-0 w-[min(94dvw,1060px)] max-h-[90dvh] bg-white shadow-2xl border border-[#ecebf2] overflow-hidden backdrop:bg-[#1e1b29]/45 backdrop:backdrop-blur-[2px]"
      >
        <div className="px-6 py-4 bg-white border-b border-[#ecebf2] flex items-center justify-between gap-4">
          <div>
            <h2 id="dlg-flow-title" className="text-base font-extrabold text-[#1e1b29]">
              {user.nama_lengkap} · {formatRoleLabel(user.role)}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => closeWelcomeFlow()}
            aria-label="Tutup panduan alur kerja"
            className="w-8 h-8 rounded-full bg-[#f7f7fa] hover:bg-[#1e1b29] hover:text-white text-[#1e1b29] flex items-center justify-center transition shrink-0"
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

        <div className="px-6 py-3.5 bg-[#f9f9fc] border-t border-[#ecebf2] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => closeWelcomeFlow()}
            className="px-4 py-2 rounded-full bg-white border border-[#dfdde8] hover:bg-[#f3f3f6] text-xs font-semibold text-[#1e1b29] transition"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              closeWelcomeFlow();
              router.push(flowchartConfig.primaryCtaHref);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#1e1b29] hover:bg-[#312d42] text-white text-xs font-bold transition"
          >
            <span>{flowchartConfig.primaryCtaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </dialog>
    </div>
  );
}
