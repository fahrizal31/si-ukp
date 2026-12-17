import type { EmployeeSession, MasterEducationLevel, MasterRank } from "@/lib/api";
import { MASTER_RANKS, type KpProposalItem, type VaultDocumentItem } from "@/lib/mock-data";

export interface VaultLegalBasisItem {
  id: string;
  regulasi: string;
  tentang: string;
  cakupanDokumen: string;
}

export interface VaultLegalSlotTemplate {
  slotId: string;
  kode_doc: string;
  nama_doc: string;
  category_id: VaultDocumentItem["category_id"];
  category_label: string;
  storage_behavior: VaultDocumentItem["storage_behavior"];
  defaultYearOrTmt: string;
  dasarHukum: string;
  jalurTerkait: string;
  placeholderNote: string;
  rankCode?: string;
  isCoreMandatory?: boolean;
  isRankStep?: boolean;
}

/** Ringkasan payung hukum resmi penyusunan seluruh tempat unggah Brankas Dokumen ASN (PNS). */
export const VAULT_LEGAL_BASIS: VaultLegalBasisItem[] = [
  {
    id: "uu-20-2023",
    regulasi: "UU No. 20 Tahun 2023",
    tentang: "Aparatur Sipil Negara (ASN)",
    cakupanDokumen: "Arsip digital PNS & PPPK terpadu (SK Pengangkatan, riwayat karier, jabatan, kinerja).",
  },
  {
    id: "pp-11-2017",
    regulasi: "PP No. 11 Tahun 2017 jo. PP No. 17 Tahun 2020",
    tentang: "Manajemen Pegawai Negeri Sipil",
    cakupanDokumen: "Jenjang kepangkatan lengkap Golongan I/a s.d. IV/e, CPNS/PNS, Pelantikan, SPMT, Diklatpim, STLUD, DPCP.",
  },
  {
    id: "perbkn-kp",
    regulasi: "Peraturan BKN No. 4 Tahun 2023, No. 2 & 4 Tahun 2025",
    tentang: "Periodisasi Kenaikan Pangkat PNS (12 Periode)",
    cakupanDokumen: "Kelengkapan jalur Reguler, Struktural, Fungsional, Penyesuaian Ijazah, Tugas Belajar, Pengabdian & bebas hukdis.",
  },
  {
    id: "permenpan-1-2023",
    regulasi: "PermenPAN-RB No. 1 Tahun 2023 & PerBKN No. 3 Tahun 2023",
    tentang: "Jabatan Fungsional & PAK Konversi",
    cakupanDokumen: "SK Pengangkatan JF, PAK Konversi/Integrasi, Sertifikat Uji Kompetensi & Peta Jabatan.",
  },
  {
    id: "perm-6-2022",
    regulasi: "PP No. 30 Tahun 2019 & PermenPAN-RB No. 6 Tahun 2022",
    tentang: "Pengelolaan Kinerja Pegawai ASN",
    cakupanDokumen: "Dokumen SKP e-Kinerja BKN PDF asli ber-TTE (minimal 2 tahun terakhir bernilai Baik).",
  },
  {
    id: "se-menpan-28-2021",
    regulasi: "SE MenPAN-RB No. 28 Tahun 2021 & PP No. 12 Tahun 2002",
    tentang: "Pengembangan Kompetensi, Ujian Dinas & Pencantuman Gelar",
    cakupanDokumen: "Ijazah berjenjang, Izin/Tugas Belajar, Akreditasi Prodi, STL Ujian PI, STLUD Tk. I/II, Pencantuman Gelar BKN.",
  },
];

/** Payung hukum khusus penyusunan kategori Brankas Dokumen PPPK (non-Kenaikan Pangkat PNS). */
export const PPPK_LEGAL_BASIS: VaultLegalBasisItem[] = [
  {
    id: "pppk-uu-20-2023",
    regulasi: "UU No. 20 Tahun 2023 & PP No. 49 Tahun 2018",
    tentang: "Manajemen Pegawai Pemerintah dengan Perjanjian Kerja (PPPK)",
    cakupanDokumen: "SK Pengangkatan, Naskah Perjanjian Kerja (PK), serta evaluasi perpanjangan masa hubungan kerja PPPK.",
  },
  {
    id: "pppk-perbkn-1-2019",
    regulasi: "Peraturan BKN No. 1 Tahun 2019 jo. No. 18 Tahun 2020",
    tentang: "Petunjuk Teknis Pengadaan & SPMT PPPK",
    cakupanDokumen: "NI PPPK, SPMT, Kartu ASN Virtual, dan verifikasi ijazah pengangkatan awal.",
  },
  {
    id: "pppk-kgb-7-2023",
    regulasi: "PermenPAN-RB No. 7 Tahun 2023",
    tentang: "Kenaikan Gaji Berkala (KGB) & Kenaikan Gaji Istimewa PPPK",
    cakupanDokumen: "Arsip SK KGB berkala serta syarat evaluasi kinerja kontrak sebagai dasar penyesuaian penghasilan PPPK.",
  },
  {
    id: "pppk-perlan-15-2020",
    regulasi: "Peraturan LAN No. 15 Tahun 2020 & UU Profesi",
    tentang: "Pengembangan Kompetensi & Orientasi PPPK",
    cakupanDokumen: "Sertifikat Orientasi PPPK, uji kompetensi teknis, serta STR/SIP Nakes atau Sertifikat Pendidik Guru.",
  },
  {
    id: "pppk-skp-6-2022",
    regulasi: "PermenPAN-RB No. 6 Tahun 2022",
    tentang: "Pengelolaan Kinerja Pegawai ASN (SKP PPPK)",
    cakupanDokumen: "Evaluasi SKP e-Kinerja PPPK tahunan PDF ber-TTE sebagai dasar KGB dan perpanjangan kontrak.",
  },
];

export interface VaultCategoryConfig {
  id: VaultDocumentItem["category_id"];
  tabLabel: string;
  fullLabel: string;
  subPickerTitle: string;
}

export function getVaultCategoryConfigs(
  statusKepegawaian?: string,
): VaultCategoryConfig[] {
  if (statusKepegawaian === "PPPK") {
    return [
      {
        id: "single",
        tabLabel: "SK & Kontrak",
        fullLabel: "SK & Perjanjian Kerja",
        subPickerTitle: "Pilih Dokumen Dasar & Perjanjian Kerja PPPK",
      },
      {
        id: "chrono",
        tabLabel: "Kontrak & KGB",
        fullLabel: "Perpanjangan Kontrak & Gaji (KGB)",
        subPickerTitle: "Pilih Dokumen Perpanjangan Kontrak atau KGB PPPK",
      },
      {
        id: "jabatan",
        tabLabel: "Tugas & Profesi",
        fullLabel: "Tugas, Orientasi & Profesi",
        subPickerTitle: "Pilih Dokumen SPMT, Orientasi, atau Izin Profesi PPPK",
      },
      {
        id: "pendidikan",
        tabLabel: "Ijazah & Gelar",
        fullLabel: "Ijazah & Kualifikasi",
        subPickerTitle: "Pilih Dokumen Pendidikan & Akreditasi PPPK",
      },
      {
        id: "yearly",
        tabLabel: "Evaluasi Kinerja",
        fullLabel: "Evaluasi Kinerja (SKP)",
        subPickerTitle: "Pilih Tahun Evaluasi Kinerja Kontrak (SKP) PPPK",
      },
    ];
  }

  return [
    {
      id: "single",
      tabLabel: "SK Dasar",
      fullLabel: "Identitas & Dasar",
      subPickerTitle: "Pilih Jenis Dokumen Identitas & SK Dasar PNS",
    },
    {
      id: "chrono",
      tabLabel: "Pangkat & Gaji",
      fullLabel: "Kepangkatan & Gaji",
      subPickerTitle: "Pilih Golongan Pangkat (I/a – IV/e) atau Jenis Kepangkatan",
    },
    {
      id: "jabatan",
      tabLabel: "Jabatan",
      fullLabel: "Jabatan & Kompetensi",
      subPickerTitle: "Pilih Jenis Dokumen Jabatan, Diklat & Kompetensi",
    },
    {
      id: "pendidikan",
      tabLabel: "Pendidikan",
      fullLabel: "Pendidikan & Ijazah",
      subPickerTitle: "Pilih Jenis / Jenjang Pendidikan & Pengembangan Karier",
    },
    {
      id: "yearly",
      tabLabel: "SKP Tahunan",
      fullLabel: "Kinerja SKP",
      subPickerTitle: "Pilih Tahun Penilaian SKP",
    },
  ];
}

function rankToDocCode(kodeGolongan: string): string {
  return `SK_KP_${kodeGolongan.replace("/", "").toUpperCase()}`;
}

