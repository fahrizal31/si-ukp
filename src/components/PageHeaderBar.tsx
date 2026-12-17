"use client";

import React, { useEffect, useRef } from "react";
import { useHeaderUtility } from "@/components/AppShell";

export interface PageTabItem {
  id: string;
  label: string;
  badge?: number | string;
  tone?: "default" | "alert";
  icon?: React.ReactNode;
}

interface PageHeaderBarProps {
  title: string;
  subtitle?: string;
  titleBadge?: React.ReactNode;
  tabs?: PageTabItem[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  tabListLabel?: string;
  actions?: React.ReactNode;
}

/**
 * Header tunggal langsung di atas kanvas #f1f1f3 tanpa pil dekoratif berlebih:
 * Kiri: judul 26px medium (-0.02em) + subjudul 13px #5e5e66
 * Kanan: bilah pencarian kapsul putih + lonceng notifikasi.
 */
export function PageHeaderBar({
  title,
  subtitle,
  tabs,
  activeTab,
  onTabChange,
  tabListLabel = "Pilihan Bagian Halaman",
  actions,
}: PageHeaderBarProps) {
  const headerUtility = useHeaderUtility();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!activeTab) return;
    const activeEl = tabRefs.current[activeTab];
    activeEl?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "smooth",
    });
  }, [activeTab]);

  return (
    <header className="pt-1 pb-4">
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="fluid-h1 font-medium text-[#232327] tracking-[-0.02em] leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[13px] sm:text-sm text-[#5e5e66] mt-1">{subtitle}</p>
            )}
          </div>

          {headerUtility?.renderSearchAndBell()}
        </div>

        {(tabs?.length || actions) && (
          <div className="flex flex-wrap items-center justify-between gap-2 max-w-full min-w-0 pt-0.5">
            {tabs && tabs.length > 0 && onTabChange && (
              <div
                role="tablist"
                aria-label={tabListLabel}
                className="single-row-scroll inline-flex items-center gap-2 max-w-full flex-nowrap scroll-px-2 py-0.5"
              >
                {tabs.map((tab) => {
                  const isSelected = activeTab === tab.id;
                  const labelText =
                    tab.badge !== undefined ? `${tab.label} (${tab.badge})` : tab.label;

                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[tab.id] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => onTabChange(tab.id)}
                      className={`bento-btn border whitespace-nowrap shrink-0 ${
                        isSelected
                          ? "bg-[#27272b] border-[#27272b] text-white"
                          : "bg-white border-[#d6d6dc] text-[#232327]"
                      }`}
                    >
                      <span>{labelText}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        )}
      </div>
    </header>
  );
}
