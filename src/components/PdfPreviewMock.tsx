"use client";

import React, { useState } from "react";
import { FileText, ZoomIn, ZoomOut, RotateCw } from "lucide-react";

interface PdfPreviewMockProps {
  filename: string;
  docTitle: string;
  subtitle?: string;
  subjectName?: string;
  subjectNip?: string;
  rankLabel?: string;
  opdLabel?: string;
  minHeightClass?: string;
}

export function PdfPreviewMock({
  filename,
  docTitle,
  subtitle = "Pratinjau Dokumen Resmi ASN (PDF.js Viewer)",
  subjectName = "Rina Kusuma, S.Kom",
  subjectNip = "199004122015032001",
  rankLabel = "Penata (III/c)",
  opdLabel = "Dinas Kesehatan",
  minHeightClass = "min-h-[400px]",
}: PdfPreviewMockProps) {
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [page, setPage] = useState(1);

  return (
    <div
      className={`rounded-2xl bg-[#e0e0e5] overflow-hidden flex flex-col border border-[#d6d6dc] shadow-sm ${minHeightClass}`}
    >
      {/* Compact Responsive Dark Toolbar */}
      <div className="bg-[#232327] text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <FileText className="w-4 h-4 text-[#f7d530] shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold truncate">{filename}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(70, z - 15))}
            aria-label="Perkecil pratinjau"
            title="Perkecil"
            className="p-1.5 rounded-full hover:bg-white/10 transition"
          >
            <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span className="text-[11px] font-bold tabular-nums px-1">{zoom}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(130, z + 15))}
            aria-label="Perbesar pratinjau"
            title="Perbesar"
            className="p-1.5 rounded-full hover:bg-white/10 transition"
          >
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span className="w-px h-3.5 bg-white/20 mx-0.5" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            aria-label="Putar halaman 90 derajat"
            title="Putar 90°"
            className="p-1.5 rounded-full hover:bg-white/10 transition"
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => (p === 1 ? 2 : 1))}
            className="ml-1 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-bold transition whitespace-nowrap"
          >
            Hal {page}/2
          </button>
        </div>
      </div>

      {/* Document Canvas Surface */}
      <div className="flex-1 p-3 sm:p-5 2xl:p-7 overflow-auto flex items-start justify-center bg-[#d6d6dc]">
        <div
          style={{ transform: `scale(${zoom / 100}) rotate(${rotation}deg)` }}
          className="w-full max-w-[540px] 2xl:max-w-[680px] bg-white rounded-xl shadow-md p-4 sm:p-6 2xl:p-7 border border-[#d6d6dc] transition-transform duration-200 origin-top space-y-4"
        >
          <div className="flex items-start justify-between border-b-2 border-[#232327] pb-3 gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#5e5e66]">
                Pemerintah Daerah · SI-UKP
              </p>
              <h4 className="text-sm font-extrabold text-[#232327] mt-0.5">{docTitle}</h4>
              <p className="text-[11px] text-[#5e5e66]">{subtitle}</p>
            </div>
          </div>

          {page === 1 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#f1f1f3] space-y-1">
                  <div className="text-[11px] font-bold text-[#232327]">Identitas ASN</div>
                  <div className="break-words">
                    <span className="text-[#5e5e66] block text-[10px]">Nama Lengkap</span>
                    <strong className="text-[#232327]">{subjectName}</strong>
                  </div>
                  <div>
                    <span className="text-[#5e5e66] block text-[10px]">NIP</span>
                    <strong className="tabular-nums text-[#232327]">{subjectNip}</strong>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#f1f1f3] space-y-1">
                  <div className="text-[11px] font-bold text-[#232327]">Unit &amp; Kepangkatan</div>
                  <div>
                    <span className="text-[#5e5e66] block text-[10px]">Golongan</span>
                    <strong className="text-[#232327]">{rankLabel}</strong>
                  </div>
                  <div>
                    <span className="text-[#5e5e66] block text-[10px]">Perangkat Daerah</span>
                    <strong className="text-[#232327]">{opdLabel}</strong>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#e0e0e5] overflow-hidden">
                <div className="bg-[#f1f1f3] px-3 py-2 text-[11px] font-bold text-[#232327] border-b border-[#e0e0e5]">
                  Ringkasan Pemeriksaan Berkas (Halaman 1)
                </div>
                <div className="p-3 space-y-1.5 text-xs text-[#5e5e66]">
                  <div className="flex justify-between gap-2">
                    <span>Keaslian Berkas Digital</span>
                    <strong className="text-[#232327] shrink-0">Valid (Terverifikasi)</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Keterbacaan &amp; Resolusi</span>
                    <strong className="text-[#232327] shrink-0">Jelas &amp; Lengkap</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Format Penamaan BKN</span>
                    <strong className="text-[#232327] shrink-0">Sesuai Standar</strong>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl bg-[#f1f1f3] p-4 space-y-2 text-xs text-[#5e5e66]">
              <div className="font-bold text-[#232327]">Halaman 2 — Lampiran &amp; Tanda Tangan Elektronik</div>
              <p>
                Halaman ini menampilkan stempel tanda tangan elektronik resmi sehingga verifikator dapat memeriksa keabsahan berkas langsung tanpa mengunduh file mentah.
              </p>
              <div className="mt-3 rounded-lg bg-[#f7f7f8] p-3 text-[#232327] font-semibold text-[11px]">
                Tanda Tangan Elektronik (TTE) terdeteksi.
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-[#e0e0e5] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5e5e66]">
            <span>Dokumen arsip resmi kepegawaian</span>
            <span className="font-semibold text-[#232327]">SI-UKP</span>
          </div>
        </div>
      </div>
    </div>
  );
}