export function buildRankLadderSlots(): VaultLegalSlotTemplate[] {
  return MASTER_RANKS.map((rank) => {
    const cleanGol = rank.kode_golongan.replace("/", "").toUpperCase();
    const minNote =
      rank.kode_golongan === "I/a"
        ? "Pangkat terendah PNS (Juru Muda · lulusan SD sederajat)."
        : rank.kode_golongan === "II/a"
          ? "Umumnya batas awal lulusan SMA/SMK sederajat (Pengatur Muda)."
          : rank.kode_golongan === "III/a"
            ? "Umumnya batas awal lulusan D-IV/S-1 atau pindah ruang dari II/d via Ujian Dinas Tk. I."
            : rank.kode_golongan === "IV/a"
              ? "Batas awal Pembina (S-2/Ujian Dinas Tk. II / Struktural / JF Madya)."
              : rank.kode_golongan === "IV/e"
                ? "Pangkat tertinggi PNS (Pembina Utama · JPT Utama/Madya atau JF Utama)."
                : `Arsip kronologis SK Kenaikan Pangkat Golongan ${rank.kode_golongan} (${rank.nama_pangkat}).`;

    return {
      slotId: `slot-rank-${cleanGol.toLowerCase()}`,
      kode_doc: rankToDocCode(rank.kode_golongan),
      nama_doc: `SK Kenaikan Pangkat Gol. ${rank.kode_golongan} (${rank.nama_pangkat})`,
      category_id: "chrono",
      category_label: "Kepangkatan & Gaji",
      storage_behavior: "CHRONOLOGICAL",
      defaultYearOrTmt: "TMT 01 Apr / 01 Okt",
      dasarHukum: "PP No. 11 Tahun 2017 jo. PP No. 17 Tahun 2020 & PerBKN 4/2023",
      jalurTerkait: `Golongan ${rank.kode_golongan}`,
      placeholderNote: minNote,
      rankCode: rank.kode_golongan,
      isRankStep: true,
    };
  });
}

