"use client";

import React from "react";
import type { KpProposalItem } from "@/lib/mock-data";
import { analyzeProposalForVerificator } from "@/lib/vault-legal-catalog";

interface ProposalIntentSummaryCardProps {
  proposal: KpProposalItem;
}

/** Menampilkan ringkasan maksud pengajuan pegawai beserta hasil cek syarat otomatis untuk pemeriksa Umpeg & BKPSDM. */
export function ProposalIntentSummaryCard({ proposal }: ProposalIntentSummaryCardProps) {
  const summary = analyzeProposalForVerificator(proposal);

  return (
    <div className="rounded-xl bg-[#f1f1f3] border border-[#e0e0e5] p-3.5 space-y-2 text-xs">
      <div className="text-[#232327] leading-relaxed">
        <strong>Maksud Pengajuan:</strong> {proposal.nama_lengkap} mengajukan{" "}
        <strong>{summary.intentTitle}</strong> dari Gol.{" "}
        <strong>{proposal.golongan_asal}</strong> ke{" "}
        <strong>{proposal.golongan_tujuan}</strong> untuk periode{" "}
        <strong>{proposal.periode_label}</strong>.
      </div>

      {proposal.catatan_pemohon && (
        <div className="rounded-lg bg-white px-3 py-2 border border-[#d6d6dc] text-[#5e5e66]">
          <strong>Catatan Pemohon:</strong> {proposal.catatan_pemohon}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
            summary.durationOk
              ? "bg-[#e6e6ea] text-[#232327]"
              : "bg-[#fbdcd5] text-[#8a2413]"
          }`}
        >
          Masa Pangkat: {summary.durationText} (
          {summary.durationOk
            ? `Memenuhi min. ${summary.requiredMonths / 12} thn`
            : `Kurang dari ${summary.requiredMonths / 12} thn`}
          )
        </span>

        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
            summary.eduOk
              ? "bg-[#fff3b8] text-[#232327]"
              : "bg-[#fbdcd5] text-[#8a2413]"
          }`}
        >
          {summary.eduDetail}
        </span>

        <span className="px-2.5 py-1 rounded-full bg-white border border-[#d6d6dc] text-[11px] font-bold text-[#232327]">
          Berkas: {summary.validDocs}/{summary.totalDocs} Valid
        </span>
      </div>
    </div>
  );
}
