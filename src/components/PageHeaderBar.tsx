"use client";

import React, { useEffect, useRef } from "react";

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
 * Header halaman terpadu dengan pemilih mode satu baris yang tegas dan mudah dibaca,
 * menggantikan tab garis bawah sempit agar tidak pernah terlipat ke dua baris.
 */
export function PageHeaderBar({
  title,
  subtitle,
  titleBadge,
  tabs,
  activeTab,
  onTabChange,
  tabListLabel = "Pilihan Bagian Halaman",
  actions,
}: PageHeaderBarProps) {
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
    <header className="bg-white border-b border-[#ecebf2] px-4 sm:px-6 lg:px-7 2xl:px-9 py-3.5 sm:py-4">
      <div className="wide-frame flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="fluid-h1 font-extrabold text-[#1e1b29]">{title}</h1>
            {titleBadge}
          </div>
          {subtitle && <p className="text-xs sm:text-sm text-[#575468] mt-0.5 max-w-3xl">{subtitle}</p>}
        </div>

        {(tabs?.length || actions) && (
          <div className="flex flex-wrap items-center gap-3 max-w-full min-w-0">
            {tabs && tabs.length > 0 && onTabChange && (
              <div
                role="tablist"
                aria-label={tabListLabel}
                className="single-row-scroll bg-[#f6f6f9] p-1.5 rounded-2xl border border-[#ecebf2] inline-flex items-center gap-1.5 max-w-full flex-nowrap scroll-px-3"
              >
                {tabs.map((tab) => {
                  const isSelected = activeTab === tab.id;
                  const isAlert = tab.tone === "alert";

                  const btnClass = isSelected
                    ? isAlert
                      ? "bg-[#93000a] text-white shadow-sm"
                      : "bg-[#1e1b29] text-white shadow-sm"
                    : isAlert
                      ? "text-[#93000a] hover:bg-[#ffe6eb]"
                      : "text-[#3b3847] hover:bg-white hover:text-[#1e1b29]";

                  const badgeClass = isSelected
                    ? isAlert
                      ? "bg-white/20 text-white"
                      : "bg-[#f8cdd4] text-[#1e1b29]"
                    : isAlert
                      ? "bg-[#ffe6eb] text-[#93000a]"
                      : "bg-white text-[#1e1b29] border border-[#e3e2eb]";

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
                      className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-[13px] sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition ${btnClass}`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                      {tab.badge !== undefined && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-extrabold leading-none tabular-nums ${badgeClass}`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