const PNS_NON_RANK_SLOTS: VaultLegalSlotTemplate[] = [
  // 1. Identitas & SK Dasar (single)
  {
    slotId: "slot-sk-cpns",
    kode_doc: "SK_CPNS",
    nama_doc: "SK Pengangkatan CPNS",
    category_id: "single",
    category_label: "Identitas & Dasar",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "TMT Pengangkatan CPNS",
    dasarHukum: "PP No. 11 Tahun 2017 Pasal 33",
    jalurTerkait: "Semua PNS · Wajib KP Pertama",
    placeholderNote: "SK pengangkatan awal Calon PNS termasuk nota persetujuan teknis NIP.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-sk-pns",
    kode_doc: "SK_PNS",
    nama_doc: "SK Pengangkatan PNS (100%)",
    category_id: "single",
    category_label: "Identitas & Dasar",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "TMT Pengangkatan PNS",
    dasarHukum: "PP No. 11 Tahun 2017 Pasal 36",
    jalurTerkait: "Semua PNS · Wajib KP Pertama",
    placeholderNote: "Wajib dilengkapi sebagai arsip dasar kepegawaian PNS penuh 100%.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-karpeg-asn",
    kode_doc: "KARPEG_ASN",
    nama_doc: "Kartu Pegawai (Karpeg / Kartu ASN Virtual) & SK NIP",
    category_id: "single",
    category_label: "Identitas & Dasar",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Aktif Seumur Karier",
    dasarHukum: "Peraturan BKN No. 7 Tahun 2008 & MyASN",
    jalurTerkait: "Semua Jalur KP & Pengabdian",
    placeholderNote: "Kartu Pegawai BKN / Kartu ASN Virtual MyASN dan konversi NIP 18 digit.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-bebas-hukdis",
    kode_doc: "BEBAS_HUKDIS",
    nama_doc: "Surat Pernyataan Bebas Hukuman Disiplin & Pidana",
    category_id: "single",
    category_label: "Identitas & Dasar",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Tahun Berjalan",
    dasarHukum: "PP No. 94 Tahun 2021 & PerBKN 4/2023",
    jalurTerkait: "Semua Jalur KP & Pengabdian",
    placeholderNote: "Diterbitkan PPK/Pejabat Berwenang bahwa pegawai tidak dalam hukuman disiplin sedang/berat.",
  },
  {
    slotId: "slot-dpcp-pensiun",
    kode_doc: "DPCP_PENSIUN",
    nama_doc: "DPCP (Data Perorangan Calon Penerima Pensiun)",
    category_id: "single",
    category_label: "Identitas & Dasar",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Menjelang BUP",
    dasarHukum: "Peraturan BKN No. 4 Tahun 2023",
    jalurTerkait: "Jalur KP Pengabdian BUP",
    placeholderNote: "Diperlukan khusus usul Kenaikan Pangkat Pengabdian menjelang Batas Usia Pensiun.",
  },
  {
    slotId: "slot-akta-keluarga",
    kode_doc: "AKTA_KELUARGA",
    nama_doc: "KK, Akta Nikah, atau Surat Keterangan Kematian/Anumerta",
    category_id: "single",
    category_label: "Identitas & Dasar",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Pembaruan Terakhir",
    dasarHukum: "PP No. 11 Tahun 2017 · KP Pengabdian",
    jalurTerkait: "KP Pengabdian / Anumerta / Cacat",
    placeholderNote: "Lampiran data keluarga sah atau visum/kematian untuk pengajuan KP Pengabdian.",
  },

  // 2. Kepangkatan & Gaji (selain 17 tangga pangkat I/a-IV/e)
  {
    slotId: "slot-sk-pmk",
    kode_doc: "SK_PMK",
    nama_doc: "SK Peninjauan Masa Kerja (PMK)",
    category_id: "chrono",
    category_label: "Kepangkatan & Gaji",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Sesuai TMT PMK",
    dasarHukum: "PP No. 11 Tahun 2017 & Peraturan BKN Terkait",
    jalurTerkait: "Jika Memiliki Pengalaman Kerja Diakui",
    placeholderNote: "Unggah jika memiliki SK Peninjauan Masa Kerja yang memengaruhi masa kerja golongan.",
  },
  {
    slotId: "slot-sk-kgb",
    kode_doc: "SK_KGB",
    nama_doc: "SK Kenaikan Gaji Berkala (KGB) Terakhir",
    category_id: "chrono",
    category_label: "Kepangkatan & Gaji",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "TMT 2 Tahunan",
    dasarHukum: "PP No. 5 Tahun 2024 tentang Gaji PNS",
    jalurTerkait: "Kelengkapan Penggajian & Verifikasi OPD",
    placeholderNote: "Arsip kronologis Kenaikan Gaji Berkala tiap 2 tahun untuk sinkronisasi daftar gaji.",
  },

  // 3. Jabatan, Diklat & Kompetensi (jabatan)
  {
    slotId: "slot-sk-jabatan",
    kode_doc: "SK_JABATAN",
    nama_doc: "SK Pengangkatan dalam Jabatan (Struktural / Fungsional / Pelaksana)",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "TMT Jabatan",
    dasarHukum: "PP No. 11 Tahun 2017 jo. PP 17/2020",
    jalurTerkait: "Wajib Struktural & Fungsional",
    placeholderNote: "SK pengangkatan jabatan terakhir atau kenaikan jenjang jabatan fungsional.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-sp-pelantikan",
    kode_doc: "SP_PELANTIKAN",
    nama_doc: "Surat Pernyataan Pelantikan & Berita Acara Pelantikan",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "TMT Pelantikan",
    dasarHukum: "Peraturan BKN No. 4 Tahun 2023",
    jalurTerkait: "Wajib KP Struktural & JF Jenjang Baru",
    placeholderNote: "Menentukan hitungan 1 tahun dalam jabatan struktural sebelum pengusulan KP.",
  },
  {
    slotId: "slot-spmt-spp",
    kode_doc: "SPMT",
    nama_doc: "Surat Perintah Melaksanakan Tugas (SPMT) & SPP",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tanggal SPMT",
    dasarHukum: "PP No. 11 Tahun 2017 & PerBKN 4/2023",
    jalurTerkait: "Wajib CPNS, Struktural & Mutasi Jabatan",
    placeholderNote: "SPMT dan Surat Pernyataan Menduduki Jabatan yang ditandatangani pejabat berwenang.",
  },
  {
    slotId: "slot-pak-konversi",
    kode_doc: "PAK_KONVERSI",
    nama_doc: "PAK Integrasi / Konversi Fungsional",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "TMT 31 Des Tahun Berjalan",
    dasarHukum: "PermenPAN-RB No. 1/2023 & PerBKN No. 3/2023",
    jalurTerkait: "Wajib KP Jalur Fungsional",
    placeholderNote: "Penetapan Angka Kredit tahunan hasil konversi predikat kinerja dari e-Kinerja.",
  },
  {
    slotId: "slot-serkom-ukom",
    kode_doc: "SERKOM_UKOM",
    nama_doc: "Sertifikat Uji Kompetensi (Ukom) & Peta Jabatan",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Kelulusan Ukom",
    dasarHukum: "PermenPAN-RB No. 1 Tahun 2023 Pasal 35",
    jalurTerkait: "Wajib KP Fungsional Naik Jenjang",
    placeholderNote: "Bukti kelulusan uji kompetensi dan ketersediaan lowongan kebutuhan jenjang di Peta Jabatan.",
  },
  {
    slotId: "slot-diklatpim-pka",
    kode_doc: "DIKLATPIM_PKA",
    nama_doc: "Sertifikat Diklat Kepemimpinan (PKP / PKA / PKN)",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Diklat",
    dasarHukum: "PP No. 11 Tahun 2017 & PerLAN Terkait",
    jalurTerkait: "Syarat Pengecualian KP Struktural",
    placeholderNote: "Diklatpim Tk. III/PKA atau PKN sebagai pengganti Ujian Dinas Tk. II menuju IV/a ke atas.",
  },
  {
    slotId: "slot-stlud-tk1",
    kode_doc: "STLUD_TK1",
    nama_doc: "STLUD Tingkat I (Ujian Dinas Pindah II/d → III/a)",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Tahun Lulus Ujian Dinas",
    dasarHukum: "PP No. 12 Tahun 2002 jo. PP No. 11 Tahun 2017",
    jalurTerkait: "KP Reguler Gol. II/d ke III/a",
    placeholderNote: "Wajib bagi PNS Pelaksana/Struktural golongan II/d yang akan naik ke ruang III/a.",
  },
  {
    slotId: "slot-stlud-tk2",
    kode_doc: "STLUD_TK2",
    nama_doc: "STLUD Tingkat II (Ujian Dinas Pindah III/d → IV/a)",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Tahun Lulus Ujian Dinas",
    dasarHukum: "PP No. 12 Tahun 2002 & PerBKN 4/2023",
    jalurTerkait: "KP Struktural Gol. III/d ke IV/a (jika belum Diklatpim/S-2)",
    placeholderNote: "Dibutuhkan pejabat struktural III/d menuju IV/a apabila belum memiliki Diklatpim III/PKA atau ijazah S-2.",
  },
  {
    slotId: "slot-skup-tugas",
    kode_doc: "SKUP_TUGAS",
    nama_doc: "Surat Keterangan Uraian Tugas (SKUP) Pejabat Eselon II",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Tahun Pengusulan",
    dasarHukum: "Peraturan BKN No. 4 Tahun 2023",
    jalurTerkait: "Wajib KP Penyesuaian Ijazah",
    placeholderNote: "Surat keterangan bahwa uraian tugas jabatan sesuai dengan ijazah baru yang diperoleh.",
  },
  {
    slotId: "slot-surat-atasan",
    kode_doc: "SURAT_ATASAN",
    nama_doc: "Surat Keterangan Atasan Langsung & Peta Jabatan",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Tahun Pengusulan",
    dasarHukum: "Peraturan BKN No. 2 Tahun 2025",
    jalurTerkait: "KP Reguler (Melampaui Atasan Langsung)",
    placeholderNote: "Sesuai PerBKN 2/2025, KP Reguler dapat diajukan sesuai pendidikan tanpa terhambat pangkat atasan langsung.",
  },
  {
    slotId: "slot-pemberhentian-jab",
    kode_doc: "SK_PEMBERHENTIAN_JABATAN",
    nama_doc: "SK Pemberhentian dari Jabatan (Masa Tugas Belajar)",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "TMT Tugas Belajar",
    dasarHukum: "Peraturan BKN No. 4 Tahun 2023",
    jalurTerkait: "Khusus KP Jalur Tugas Belajar",
    placeholderNote: "Diperlukan jika selama Tugas Belajar pegawai dibebaskan sementara dari jabatan struktural/JF.",
  },

  // 4. Pendidikan & Pengembangan Karier (pendidikan)
  {
    slotId: "slot-ijazah-sma",
    kode_doc: "IJAZAH_SMA",
    nama_doc: "Ijazah & Transkrip Nilai SD / SMP / SMA / D-III",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Lulus Awal",
    dasarHukum: "PP No. 11 Tahun 2017 · Dasar Pengangkatan",
    jalurTerkait: "Semua PNS Golongan I/II / Dasar CPNS",
    placeholderNote: "Arsip ijazah awal pengangkatan CPNS (SMA/D-I/D-II/D-III) yang dilegalisir.",
  },
  {
    slotId: "slot-ijazah-s1",
    kode_doc: "IJAZAH_TERAKHIR",
    nama_doc: "Ijazah & Transkrip Nilai S-1 / D-IV",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Lulus S-1",
    dasarHukum: "PP No. 11 Tahun 2017 & SE MenPAN-RB 28/2021",
    jalurTerkait: "Batas Reguler s.d. III/d & Penyesuaian Ijazah",
    placeholderNote: "Ijazah asli atau salinan dilegalisir kampus beserta transkrip nilai S-1/D-IV.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-ijazah-s2",
    kode_doc: "IJAZAH_S2",
    nama_doc: "Ijazah & Transkrip Nilai Magister (S-2 / Profesi)",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Lulus S-2",
    dasarHukum: "PP No. 11 Tahun 2017 & SE MenPAN-RB 28/2021",
    jalurTerkait: "KP Reguler s.d. IV/a, KPPI ke III/b, & Tubel",
    placeholderNote: "Arsip ijazah Magister (S-2) / Profesi Dokter / Apoteker / Ners untuk penyesuaian ke III/b s.d. IV/b.",
  },
  {
    slotId: "slot-ijazah-s3",
    kode_doc: "IJAZAH_S3",
    nama_doc: "Ijazah & Transkrip Nilai Doktor (S-3)",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Lulus S-3",
    dasarHukum: "PP No. 11 Tahun 2017 & SE MenPAN-RB 28/2021",
    jalurTerkait: "KPPI ke III/c & Golongan Tinggi s.d. IV/e",
    placeholderNote: "Arsip ijazah program Doktor (S-3) beserta transkrip nilai.",
  },
  {
    slotId: "slot-izin-belajar",
    kode_doc: "SK_IZIN_BELAJAR",
    nama_doc: "Surat Izin Belajar / Pengakuan Kualifikasi Pendidikan",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tanggal Terbit Izin",
    dasarHukum: "SE MenPAN-RB No. 28 Tahun 2021",
    jalurTerkait: "Wajib KP Penyesuaian Ijazah",
    placeholderNote: "Surat Izin Belajar biaya mandiri sebelum perkuliahan atau pengakuan gelar resmi PPK.",
  },
  {
    slotId: "slot-tugas-belajar",
    kode_doc: "SK_TUGAS_BELAJAR",
    nama_doc: "SK Tugas Belajar & Surat Perpanjangan Tubel",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Periode Tubel",
    dasarHukum: "SE MenPAN-RB No. 28 Tahun 2021 & PerBKN 4/2023",
    jalurTerkait: "Wajib KP Jalur Tugas Belajar",
    placeholderNote: "SK Tugas Belajar dari PPK dan dokumen aktivasi kembali setelah lulus.",
  },
  {
    slotId: "slot-stl-pi",
    kode_doc: "STL_UJIAN_PI",
    nama_doc: "Surat Tanda Lulus Ujian Penyesuaian Ijazah (UPKP/PI)",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Tahun Kelulusan PI",
    dasarHukum: "Peraturan BKN No. 4 Tahun 2023",
    jalurTerkait: "Wajib KP Penyesuaian Ijazah",
    placeholderNote: "Sertifikat kelulusan Ujian Kenaikan Pangkat Penyesuaian Ijazah dari BKN/BKPSDM.",
  },
  {
    slotId: "slot-akreditasi-prodi",
    kode_doc: "AKREDITASI_PRODI",
    nama_doc: "Sertifikat Akreditasi Program Studi (BAN-PT / LAMPTKes)",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Masa Berlaku Saat Lulus",
    dasarHukum: "SE MenPAN-RB No. 28 Tahun 2021",
    jalurTerkait: "Wajib KP Penyesuaian Ijazah & Pencantuman Gelar",
    placeholderNote: "Akreditasi minimal B / Baik Sekali yang berlaku pada tanggal kelulusan ijazah.",
  },
  {
    slotId: "slot-pencantuman-gelar",
    kode_doc: "SK_PENCANTUMAN_GELAR",
    nama_doc: "Surat Pencantuman Gelar Akademik BKN (SIASN)",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "TMT Pencantuman Gelar",
    dasarHukum: "Peraturan BKN No. 4 Tahun 2023 & Layanan SIASN",
    jalurTerkait: "Syarat Validasi Gelar di Profil MyASN",
    placeholderNote: "Surat persetujuan BKN untuk pencantuman gelar pendidikan baru pada data induk ASN.",
  },

  // 5. Kinerja SKP Tahunan (yearly)
  {
    slotId: "slot-skp-2026",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "SKP e-Kinerja Tahun 2026 (Ber-TTE)",
    category_id: "yearly",
    category_label: "Kinerja SKP",
    storage_behavior: "PERIODIC_YEARLY",
    defaultYearOrTmt: "2026",
    dasarHukum: "PermenPAN-RB No. 6 Tahun 2022 & PerBKN 4/2025",
    jalurTerkait: "Wajib Usul KP Periode 2027",
    placeholderNote: "Unduh PDF asli dari aplikasi e-Kinerja BKN tanpa scan ulang agar TTE tetap utuh.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-skp-2025",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "SKP e-Kinerja Tahun 2025 (Ber-TTE)",
    category_id: "yearly",
    category_label: "Kinerja SKP",
    storage_behavior: "PERIODIC_YEARLY",
    defaultYearOrTmt: "2025",
    dasarHukum: "PermenPAN-RB No. 6 Tahun 2022 & PerBKN 4/2023",
    jalurTerkait: "Wajib (2 Tahun Penilaian Terakhir)",
    placeholderNote: "Penilaian kinerja pegawai tahun 2025 minimal predikat Baik.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-skp-2024",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "SKP e-Kinerja Tahun 2024 (Ber-TTE)",
    category_id: "yearly",
    category_label: "Kinerja SKP",
    storage_behavior: "PERIODIC_YEARLY",
    defaultYearOrTmt: "2024",
    dasarHukum: "PermenPAN-RB No. 6 Tahun 2022",
    jalurTerkait: "Arsip Kinerja 2024",
    placeholderNote: "Dokumen Evaluasi Kinerja Pegawai tahun 2024 PDF resmi ber-TTE.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-skp-2023",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "SKP e-Kinerja Tahun 2023",
    category_id: "yearly",
    category_label: "Kinerja SKP",
    storage_behavior: "PERIODIC_YEARLY",
    defaultYearOrTmt: "2023",
    dasarHukum: "PermenPAN-RB No. 6 Tahun 2022",
    jalurTerkait: "Arsip Historis 2023",
    placeholderNote: "Penilaian kinerja tahunan 2023 untuk kelengkapan riwayat e-Kinerja multi-tahun.",
  },
];

