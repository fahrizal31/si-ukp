import { MASTER_RANKS, type VaultDocumentItem } from "@/lib/mock-data";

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

/** Ringkasan payung hukum resmi penyusunan seluruh tempat unggah Brankas Dokumen ASN. */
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
    nama_doc: "SK Pengangkatan & Perjanjian Kerja PPPK",
    category_id: "single",
    category_label: "Identitas & Dasar",
    storage_behavior: "SINGLE",
    defaultYearOrTmt: "TMT Pengangkatan PPPK",
    dasarHukum: "UU No. 20 Tahun 2023 & PP No. 49 Tahun 2018",
    jalurTerkait: "Wajib Semua PPPK",
    placeholderNote: "Surat Keputusan Pengangkatan dan Perjanjian Kerja Pemerintah dengan Perjanjian Kerja.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-perpanjangan",
    kode_doc: "SK_PERPANJANGAN_PPPK",
    nama_doc: "SK Perpanjangan Hubungan Perjanjian Kerja PPPK",
    category_id: "chrono",
    category_label: "Kepangkatan & Gaji",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Periode Perpanjangan",
    dasarHukum: "PP No. 49 Tahun 2018 & PermenPAN-RB 6/2022",
    jalurTerkait: "Evaluasi Kontrak PPPK",
    placeholderNote: "SK evaluasi perpanjangan masa perjanjian kerja berdasarkan kinerja tahunan.",
  },
  {
    slotId: "slot-pppk-kgb",
    kode_doc: "SK_KGB",
    nama_doc: "SK Kenaikan Gaji Berkala (KGB) PPPK",
    category_id: "chrono",
    category_label: "Kepangkatan & Gaji",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "TMT Gaji Berkala",
    dasarHukum: "PermenPAN-RB No. 7 Tahun 2023",
    jalurTerkait: "Kenaikan Gaji Berkala PPPK",
    placeholderNote: "Arsip SK KGB PPPK setiap pemenuhan masa kerja golongan sesuai ketentuan.",
  },
  {
    slotId: "slot-pppk-spmt",
    kode_doc: "SPMT",
    nama_doc: "Surat Pernyataan Melaksanakan Tugas (SPMT) PPPK",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tanggal SPMT",
    dasarHukum: "Peraturan BKN No. 1 Tahun 2019",
    jalurTerkait: "Wajib Administrasi Awal PPPK",
    placeholderNote: "SPMT sebagai dasar pembayaran gaji dan penetapan TMT tugas di unit kerja.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-str",
    kode_doc: "STR_PROFESI",
    nama_doc: "STR / Sertifikat Pendidik / Izin Profesi Aktif",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Masa Berlaku Profesi",
    dasarHukum: "UU No. 17 Tahun 2023 / UU Guru & Dosen",
    jalurTerkait: "Wajib JF Kesehatan & Pendidikan",
    placeholderNote: "Surat Tanda Registrasi, SIP, atau Sertifikat Pendidik sesuai jabatan fungsional.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-ijazah",
    kode_doc: "IJAZAH_DIII",
    nama_doc: "Ijazah & Transkrip Nilai Pengangkatan PPPK",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "CHRONOLOGICAL",
    defaultYearOrTmt: "Tahun Kelulusan",
    dasarHukum: "PP No. 49 Tahun 2018",
    jalurTerkait: "Wajib Arsip Pendidikan PPPK",
    placeholderNote: "Ijazah dan transkrip nilai resmi yang digunakan saat penetapan NI PPPK.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-skp-2026",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "SKP e-Kinerja PPPK Tahun 2026",
    category_id: "yearly",
    category_label: "Kinerja SKP",
    storage_behavior: "PERIODIC_YEARLY",
    defaultYearOrTmt: "2026",
    dasarHukum: "PermenPAN-RB No. 6 Tahun 2022",
    jalurTerkait: "Evaluasi Kinerja Tahunan PPPK",
    placeholderNote: "Penilaian SKP e-Kinerja PPPK tahun 2026 PDF ber-TTE.",
    isCoreMandatory: true,
  },
  {
    slotId: "slot-pppk-skp-2025",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "SKP e-Kinerja PPPK Tahun 2025",
    category_id: "yearly",
    category_label: "Kinerja SKP",
    storage_behavior: "PERIODIC_YEARLY",
    defaultYearOrTmt: "2025",
    dasarHukum: "PermenPAN-RB No. 6 Tahun 2022",
    jalurTerkait: "Evaluasi Kinerja Tahunan PPPK",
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
    // Kompatibilitas dengan mock SK_KP_TERAKHIR yang menyebut "(III/c)"
    if (
      doc.kode_doc === "SK_KP_TERAKHIR" &&
      doc.nama_doc.toUpperCase().includes(slot.rankCode.toUpperCase())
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

const COMMON_SK_PANGKAT_SLOT: KpRequirementSlot = {
  slotKey: "sk_pangkat",
  label: "SK Kenaikan Pangkat Terakhir",
  standardRule: "Standar: hanya menerima SK Kenaikan Pangkat (I/a–IV/e) atau SK PNS/CPNS dari Brankas.",
  allowedKodeDocs: ["SK_KP_TERAKHIR", "SK_PNS", "SK_CPNS"],
  allowedKodePrefixes: ["SK_KP_"],
  required: true,
};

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
  standardRule: "Standar: dokumen SKP e-Kinerja tahun pembanding (2 tahun terakhir berturut-turut).",
  allowedKodeDocs: ["SKP_TAHUNAN"],
  required: true,
};

export function getKpJalurStandardSpec(
  jalur: KpJalurType,
  isNaikJenjang = true,
): KpJalurStandardSpec {
  switch (jalur) {
    case "REGULER":
      return {
        jalur,
        singleNote:
          "Standar KP Reguler (PP 11/2017 & PerBKN 2/2025): melampirkan SK Pangkat Terakhir, SKP 2 tahun terakhir, serta Ijazah sesuai batas jenjang reguler.",
        slots: [
          COMMON_SK_PANGKAT_SLOT,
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
            label: "STLUD Tk. I / Surat Keterangan Atasan (Opsional)",
            standardRule: "Khusus pindah ruang II/d → III/a (STLUD Tk. I) atau kondisi PerBKN 2/2025.",
            allowedKodeDocs: ["STLUD_TK1", "SURAT_ATASAN"],
            required: false,
          },
        ],
      };

    case "STRUKTURAL":
      return {
        jalur,
        orGroupTitle: "Syarat Khusus Struktural & Golongan IV/a (Pilih Salah Satu)",
        slots: [
          COMMON_SK_PANGKAT_SLOT,
          COMMON_SKP_1_SLOT,
          COMMON_SKP_2_SLOT,
          {
            slotKey: "sk_jabatan_struktural",
            label: "SK Jabatan Struktural / Surat Pelantikan / SPMT",
            standardRule: "Standar: hanya SK Jabatan, Surat Pernyataan Pelantikan, atau SPMT dari Brankas.",
            allowedKodeDocs: ["SK_JABATAN", "SP_PELANTIKAN", "SPMT"],
            required: true,
          },
          {
            slotKey: "struktural_opt_a",
            label: "Sertifikat Diklatpim III / PKA / PKN",
            standardRule: "Standar: hanya sertifikat Diklat Kepemimpinan (PKP/PKA/PKN) yang sah.",
            allowedKodeDocs: ["DIKLATPIM_PKA"],
            required: true,
            orGroup: "A",
            orOptionTitle: "Diklatpim III / PKA",
            orOptionSub: "Dipilih langsung dari Brankas",
          },
          {
            slotKey: "struktural_opt_b",
            label: "STLUD Tingkat II atau Ijazah Magister (S-2/S-3)",
            standardRule: "Standar: menerima STLUD Tk. II atau Ijazah S-2/S-3 pengakuan resmi.",
            allowedKodeDocs: ["STLUD_TK2", "IJAZAH_S2", "IJAZAH_S3"],
            required: true,
            orGroup: "B",
            orOptionTitle: "STLUD Tk. II atau Ijazah S-2",
            orOptionSub: "Melengkapi SK Pelantikan Jabatan Struktural",
          },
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
          COMMON_SK_PANGKAT_SLOT,
          COMMON_SKP_1_SLOT,
          COMMON_SKP_2_SLOT,
          {
            slotKey: "pak_fungsional",
            label: "Penetapan Angka Kredit (PAK Integrasi / Konversi)",
            standardRule: "Standar: wajib PAK Integrasi/Konversi atau SK Jabatan Fungsional berstatus valid.",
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
          COMMON_SK_PANGKAT_SLOT,
          {
            ...COMMON_SKP_1_SLOT,
            label: "SKP e-Kinerja 1 Tahun Terakhir",
          },
          {
            slotKey: "ijazah_pi",
            label: "Ijazah & Transkrip Nilai Lebih Tinggi",
            standardRule: "Standar: ijazah S-1/D-IV, S-2, atau S-3 legal sesuai target penyesuaian.",
            allowedKodeDocs: ["IJAZAH_TERAKHIR", "IJAZAH_S2", "IJAZAH_S3", "IJAZAH_SMA"],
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
            orOptionSub: "Untuk pegawai tugas belajar mandiri / izin belajar",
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
          COMMON_SK_PANGKAT_SLOT,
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
          COMMON_SK_PANGKAT_SLOT,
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

/** Memeriksa apakah dokumen dari Brankas memenuhi standar jenis slot persyaratan KP. */
export function isVaultDocAllowedForKpSlot(
  doc: VaultDocumentItem,
  slot: KpRequirementSlot,
): boolean {
  if (slot.allowedKodeDocs.includes(doc.kode_doc)) return true;
  if (slot.allowedKodePrefixes?.some((prefix) => doc.kode_doc.startsWith(prefix))) {
    return true;
  }
  return false;
}