const PPPK_SLOTS: VaultLegalSlotTemplate[] = [
  {
    slotId: "slot-pppk-sk",
    kode_doc: "SK_PPPK",
    nama_doc: "SK Pengangkatan & Perjanjian Kerja (PK) PPPK",
    category_id: "single",
    category_label: "SK & Perjanjian Kerja",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "TMT Pengangkatan PPPK",
    dasarHukum: "UU No. 20 Tahun 2023 & PP No. 49 Tahun 2018",
    jalurTerkait: "Wajib Semua PPPK",
    placeholderNote: "Surat Keputusan Pengangkatan dan Naskah Perjanjian Kerja PPPK.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-kartu-asn",
    kode_doc: "KARPEG_ASN",
    nama_doc: "Kartu ASN Virtual (MyASN) & Penetapan NI PPPK",
    category_id: "single",
    category_label: "SK & Perjanjian Kerja",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Aktif Selama Kontrak",
    dasarHukum: "Peraturan BKN No. 1 Tahun 2019",
    jalurTerkait: "Identitas Resmi PPPK",
    placeholderNote: "Kartu Virtual ASN MyASN dan nota penetapan Nomor Induk PPPK 18 digit.",
  },
  {
    slotId: "slot-pppk-hukdis",
    kode_doc: "BEBAS_HUKDIS",
    nama_doc: "Surat Pernyataan Kepatuhan Disiplin Kerja PPPK",
    category_id: "single",
    category_label: "SK & Perjanjian Kerja",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Tahun Berjalan",
    dasarHukum: "PP No. 94 Tahun 2021 & PP No. 49 Tahun 2018",
    jalurTerkait: "Evaluasi Kontrak & KGB",
    placeholderNote: "Pernyataan tidak sedang menjalani hukuman disiplin sebagai syarat KGB/perpanjangan PK.",
  },
  {
    slotId: "slot-pppk-perpanjangan",
    kode_doc: "SK_PERPANJANGAN_PPPK",
    nama_doc: "SK Perpanjangan Hubungan Perjanjian Kerja PPPK",
    category_id: "chrono",
    category_label: "Perpanjangan Kontrak & Gaji (KGB)",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Periode Perpanjangan PK",
    dasarHukum: "PP No. 49 Tahun 2018 & PermenPAN-RB 6/2022",
    jalurTerkait: "Evaluasi Kontrak PPPK",
    placeholderNote: "SK perpanjangan masa hubungan perjanjian kerja (1–5 tahun) berdasarkan capaian kinerja.",
  },
  {
    slotId: "slot-pppk-kgb",
    kode_doc: "SK_KGB",
    nama_doc: "SK Kenaikan Gaji Berkala (KGB) PPPK",
    category_id: "chrono",
    category_label: "Perpanjangan Kontrak & Gaji (KGB)",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "TMT Gaji Berkala",
    dasarHukum: "PermenPAN-RB No. 7 Tahun 2023",
    jalurTerkait: "Kenaikan Gaji Berkala PPPK",
    placeholderNote: "Arsip SK KGB PPPK setiap pemenuhan masa kerja kontrak dan predikat kinerja Baik.",
  },
  {
    slotId: "slot-pppk-spmt",
    kode_doc: "SPMT",
    nama_doc: "Surat Pernyataan Melaksanakan Tugas (SPMT) PPPK",
    category_id: "jabatan",
    category_label: "Tugas, Orientasi & Profesi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tanggal SPMT",
    dasarHukum: "Peraturan BKN No. 1 Tahun 2019",
    jalurTerkait: "Wajib Administrasi Awal PPPK",
    placeholderNote: "SPMT sebagai dasar pembayaran gaji dan penetapan TMT tugas di unit kerja.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-orientasi",
    kode_doc: "ORIENTASI_PPPK",
    nama_doc: "Sertifikat Orientasi PPPK (MOOC / LAN)",
    category_id: "jabatan",
    category_label: "Tugas, Orientasi & Profesi",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "Tahun Orientasi",
    dasarHukum: "Peraturan LAN No. 15 Tahun 2020",
    jalurTerkait: "Wajib Pengembangan Kompetensi PPPK",
    placeholderNote: "Sertifikat kelulusan pengenalan nilai, etika instansi, dan tugas ASN bagi PPPK.",
  },
  {
    slotId: "slot-pppk-str",
    kode_doc: "STR_PROFESI",
    nama_doc: "STR / SIP Nakes / Sertifikat Pendidik Aktif",
    category_id: "jabatan",
    category_label: "Tugas, Orientasi & Profesi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Masa Berlaku Profesi",
    dasarHukum: "UU No. 17 Tahun 2023 / UU Guru & Dosen",
    jalurTerkait: "Wajib JF Kesehatan & Pendidikan",
    placeholderNote: "Surat Tanda Registrasi, SIP, atau Sertifikat Pendidik sesuai jabatan fungsional PPPK.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-ijazah",
    kode_doc: "IJAZAH_DIII",
    nama_doc: "Ijazah & Transkrip Nilai Pengangkatan PPPK",
    category_id: "pendidikan",
    category_label: "Ijazah & Kualifikasi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Kelulusan",
    dasarHukum: "PP No. 49 Tahun 2018",
    jalurTerkait: "Wajib Arsip Pendidikan PPPK",
    placeholderNote: "Ijazah dan transkrip nilai resmi yang digunakan saat penetapan NI PPPK.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-akreditasi",
    kode_doc: "AKREDITASI_PRODI",
    nama_doc: "Sertifikat Akreditasi Program Studi / Penyetaraan Ijazah",
    category_id: "pendidikan",
    category_label: "Ijazah & Kualifikasi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Kelulusan",
    dasarHukum: "Peraturan BKN No. 1 Tahun 2019",
    jalurTerkait: "Pendukung Verifikasi Kualifikasi PPPK",
    placeholderNote: "Bukti akreditasi program studi pada saat kelulusan ijazah pengangkatan.",
  },
  {
    slotId: "slot-pppk-skp-2026",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "Evaluasi Kinerja PPPK (SKP) Tahun 2026",
    category_id: "yearly",
    category_label: "Evaluasi Kinerja (SKP)",
    storage_behavior: "PERIODIC_YEARLY",
    defaultYearOrTmt: "2026",
    dasarHukum: "PermenPAN-RB No. 6 Tahun 2022",
    jalurTerkait: "Syarat KGB & Perpanjangan Kontrak PPPK",
    placeholderNote: "Penilaian SKP e-Kinerja PPPK tahun 2026 PDF ber-TTE.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-skp-2025",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "Evaluasi Kinerja PPPK (SKP) Tahun 2025",
    category_id: "yearly",
    category_label: "Evaluasi Kinerja (SKP)",
    storage_behavior: "PERIODIC_YEARLY",
    defaultYearOrTmt: "2025",
    dasarHukum: "PermenPAN-RB No. 6 Tahun 2022",
    jalurTerkait: "Evaluasi Kinerja Kontrak PPPK",
    placeholderNote: "Penilaian SKP e-Kinerja PPPK tahun 2025 PDF ber-TTE.",
    isCoreMandatory: true,
  },
];

export function buildVaultSlotCatalog(statusKepegawaian?: string): VaultLegalSlotTemplate[] {
  if (statusKepegawaian === "PPPK") {
    return PPPK_SLOTS;
  }
  const rankSlots = buildRankLadderSlots();
  // Gabungkan: SK Dasar -> 17 Tangga Pangkat I/a..IV/e + PMK/KGB -> Jabatan -> Pendidikan -> SKP Tahunan
  const beforeRank = PNS_NON_RANK_SLOTS.filter((s) => s.category_id === "single");
  const afterSingleChrono = PNS_NON_RANK_SLOTS.filter(
    (s) => s.category_id === "chrono",
  );
  const restSlots = PNS_NON_RANK_SLOTS.filter(
    (s) => s.category_id !== "single" && s.category_id !== "chrono",
  );
  return [...beforeRank, ...rankSlots, ...afterSingleChrono, ...restSlots];
}

function matchesRankTokenInText(text: string, rankCode: string): boolean {
  const escaped = rankCode.replace("/", "\\/");
  return new RegExp(`(^|[^I])${escaped}(?=$|[^a-eA-E])`, "i").test(text);
}

/** Mencocokkan dokumen terunggah (termasuk format lama mock-data) ke slot katalog resmi. */
export function matchVaultDocToSlot(
  doc: VaultDocumentItem,
  slot: VaultLegalSlotTemplate,
): boolean {
  if (slot.storage_behavior === "PERIODIC_YEARLY") {
    return (
      doc.kode_doc === slot.kode_doc &&
      doc.tmt_or_year.toLowerCase().includes(slot.defaultYearOrTmt.toLowerCase())
    );
  }
  if (slot.rankCode) {
    if (doc.kode_doc === slot.kode_doc) return true;
    // Kompatibilitas dengan mock SK_KP_TERAKHIR yang menyebut "(III/c)" secara presisi tanpa tabrakan I/c atau II/c
    if (
      doc.kode_doc === "SK_KP_TERAKHIR" &&
      matchesRankTokenInText(doc.nama_doc, slot.rankCode)
    ) {
      return true;
    }
    return false;
  }
  if (slot.kode_doc === "IJAZAH_TERAKHIR" && doc.kode_doc === "IJAZAH_TERAKHIR") {
    return true;
  }
  return doc.kode_doc === slot.kode_doc;
}

export type KpJalurType = "REGULER" | "STRUKTURAL" | "FUNGSIONAL" | "PI" | "TUBEL" | "PENGABDIAN";

export interface KpRequirementSlot {
  slotKey: string;
  label: string;
  standardRule: string;
  allowedKodeDocs: string[];
  allowedKodePrefixes?: string[];
  matchCurrentRankOnly?: boolean;
  required: boolean;
  orGroup?: "A" | "B";
  orOptionTitle?: string;
  orOptionSub?: string;
}

export interface KpJalurStandardSpec {
  jalur: KpJalurType;
  orGroupTitle?: string;
  singleNote?: string;
  slots: KpRequirementSlot[];
}

export interface KpStandardOptions {
  currentRankCode?: string;
  targetRankCode?: string;
  isNaikJenjang?: boolean;
}

export interface KpEligibilityCheckItem {
  id: string;
  label: string;
  status: "PASS" | "WARNING" | "BLOCK";
  detail: string;
}

export interface KpEligibilityReport {
  isEligible: boolean;
  blockers: string[];
  warnings: string[];
  checks: KpEligibilityCheckItem[];
  monthsInRank: number | null;
  requiredMonths: number;
  pangkatDurationText: string;
}

/** Golongan awal pengangkatan CPNS yang sah memakai SK PNS bila SK KP belum ada. */
const INITIAL_CPNS_ENTRY_RANKS = ["I/a", "II/a", "II/c", "III/a", "III/b", "III/c"];

/** Menentukan apakah perpindahan golongan Fungsional umumnya disertai naik jenjang jabatan. */
export function isFungsionalRankJenjangChange(
  currentRankCode?: string,
  targetRankCode?: string,
): boolean {
  const pair = `${currentRankCode ?? ""}->${targetRankCode ?? ""}`;
  return (
    pair === "II/d->III/a" ||
    pair === "III/b->III/c" ||
    pair === "III/d->IV/a" ||
    pair === "IV/c->IV/d"
  );
}

function buildCommonSkPangkatSlot(currentRankCode?: string): KpRequirementSlot {
  return {
    slotKey: "sk_pangkat",
    label: currentRankCode
      ? `SK Kenaikan Pangkat Gol. ${currentRankCode} (Pangkat Saat Ini)`
      : "SK Kenaikan Pangkat Terakhir",
    standardRule: currentRankCode
      ? `Standar anti-tabrakan: hanya menerima SK KP Gol. ${currentRankCode} (atau SK PNS bila ini KP pertama dari pangkat pengangkatan awal). SK golongan lain disaring otomatis.`
      : "Standar: hanya menerima SK Kenaikan Pangkat atau SK PNS dari Brankas.",
    allowedKodeDocs: ["SK_KP_TERAKHIR", "SK_PNS"],
    allowedKodePrefixes: ["SK_KP_"],
    matchCurrentRankOnly: true,
    required: true,
  };
}

const COMMON_SKP_1_SLOT: KpRequirementSlot = {
  slotKey: "skp_1",
  label: "SKP e-Kinerja Tahun Penilaian ke-1 (Terakhir)",
  standardRule: "Standar: hanya dokumen SKP e-Kinerja PDF resmi ber-TTE dengan predikat minimal Baik.",
  allowedKodeDocs: ["SKP_TAHUNAN"],
  required: true,
};

const COMMON_SKP_2_SLOT: KpRequirementSlot = {
  slotKey: "skp_2",
  label: "SKP e-Kinerja Tahun Penilaian ke-2",
  standardRule: "Standar: dokumen SKP e-Kinerja tahun pembanding (2 tahun terakhir berturut-turut, tidak boleh duplikat).",
  allowedKodeDocs: ["SKP_TAHUNAN"],
  required: true,
};

export function getKpJalurStandardSpec(
  jalur: KpJalurType,
  opts: KpStandardOptions | boolean = true,
): KpJalurStandardSpec {
  const {
    currentRankCode = "",
    targetRankCode = "",
    isNaikJenjang = true,
  } = typeof opts === "boolean" ? { isNaikJenjang: opts } : opts;

  const skPangkatSlot = buildCommonSkPangkatSlot(currentRankCode);
  const isCrossingToIiiA = currentRankCode === "II/d" && targetRankCode === "III/a";
  const isCrossingToIvA = currentRankCode === "III/d" && targetRankCode === "IV/a";

  switch (jalur) {
    case "REGULER":
      return {
        jalur,
        singleNote: isCrossingToIiiA
          ? "Transisi Reguler II/d → III/a wajib menyertakan STLUD Tk. I (Ujian Dinas) kecuali memiliki ijazah S-1 yang sudah diakui."
          : "Standar KP Reguler (PP 11/2017 & PerBKN 2/2025): melampirkan SK Pangkat Saat Ini, SKP 2 tahun terakhir, serta Ijazah sesuai batas jenjang reguler.",
        slots: [
          skPangkatSlot,
          COMMON_SKP_1_SLOT,
          COMMON_SKP_2_SLOT,
          {
            slotKey: "ijazah_reguler",
            label: "Ijazah & Transkrip Pendidikan Terakhir",
            standardRule: "Standar: hanya ijazah resmi (SMA/D-III/S-1/S-2/S-3) sebagai dasar batas pangkat reguler.",
            allowedKodeDocs: ["IJAZAH_SMA", "IJAZAH_TERAKHIR", "IJAZAH_S2", "IJAZAH_S3"],
            required: true,
          },
          {
            slotKey: "stlud_or_atasan",
            label: isCrossingToIiiA
              ? "STLUD Tingkat I (Wajib Pindah Ruang II/d → III/a)"
              : "STLUD Tk. I / Surat Keterangan Atasan (Opsional)",
            standardRule: isCrossingToIiiA
              ? "Wajib untuk kenaikan pangkat pindah golongan II/d → III/a jalur Reguler."
              : "Opsional: digunakan pada kondisi PerBKN 2/2025 bila melampaui pangkat atasan langsung.",
            allowedKodeDocs: isCrossingToIiiA ? ["STLUD_TK1"] : ["STLUD_TK1", "SURAT_ATASAN"],
            required: isCrossingToIiiA,
          },
        ],
      };

    case "STRUKTURAL":
      return {
        jalur,
        orGroupTitle: isCrossingToIvA
          ? "Syarat Pindah Ruang III/d → IV/a Struktural (Pilih Salah Satu)"
          : undefined,
        singleNote: isCrossingToIvA
          ? undefined
          : `Standar KP Struktural (${currentRankCode || "saat ini"} → ${targetRankCode || "berikutnya"}): mewajibkan SK Jabatan/Pelantikan/SPMT yang sah dalam jenjang Eselon. Diklatpim III/PKA atau STLUD Tk. II hanya diwajibkan saat masuk golongan IV/a.`,
        slots: [
          skPangkatSlot,
          COMMON_SKP_1_SLOT,
          COMMON_SKP_2_SLOT,
          {
            slotKey: "sk_jabatan_struktural",
            label: "SK Jabatan Struktural / Surat Pelantikan / SPMT",
            standardRule: "Standar: hanya SK Jabatan, Surat Pernyataan Pelantikan, atau SPMT dari Brankas.",
            allowedKodeDocs: ["SK_JABATAN", "SP_PELANTIKAN", "SPMT"],
            required: true,
          },
          ...(isCrossingToIvA
            ? [
                {
                  slotKey: "struktural_opt_a",
                  label: "Sertifikat Diklatpim III / PKA / PKN",
                  standardRule: "Standar: hanya sertifikat Diklat Kepemimpinan (PKP/PKA/PKN) yang sah.",
                  allowedKodeDocs: ["DIKLATPIM_PKA"],
                  required: true,
                  orGroup: "A" as const,
                  orOptionTitle: "Diklatpim III / PKA",
                  orOptionSub: "Dipilih langsung dari Brankas",
                },
                {
                  slotKey: "struktural_opt_b",
                  label: "STLUD Tingkat II atau Ijazah Magister (S-2/S-3)",
                  standardRule: "Standar: menerima STLUD Tk. II atau Ijazah S-2/S-3 pengakuan resmi.",
                  allowedKodeDocs: ["STLUD_TK2", "IJAZAH_S2", "IJAZAH_S3"],
                  required: true,
                  orGroup: "B" as const,
                  orOptionTitle: "STLUD Tk. II atau Ijazah S-2",
                  orOptionSub: "Melengkapi SK Pelantikan menuju IV/a",
                },
              ]
            : [
                {
                  slotKey: "diklatpim_opsional",
                  label: "Sertifikat Diklat Kepemimpinan / PKP / PKA (Opsional)",
                  standardRule: "Pendukung kompetensi struktural (belum wajib untuk pangkat non-IV/a).",
                  allowedKodeDocs: ["DIKLATPIM_PKA"],
                  required: false,
                },
              ]),
        ],
      };

    case "FUNGSIONAL":
      return {
        jalur,
        orGroupTitle: isNaikJenjang
          ? "Syarat Naik Jenjang Jabatan Fungsional (Pilih Salah Satu)"
          : undefined,
        singleNote: isNaikJenjang
          ? undefined
          : "Standar KP Fungsional tetap jenjang: wajib menyertakan PAK Integrasi/Konversi yang tidak berstatus revisi.",
        slots: [
          skPangkatSlot,
          COMMON_SKP_1_SLOT,
          COMMON_SKP_2_SLOT,
          {
            slotKey: "pak_fungsional",
            label: "Penetapan Angka Kredit (PAK Integrasi / Konversi)",
            standardRule: "Standar: wajib PAK Integrasi/Konversi atau tahunan yang berstatus valid/tidak ditolak.",
            allowedKodeDocs: ["PAK_KONVERSI"],
            required: true,
          },
          ...(isNaikJenjang
            ? [
                {
                  slotKey: "jf_opt_a",
                  label: "SK Kenaikan Jenjang Jabatan Fungsional",
                  standardRule: "Standar: hanya SK Pengangkatan/Kenaikan Jenjang Jabatan Fungsional.",
                  allowedKodeDocs: ["SK_JABATAN"],
                  required: true,
                  orGroup: "A" as const,
                  orOptionTitle: "SK Kenaikan Jenjang Jabatan",
                  orOptionSub: "Dipilih dari arsip Jabatan di Brankas",
                },
                {
                  slotKey: "jf_opt_b",
                  label: "Sertifikat Uji Kompetensi (Ukom) & Peta Jabatan",
                  standardRule: "Standar: hanya Sertifikat Ukom Fungsional bila SK jenjang belum terbit.",
                  allowedKodeDocs: ["SERKOM_UKOM"],
                  required: true,
                  orGroup: "B" as const,
                  orOptionTitle: "Sertifikat Uji Kompetensi (Ukom)",
                  orOptionSub: "Unggah terlebih dahulu di Brankas kategori Jabatan",
                },
              ]
            : []),
        ],
      };

    case "PI":
      return {
        jalur,
        orGroupTitle: "Syarat Penyesuaian Ijazah (Pilih Salah Satu Jalur Pendidikan)",
        slots: [
          skPangkatSlot,
          {
            ...COMMON_SKP_1_SLOT,
            label: "SKP e-Kinerja 1 Tahun Terakhir",
          },
          {
            slotKey: "ijazah_pi",
            label: "Ijazah & Transkrip Nilai Lebih Tinggi",
            standardRule:
              targetRankCode === "III/c"
                ? "Standar PI menuju III/c: memerlukan Ijazah Doktor (S-3) beserta transkrip resmi."
                : "Standar: ijazah S-1/D-IV (ke III/a), S-2/Profesi (ke III/b), atau S-3 (ke III/c).",
            allowedKodeDocs:
              targetRankCode === "III/c"
                ? ["IJAZAH_S3"]
                : ["IJAZAH_TERAKHIR", "IJAZAH_S2", "IJAZAH_S3", "IJAZAH_SMA"],
            required: true,
          },
          {
            slotKey: "pendukung_pi",
            label: "SKUP Eselon II / Akreditasi Prodi (Opsional)",
            standardRule: "Standar: Surat Keterangan Uraian Tugas atau Akreditasi BAN-PT/LAM saat lulus.",
            allowedKodeDocs: ["SKUP_TUGAS", "AKREDITASI_PRODI", "SK_PENCANTUMAN_GELAR"],
            required: false,
          },
          {
            slotKey: "pi_opt_a",
            label: "STL Ujian Penyesuaian Ijazah (PI) / Surat Izin Belajar",
            standardRule: "Standar: wajib Sertifikat Lulus Ujian PI atau SK Izin Belajar resmi.",
            allowedKodeDocs: ["STL_UJIAN_PI", "SK_IZIN_BELAJAR"],
            required: true,
            orGroup: "A",
            orOptionTitle: "STL Ujian PI / Izin Belajar",
            orOptionSub: "Untuk pegawai biaya mandiri / izin belajar",
          },
          {
            slotKey: "pi_opt_b",
            label: "SK Tugas Belajar & Pencantuman Gelar BKN",
            standardRule: "Standar: SK Tugas Belajar resmi atau Surat Pencantuman Gelar BKN.",
            allowedKodeDocs: ["SK_TUGAS_BELAJAR", "SK_PENCANTUMAN_GELAR"],
            required: true,
            orGroup: "B",
            orOptionTitle: "SK Tugas Belajar / Gelar BKN",
            orOptionSub: "Untuk penyesuaian ijazah pasca tugas belajar",
          },
        ],
      };

    case "TUBEL":
      return {
        jalur,
        orGroupTitle: "Status Tugas Belajar (Pilih Salah Satu)",
        slots: [
          skPangkatSlot,
          {
            ...COMMON_SKP_1_SLOT,
            label: "SKP e-Kinerja / Evaluasi Kinerja Terakhir",
          },
          {
            slotKey: "sk_tubel",
            label: "SK Tugas Belajar / Pemberhentian Jabatan",
            standardRule: "Standar: SK Tugas Belajar dari PPK atau SK Pemberhentian Jabatan Tubel.",
            allowedKodeDocs: ["SK_TUGAS_BELAJAR", "SK_PEMBERHENTIAN_JABATAN"],
            required: true,
          },
          {
            slotKey: "tubel_opt_a",
            label: "Ijazah Kelulusan / Surat Pencantuman Gelar",
            standardRule: "Standar: ijazah selesai tugas belajar atau Surat Pencantuman Gelar BKN.",
            allowedKodeDocs: ["IJAZAH_TERAKHIR", "IJAZAH_S2", "IJAZAH_S3", "SK_PENCANTUMAN_GELAR"],
            required: true,
            orGroup: "A",
            orOptionTitle: "Ijazah Lulus Studi / Gelar BKN",
            orOptionSub: "Bagi pegawai yang sudah menyelesaikan studi",
          },
          {
            slotKey: "tubel_opt_b",
            label: "Surat Izin / Akreditasi / Perpanjangan Tubel",
            standardRule: "Standar: dokumen kelanjutan Tubel atau akreditasi program studi.",
            allowedKodeDocs: ["SK_TUGAS_BELAJAR", "AKREDITASI_PRODI", "SK_IZIN_BELAJAR"],
            required: true,
            orGroup: "B",
            orOptionTitle: "Kelengkapan Tubel Berjalan",
            orOptionSub: "Bagi pegawai yang masih menjalani masa studi",
          },
        ],
      };

    case "PENGABDIAN":
      return {
        jalur,
        orGroupTitle: "Jenis KP Pengabdian (Pilih Salah Satu)",
        slots: [
          skPangkatSlot,
          {
            ...COMMON_SKP_1_SLOT,
            label: "SKP e-Kinerja 1 Tahun Terakhir",
          },
          {
            slotKey: "sk_cpns_pengabdian",
            label: "SK Pengangkatan CPNS atau PNS",
            standardRule: "Standar: arsip SK CPNS/PNS untuk verifikasi masa kerja pengabdian BUP.",
            allowedKodeDocs: ["SK_CPNS", "SK_PNS"],
            required: true,
          },
          {
            slotKey: "pengabdian_opt_a",
            label: "DPCP Pensiun & Surat Bebas Hukuman Disiplin",
            standardRule: "Standar: DPCP calon penerima pensiun atau surat pernyataan bebas hukdis.",
            allowedKodeDocs: ["DPCP_PENSIUN", "BEBAS_HUKDIS"],
            required: true,
            orGroup: "A",
            orOptionTitle: "Pengantar BUP (DPCP & Bebas Hukdis)",
            orOptionSub: "Menjelang Batas Usia Pensiun normal",
          },
          {
            slotKey: "pengabdian_opt_b",
            label: "Dokumen Keluarga / Karpeg / Keterangan Anumerta",
            standardRule: "Standar: Akta Keluarga/Kematian, Karpeg Virtual, atau Bebas Hukdis.",
            allowedKodeDocs: ["AKTA_KELUARGA", "KARPEG_ASN", "BEBAS_HUKDIS"],
            required: true,
            orGroup: "B",
            orOptionTitle: "Anumerta / Cacat Dinas",
            orOptionSub: "Khusus kondisi medis dinas atau wafat dalam tugas",
          },
        ],
      };
  }
}

/**
 * Memeriksa apakah dokumen dari Brankas memenuhi standar jenis slot persyaratan KP,
 * termasuk filter anti-tabrakan golongan untuk SK Kenaikan Pangkat terakhir.
 */
export function isVaultDocAllowedForKpSlot(
  doc: VaultDocumentItem,
  slot: KpRequirementSlot,
  currentRankCode?: string,
): boolean {
  if (slot.matchCurrentRankOnly && currentRankCode) {
    const cleanRank = currentRankCode.replace("/", "").toUpperCase();
    const expectedCode = `SK_KP_${cleanRank}`;

    if (doc.kode_doc === expectedCode) return true;
    if (
      doc.kode_doc === "SK_KP_TERAKHIR" &&
      matchesRankTokenInText(doc.nama_doc, currentRankCode)
    ) {
      return true;
    }
    // SK_PNS hanya sah bila pegawai berada pada golongan awal pengangkatan CPNS
    if (doc.kode_doc === "SK_PNS" && INITIAL_CPNS_ENTRY_RANKS.includes(currentRankCode)) {
      return true;
    }
    return false;
  }

  if (slot.allowedKodeDocs.includes(doc.kode_doc)) return true;
  if (slot.allowedKodePrefixes?.some((prefix) => doc.kode_doc.startsWith(prefix))) {
    return true;
  }
  return false;
}

function calcMonthsBetweenIsoAndPeriod(
  fromIsoDate: string | null | undefined,
  periodId: string,
): number | null {
  if (!fromIsoDate || !/^\d{4}-\d{2}/.test(periodId)) return null;
  const fromDate = new Date(fromIsoDate.slice(0, 10));
  const [yr, mo] = periodId.split("-").map(Number);
  if (Number.isNaN(fromDate.getTime()) || !yr || !mo) return null;
  return (yr - fromDate.getFullYear()) * 12 + (mo - 1 - fromDate.getMonth());
}

/** Menganalisis seluruh kemungkinan syarat kenaikan pangkat berdasarkan profil pegawai, TMT, periode, jabatan, dan pendidikan. */
export function analyzeKpEligibility(params: {
  user: EmployeeSession;
  periodId: string;
  jalur: KpJalurType;
  nextRank: MasterRank;
  currentEdu?: MasterEducationLevel;
  maxEduRank?: MasterRank;
  duplicateInPeriod?: KpProposalItem;
  vaultDocs?: VaultDocumentItem[];
}): KpEligibilityReport {
  const {
    user,
    periodId,
    jalur,
    nextRank,
    currentEdu,
    maxEduRank,
    duplicateInPeriod,
    vaultDocs = [],
  } = params;

  const currentRankCode = user.current_rank?.kode_golongan ?? "-";
  const monthsInRank = calcMonthsBetweenIsoAndPeriod(user.tmt_pangkat_terakhir, periodId);
  const pangkatDurationText =
    monthsInRank === null
      ? "TMT pangkat belum terisi"
      : `${Math.floor(Math.max(monthsInRank, 0) / 12)} thn ${Math.max(monthsInRank, 0) % 12} bln`;

  const requiredMonths =
    jalur === "REGULER" || jalur === "TUBEL"
      ? 48
      : jalur === "FUNGSIONAL"
        ? 24
        : 12;

  const checks: KpEligibilityCheckItem[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];

  // 1. Cek Masa Pangkat
  if (monthsInRank === null) {
    warnings.push("TMT Pangkat terakhir belum lengkap; pastikan tanggal TMT sudah diisi di Profil.");
    checks.push({
      id: "masa_pangkat",
      label: "Masa Kerja dalam Pangkat",
      status: "WARNING",
      detail: "TMT pangkat belum tercatat.",
    });
  } else if (jalur === "TUBEL" && monthsInRank >= 12 && monthsInRank < 48) {
    warnings.push(
      `Masa pangkat ${pangkatDurationText}. Jika belum lulus Tugas Belajar dengan ijazah lebih tinggi, umumnya menunggu 4 tahun.`,
    );
    checks.push({
      id: "masa_pangkat",
      label: "Masa Kerja dalam Pangkat",
      status: "WARNING",
      detail: `${pangkatDurationText} (minimal 1 thn pasca lulus Tubel, atau 4 thn reguler).`,
    });
  } else if (monthsInRank < requiredMonths) {
    const msg = `Masa pangkat di ${currentRankCode} baru ${pangkatDurationText}; jalur ${jalur} mensyaratkan minimal ${requiredMonths / 12} tahun.`;
    blockers.push(msg);
    checks.push({
      id: "masa_pangkat",
      label: "Masa Kerja dalam Pangkat",
      status: "BLOCK",
      detail: msg,
    });
  } else {
    checks.push({
      id: "masa_pangkat",
      label: "Masa Kerja dalam Pangkat",
      status: "PASS",
      detail: `${pangkatDurationText} di ${currentRankCode} (memenuhi minimal ${requiredMonths / 12} thn).`,
    });
  }

  // 2. Cek Pendidikan vs Batas Golongan
  if (jalur === "REGULER") {
    if (maxEduRank && nextRank.sort_order > maxEduRank.sort_order) {
      const msg = `Pendidikan ${currentEdu?.kode_pendidikan ?? "-"} memiliki batas KP Reguler di ${maxEduRank.kode_golongan}. Untuk naik ke ${nextRank.kode_golongan}, gunakan jalur Fungsional, Struktural, atau Penyesuaian Ijazah.`;
      blockers.push(msg);
      checks.push({
        id: "pendidikan",
        label: "Batas Pendidikan KP Reguler",
        status: "BLOCK",
        detail: msg,
      });
    } else {
      checks.push({
        id: "pendidikan",
        label: "Batas Pendidikan KP Reguler",
        status: "PASS",
        detail: `Pendidikan ${currentEdu?.kode_pendidikan ?? "S-1"} mendukung target ${nextRank.kode_golongan} (maks ${maxEduRank?.kode_golongan ?? "-"}).`,
      });
    }
  } else if (jalur === "PI") {
    const hasS3InVault = vaultDocs.some(
      (d) => d.kode_doc === "IJAZAH_S3" && d.status_verifikasi !== "REJECTED",
    );
    if (nextRank.kode_golongan === "III/c" && currentEdu?.kode_pendidikan !== "S-3" && !hasS3InVault) {
      const msg =
        "Penyesuaian Ijazah ke Golongan III/c memerlukan Ijazah Doktor (S-3). Ijazah S-1 maksimal penyesuaian III/a dan S-2 maksimal III/b.";
      blockers.push(msg);
      checks.push({
        id: "pendidikan",
        label: "Kelayakan Ijazah KPPI",
        status: "BLOCK",
        detail: msg,
      });
    } else {
      checks.push({
        id: "pendidikan",
        label: "Kelayakan Ijazah KPPI",
        status: "PASS",
        detail: `Target ${nextRank.kode_golongan} divalidasi dengan berkas ijazah lebih tinggi dari Brankas.`,
      });
    }
  } else {
    checks.push({
      id: "pendidikan",
      label: "Keselarasan Pendidikan",
      status: "PASS",
      detail: `Pendidikan ${currentEdu?.kode_pendidikan ?? "S-1"} memenuhi syarat jalur ${jalur} menuju ${nextRank.kode_golongan}.`,
    });
  }

  // 3. Cek Kesesuaian Jenis Jabatan & Eselon
  if (jalur === "STRUKTURAL") {
    if (user.jenis_jabatan !== "STRUKTURAL" || user.eselon_id === 9) {
      const msg =
        "Jalur Struktural hanya berlaku bagi PNS yang menduduki Jabatan Struktural (memiliki Eselon & Pelantikan).";
      blockers.push(msg);
      checks.push({
        id: "jabatan",
        label: "Kesesuaian Jabatan Struktural",
        status: "BLOCK",
        detail: msg,
      });
    } else if (user.eselon?.max_rank_id && nextRank.id > user.eselon.max_rank_id) {
      const msg = `Target golongan ${nextRank.kode_golongan} melampaui batas puncak jenjang Eselon ${user.eselon.kode_eselon}.`;
      blockers.push(msg);
      checks.push({
        id: "jabatan",
        label: "Jenjang Eselon Jabatan",
        status: "BLOCK",
        detail: msg,
      });
    } else {
      const pelantikanMonths = calcMonthsBetweenIsoAndPeriod(user.tmt_pelantikan, periodId);
      if (pelantikanMonths !== null && pelantikanMonths < 12) {
        const msg = `Masa sejak pelantikan baru ${pelantikanMonths} bulan (syarat percepatan KP Struktural minimal 1 tahun dilantik).`;
        blockers.push(msg);
        checks.push({
          id: "jabatan",
          label: "Masa Pelantikan Struktural",
          status: "BLOCK",
          detail: msg,
        });
      } else {
        checks.push({
          id: "jabatan",
          label: "Kesesuaian Jabatan Struktural",
          status: "PASS",
          detail: `Eselon ${user.eselon?.kode_eselon ?? "-"} mendukung pangkat ${nextRank.kode_golongan}.`,
        });
      }
    }
  } else if (jalur === "REGULER" && user.jenis_jabatan === "FUNGSIONAL") {
    const warn =
      "Status jabatan Anda saat ini adalah Fungsional. Secara regulasi BKN, pejabat Fungsional diusulkan lewat jalur Fungsional (PAK) kecuali dibebaskan sementara menjadi Pelaksana.";
    warnings.push(warn);
    checks.push({
      id: "jabatan",
      label: "Kesesuaian Jenis Jabatan",
      status: "WARNING",
      detail: warn,
    });
  } else if (jalur === "FUNGSIONAL" && user.jenis_jabatan !== "FUNGSIONAL") {
    const warn =
      "Profil jabatan Anda belum tercatat Fungsional. Pastikan SK Jabatan Fungsional & PAK sudah tersedia di Brankas atau perbarui Profil.";
    warnings.push(warn);
    checks.push({
      id: "jabatan",
      label: "Kesesuaian Jenis Jabatan",
      status: "WARNING",
      detail: warn,
    });
  } else {
    checks.push({
      id: "jabatan",
      label: "Kesesuaian Jenis Jabatan",
      status: "PASS",
      detail:
        jalur === "FUNGSIONAL" && isFungsionalRankJenjangChange(currentRankCode, nextRank.kode_golongan)
          ? `Transisi ${currentRankCode} → ${nextRank.kode_golongan} terdeteksi sebagai naik jenjang jabatan fungsional.`
          : `Jabatan (${user.jenis_jabatan ?? "PNS"}) sesuai untuk jalur ${jalur}.`,
    });
  }

  // 4. Cek Duplikasi Periode
  if (duplicateInPeriod) {
    const msg = `Periode ini sudah memiliki usulan aktif (${duplicateInPeriod.jenis_kp} · ${duplicateInPeriod.status}).`;
    blockers.push(msg);
    checks.push({
      id: "periode",
      label: "Ketersediaan Periode",
      status: "BLOCK",
      detail: msg,
    });
  }

  return {
    isEligible: blockers.length === 0,
    blockers,
    warnings,
    checks,
    monthsInRank,
    requiredMonths,
    pangkatDurationText,
  };
}

export interface VerificatorProposalSummary {
  intentTitle: string;
  durationText: string;
  requiredMonths: number;
  durationOk: boolean;
  eduOk: boolean;
  eduDetail: string;
  validDocs: number;
  rejectedDocs: number;
  totalDocs: number;
}

/** Menghasilkan judul maksud pengajuan berbahasa jelas agar Umpeg & BKPSDM langsung paham keperluan pemohon. */
export function formatKpIntentSummary(proposal: KpProposalItem): string {
  if (proposal.jalur_detail_label) return proposal.jalur_detail_label;
  switch (proposal.jenis_kp) {
    case "REGULER":
      return "KP Reguler (Staf / Pelaksana)";
    case "STRUKTURAL":
      return "KP Struktural (Pejabat Eselon)";
    case "FUNGSIONAL":
      return "KP Fungsional (Wajib PAK)";
    case "PI":
      return "KP Penyesuaian Ijazah";
    case "TUBEL":
      return "KP Tugas Belajar";
    case "PENGABDIAN":
      return "KP Pengabdian (Pra-Pensiun)";
  }
}

/** Ringkasan cek syarat otomatis dari data usulan untuk membantu Umpeg OPD dan BKPSDM. */
export function analyzeProposalForVerificator(
  proposal: KpProposalItem,
): VerificatorProposalSummary {
  const months = calcMonthsBetweenIsoAndPeriod(proposal.tmt_pangkat, proposal.periode_id);
  const requiredMonths =
    proposal.jenis_kp === "REGULER" || proposal.jenis_kp === "TUBEL"
      ? 48
      : proposal.jenis_kp === "FUNGSIONAL"
        ? 24
        : 12;

  const durationText =
    months === null
      ? "TMT belum lengkap"
      : `${Math.floor(Math.max(months, 0) / 12)} thn ${Math.max(months, 0) % 12} bln`;
  const durationOk = months !== null ? months >= requiredMonths : false;

  const eduUpper = proposal.pendidikan.toUpperCase();
  const maxEduOrder = eduUpper.includes("S-3") || eduUpper.includes("DOKTOR")
    ? 14
    : eduUpper.includes("S-2") || eduUpper.includes("MAGISTER")
      ? 13
      : eduUpper.includes("S-1") || eduUpper.includes("D-IV") || eduUpper.includes("SARJANA")
        ? 12
        : eduUpper.includes("D-III") || eduUpper.includes("DIPLOMA III")
          ? 11
          : 10;

  const targetRankObj = MASTER_RANKS.find((r) => r.kode_golongan === proposal.golongan_tujuan);
  const eduOk =
    proposal.jenis_kp !== "REGULER" ||
    !targetRankObj ||
    targetRankObj.sort_order <= maxEduOrder;

  const eduDetail = eduOk
    ? `${proposal.pendidikan} sesuai target ${proposal.golongan_tujuan}`
    : `${proposal.pendidikan} melebihi batas Reguler ke ${proposal.golongan_tujuan}`;

  const validDocs = proposal.documents.filter((d) => d.status === "VALID").length;
  const rejectedDocs = proposal.documents.filter((d) => d.status === "REJECTED").length;

  return {
    intentTitle: formatKpIntentSummary(proposal),
    durationText,
    requiredMonths,
    durationOk,
    eduOk,
    eduDetail,
    validDocs,
    rejectedDocs,
    totalDocs: proposal.documents.length,
  };
}

