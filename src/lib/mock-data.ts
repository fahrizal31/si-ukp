import type {
  EmployeeSession,
  MasterEducationLevel,
  MasterEselon,
  MasterRank,
} from "@/lib/api";

export type PersonaKey =
  | "pns_bts"
  | "pppk_gate"
  | "admin_umpeg"
  | "superadmin";

export interface DemoPersona {
  key: PersonaKey;
  label: string;
  badge: string;
  pastelBg: string;
  defaultRoute: string;
  description: string;
  user: EmployeeSession;
}

export interface VaultDocumentItem {
  id: string;
  owner_nip: string;
  owner_name: string;
  owner_opd_id?: string;
  owner_opd_nama?: string;
  kode_doc: string;
  nama_doc: string;
  category_id: "single" | "chrono" | "jabatan" | "pendidikan" | "yearly";
  category_label: string;
  storage_behavior: "SINGLE" | "CHRONOLOGICAL" | "PERIODIC_YEARLY";
  standardized_filename: string;
  nomor_dokumen: string;
  tmt_or_year: string;
  size_label: string;
  version: number;
  status_verifikasi: "VERIFIED_OFFICIAL" | "VERIFIED_UMPEG" | "UNVERIFIED" | "REJECTED";
  compression_status: "COMPLETED" | "SKIPPED_TTE" | "PENDING" | "FAILED";
  is_locked: boolean;
  catatan_revisi?: string;
  archived_versions: {
    version: number;
    filename: string;
    uploaded_at: string;
    size_label: string;
  }[];
}

export interface ProposalDocumentItem {
  id: string;
  kode_doc: string;
  label: string;
  filename: string;
  source: "AUTO_ATTACH_VAULT" | "EPHEMERAL_UPLOAD" | "REVISED_BTS";
  status: "VALID" | "PENDING" | "REJECTED";
  requirement_group?: string;
  catatan_verifikator?: string;
  preview_subtitle: string;
}

export interface KpProposalItem {
  id: string;
  nip: string;
  nama_lengkap: string;
  opd_id: string;
  nama_opd: string;
  sub_unit_kerja?: string;
  jabatan?: string;
  periode_id: string;
  periode_label: string;
  jenis_kp: "REGULER" | "STRUKTURAL" | "FUNGSIONAL" | "PI" | "TUBEL" | "PENGABDIAN";
  golongan_asal: string;
  golongan_tujuan: string;
  tmt_pangkat: string;
  pendidikan: string;
  status:
    | "DRAFT"
    | "SUBMITTED"
    | "REVISION"
    | "APPROVED_UMPEG"
    | "READY_FOR_BKPSDM"
    | "PROSES_SIASN"
    | "BTS_BKN"
    | "TMS"
    | "SK_TERBIT";
  surat_pengantar_id?: string | null;
  surat_pengantar_nomor?: string | null;
  assigned_bkpsdm_nip?: string | null;
  assigned_bkpsdm_name?: string | null;
  bts_deadline_at?: string | null;
  bts_note?: string | null;
  is_myasn_declared: boolean;
  is_hukdis_clear: boolean;
  is_profile_verified: boolean;
  jalur_detail_label?: string;
  catatan_pemohon?: string;
  documents: ProposalDocumentItem[];
}

export interface SuratPengantarItem {
  id: string;
  opd_id: string;
  opd_nama: string;
  periode_label: string;
  nomor_surat: string;
  tanggal_surat: string;
  penandatangan_status: "DEFINITIF" | "PLT" | "PLH";
  penandatangan_jabatan: string;
  status: "DRAFT" | "SIGNED_UPLOADED" | "REVOKED";
  proposal_count: number;
  proposal_ids: string[];
}

export interface SkTerbitKeuanganItem {
  id: string;
  nip: string;
  nama_lengkap: string;
  initials: string;
  golongan_asal: string;
  golongan_tujuan: string;
  periode_label: string;
  tmt_baru: string;
  tanggal_sk_terbit: string;
  nomor_sk: string;
  opd_asal: string;
  opd_sekarang: string;
  is_mutasi_masuk: boolean;
  is_gaji_processed: boolean;
  processed_at?: string;
}

export interface KpPeriodItem {
  id: string;
  label: string;
  cutoffOpd: string;
  cutoffBkpsdm: string;
  skpBaseYear: number;
  status: "AKTIF" | "SEGERA" | "TUTUP";
}

export interface KpRuleItem {
  id: string;
  jenis_kp: string;
  target_rank: string;
  condition_context: string;
  requirement_group: string;
  doc_names: string;
  required_count: number;
  is_mandatory: boolean;
}

export interface NotificationLogItem {
  id: string;
  recipient_nip: string;
  channel: "WHATSAPP" | "EMAIL";
  recipient_name: string;
  recipient_contact: string;
  subject: string;
  target_route: string;
  status: "SENT" | "FAILED" | "QUEUED";
  timestamp: string;
}

export interface AuditLogItem {
  id: string;
  action: "VERIFY" | "VIEW" | "DOWNLOAD" | "LOCK" | "REJECT";
  document_name: string;
  actor_role: string;
  ip_address: string;
  timestamp: string;
}

/** Mengambil 2 inisial nama dengan mengabaikan gelar depan/belakang. */
export function getPersonInitials(fullName: string): string {
  const withoutBackDegrees = fullName.split(",")[0] ?? fullName;
  const prefixes = new Set(["DRS.", "DR.", "IR.", "H.", "HJ.", "PROF."]);
  const words = withoutBackDegrees
    .trim()
    .split(/\s+/)
    .filter((w) => Boolean(w) && !prefixes.has(w.toUpperCase()));
  if (words.length === 0) return "AS";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function formatRoleLabel(role: EmployeeSession["role"]): string {
  const map: Record<EmployeeSession["role"], string> = {
    PEGAWAI: "Pegawai",
    ADMIN_UMPEG: "Admin Umpeg OPD",
    VERIFIKATOR_BKPSDM: "Superadmin BKPSDM",
    BENDAHARA_GAJI: "Bendahara Gaji (Segera Hadir)",
    SUPERADMIN: "Superadmin BKPSDM",
  };
  return map[role];
}

export function formatProposalStatus(status: KpProposalItem["status"]): string {
  const map: Record<KpProposalItem["status"], string> = {
    DRAFT: "Draf",
    SUBMITTED: "Menunggu Umpeg",
    REVISION: "Perlu Revisi",
    APPROVED_UMPEG: "Disetujui Umpeg",
    READY_FOR_BKPSDM: "Siap Diperiksa BKPSDM",
    PROSES_SIASN: "Proses SIASN",
    BTS_BKN: "Perbaikan BKN (BTS)",
    TMS: "Ditolak (TMS)",
    SK_TERBIT: "SK Terbit",
  };
  return map[status];
}

export function formatVaultStatus(status: VaultDocumentItem["status_verifikasi"]): string {
  const map: Record<VaultDocumentItem["status_verifikasi"], string> = {
    VERIFIED_OFFICIAL: "Sah BKN",
    VERIFIED_UMPEG: "Terverifikasi Umpeg",
    UNVERIFIED: "Menunggu Verifikasi",
    REJECTED: "Perlu Perbaikan",
  };
  return map[status];
}

export function formatCompressionLabel(status: VaultDocumentItem["compression_status"]): string {
  const map: Record<VaultDocumentItem["compression_status"], string> = {
    COMPLETED: "Terkompresi",
    SKIPPED_TTE: "Asli (TTE)",
    PENDING: "Diproses",
    FAILED: "Gagal Kompresi",
  };
  return map[status];
}

/** Mengembalikan daftar arsip brankas sesuai status kepegawaian (PPPK vs PNS) dari state yang dapat ditambah, diedit, dan dihapus dinamis. */
export function getPersonalVaultDocs(
  user: EmployeeSession,
  defaultDocs: VaultDocumentItem[],
): VaultDocumentItem[] {
  if (user.status_kepegawaian === "PPPK") {
    return defaultDocs.filter((d) => d.id.startsWith("pppk-") || d.owner_nip === user.nip);
  }
  return defaultDocs.filter((d) => !d.id.startsWith("pppk-"));
}

export const MASTER_RANKS: MasterRank[] = [
  { id: 1, kode_golongan: "I/a", nama_pangkat: "Juru Muda", sort_order: 1 },
  { id: 2, kode_golongan: "I/b", nama_pangkat: "Juru Muda Tk. I", sort_order: 2 },
  { id: 3, kode_golongan: "I/c", nama_pangkat: "Juru", sort_order: 3 },
  { id: 4, kode_golongan: "I/d", nama_pangkat: "Juru Tk. I", sort_order: 4 },
  { id: 5, kode_golongan: "II/a", nama_pangkat: "Pengatur Muda", sort_order: 5 },
  { id: 6, kode_golongan: "II/b", nama_pangkat: "Pengatur Muda Tk. I", sort_order: 6 },
  { id: 7, kode_golongan: "II/c", nama_pangkat: "Pengatur", sort_order: 7 },
  { id: 8, kode_golongan: "II/d", nama_pangkat: "Pengatur Tk. I", sort_order: 8 },
  { id: 9, kode_golongan: "III/a", nama_pangkat: "Penata Muda", sort_order: 9 },
  { id: 10, kode_golongan: "III/b", nama_pangkat: "Penata Muda Tk. I", sort_order: 10 },
  { id: 11, kode_golongan: "III/c", nama_pangkat: "Penata", sort_order: 11 },
  { id: 12, kode_golongan: "III/d", nama_pangkat: "Penata Tk. I", sort_order: 12 },
  { id: 13, kode_golongan: "IV/a", nama_pangkat: "Pembina", sort_order: 13 },
  { id: 14, kode_golongan: "IV/b", nama_pangkat: "Pembina Tk. I", sort_order: 14 },
  { id: 15, kode_golongan: "IV/c", nama_pangkat: "Pembina Utama Muda", sort_order: 15 },
  { id: 16, kode_golongan: "IV/d", nama_pangkat: "Pembina Utama Madya", sort_order: 16 },
  { id: 17, kode_golongan: "IV/e", nama_pangkat: "Pembina Utama", sort_order: 17 },
];

export function getNextRank(currentRankId?: number | null): MasterRank {
  const idx = MASTER_RANKS.findIndex((r) => r.id === currentRankId);
  if (idx >= 0 && idx < MASTER_RANKS.length - 1) return MASTER_RANKS[idx + 1];
  return MASTER_RANKS[MASTER_RANKS.length - 1];
}

export const MASTER_EDUCATION_LEVELS: MasterEducationLevel[] = [
  { id: 4, kode_pendidikan: "SMA", nama_jenjang: "SMA / Sederajat", urutan: 4, max_regular_rank_id: 10 },
  { id: 6, kode_pendidikan: "D-III", nama_jenjang: "Diploma III", urutan: 6, max_regular_rank_id: 11 },
  { id: 8, kode_pendidikan: "S-1", nama_jenjang: "Sarjana (S-1) / D-IV", urutan: 8, max_regular_rank_id: 12 },
  { id: 9, kode_pendidikan: "S-2", nama_jenjang: "Magister (S-2)", urutan: 9, max_regular_rank_id: 13 },
  { id: 10, kode_pendidikan: "S-3", nama_jenjang: "Doktor (S-3)", urutan: 10, max_regular_rank_id: 14 },
];

export const MASTER_ESELONS: MasterEselon[] = [
  { id: 1, kode_eselon: "II.a", nama_eselon: "Jabatan Pimpinan Tinggi Pratama", min_rank_id: 14, max_rank_id: 15 },
  { id: 3, kode_eselon: "III.a", nama_eselon: "Jabatan Administrator", min_rank_id: 12, max_rank_id: 14 },
  { id: 5, kode_eselon: "IV.a", nama_eselon: "Jabatan Pengawas", min_rank_id: 10, max_rank_id: 12 },
  { id: 9, kode_eselon: "NON_ESELON", nama_eselon: "Non-Eselon (JF / Pelaksana)", min_rank_id: null, max_rank_id: null },
];

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    key: "pns_bts",
    label: "Pegawai PNS",
    badge: "PNS",
    pastelBg: "#fbe57a",
    defaultRoute: "/dashboard",
    description: "Kelola arsip dokumen dan pengajuan kenaikan pangkat.",
    user: {
      nip: "199004122015032001",
      nama_lengkap: "Rina Kusuma, S.Kom",
      role: "PEGAWAI",
      status_kepegawaian: "PNS",
      opd_id: "opd-dinkes",
      nama_opd: "Dinas Kesehatan",
      sub_unit_kerja: "Bidang Pelayanan & Sistem Informasi Kesehatan",
      current_rank_id: 11,
      current_rank: { id: 11, kode_golongan: "III/c", nama_pangkat: "Penata", sort_order: 11 },
      tmt_pangkat_terakhir: "2023-04-01",
      jenis_jabatan: "FUNGSIONAL",
      nama_jabatan: "Pranata Komputer Ahli Muda",
      eselon_id: 9,
      eselon: MASTER_ESELONS[3],
      tmt_jabatan: "2024-03-01",
      tmt_pelantikan: null,
      education_level_id: 8,
      education_level: MASTER_EDUCATION_LEVELS[2],
      no_whatsapp: "081234567890",
      email: "rina.kusuma@pemda.go.id",
      must_change_password: false,
      is_profile_completed: true,
      is_profile_verified: true,
    },
  },
  {
    key: "pppk_gate",
    label: "Pegawai PPPK",
    badge: "PPPK",
    pastelBg: "#f7f7f8",
    defaultRoute: "/dashboard",
    description: "Pengelolaan profil pegawai dan arsip dokumen di Brankas.",
    user: {
      nip: "199608142024021003",
      nama_lengkap: "Ahmad Rizal, A.Md.Kep",
      role: "PEGAWAI",
      status_kepegawaian: "PPPK",
      opd_id: "opd-dinkes",
      nama_opd: "Dinas Kesehatan",
      sub_unit_kerja: "UPT Puskesmas Kota",
      current_rank_id: 7,
      current_rank: { id: 7, kode_golongan: "II/c", nama_pangkat: "Pengatur", sort_order: 7 },
      tmt_pangkat_terakhir: "2024-02-01",
      jenis_jabatan: "FUNGSIONAL",
      nama_jabatan: "Perawat Terampil",
      eselon_id: 9,
      eselon: MASTER_ESELONS[3],
      tmt_jabatan: "2024-02-01",
      tmt_pelantikan: null,
      education_level_id: 6,
      education_level: MASTER_EDUCATION_LEVELS[1],
      no_whatsapp: "081398761234",
      email: "ahmad.rizal@pemda.go.id",
      must_change_password: false,
      is_profile_completed: false,
      is_profile_verified: false,
    },
  },
  {
    key: "admin_umpeg",
    label: "Admin Umpeg OPD",
    badge: "OPD",
    pastelBg: "#fff3b8",
    defaultRoute: "/umpeg",
    description: "Verifikasi berkas unit kerja dan buat Surat Pengantar OPD.",
    user: {
      nip: "198506102011012008",
      nama_lengkap: "Dewi Anggraini, S.AP",
      role: "ADMIN_UMPEG",
      status_kepegawaian: "PNS",
      opd_id: "opd-dinkes",
      nama_opd: "Dinas Kesehatan",
      sub_unit_kerja: "Subbagian Umum & Kepegawaian",
      current_rank_id: 11,
      current_rank: { id: 11, kode_golongan: "III/c", nama_pangkat: "Penata", sort_order: 11 },
      tmt_pangkat_terakhir: "2022-10-01",
      jenis_jabatan: "STRUKTURAL",
      nama_jabatan: "Kepala Sub Bagian Umum dan Kepegawaian",
      eselon_id: 5,
      eselon: MASTER_ESELONS[2],
      tmt_jabatan: "2023-06-01",
      tmt_pelantikan: "2023-06-05",
      education_level_id: 8,
      education_level: MASTER_EDUCATION_LEVELS[2],
      no_whatsapp: "081122334455",
      email: "umpeg.dinkes@pemda.go.id",
      must_change_password: false,
      is_profile_completed: true,
      is_profile_verified: true,
    },
  },
  {
    key: "superadmin",
    label: "Superadmin BKPSDM",
    badge: "BKPSDM",
    pastelBg: "#e6e6ea",
    defaultRoute: "/bkpsdm",
    description: "Pemeriksaan berkas lintas OPD, pembaruan SIASN, dan pengaturan sistem.",
    user: {
      nip: "199001012020011001",
      nama_lengkap: "Drs. Wahyu Pratama, M.AP",
      role: "SUPERADMIN",
      status_kepegawaian: "PNS",
      opd_id: "opd-bkpsdm",
      nama_opd: "BKPSDM",
      sub_unit_kerja: "Bidang Kepangkatan, Mutasi & Informasi ASN",
      current_rank_id: 14,
      current_rank: { id: 14, kode_golongan: "IV/b", nama_pangkat: "Pembina Tk. I", sort_order: 14 },
      tmt_pangkat_terakhir: "2022-04-01",
      jenis_jabatan: "STRUKTURAL",
      nama_jabatan: "Kepala Bidang Mutasi & Kepangkatan",
      eselon_id: 3,
      eselon: MASTER_ESELONS[1],
      tmt_jabatan: "2022-05-01",
      tmt_pelantikan: "2022-05-04",
      education_level_id: 9,
      education_level: MASTER_EDUCATION_LEVELS[3],
      no_whatsapp: "081100001001",
      email: "bkpsdm@pemda.go.id",
      must_change_password: false,
      is_profile_completed: true,
      is_profile_verified: true,
    },
  },
];

export const BENDAHARA_COMING_SOON_TASKS = [
  {
    step: "1",
    title: "Pantau Daftar Pegawai SK Terbit per OPD",
    detail:
      "Melihat otomatis daftar ASN di OPD bersangkutan yang status usulan KP-nya sudah SK Terbit, termasuk penanda bila terjadi mutasi masuk OPD pasca-pengusulan.",
  },
  {
    step: "2",
    title: "Unduh Khusus SK Kenaikan Pangkat Final (UU PDP)",
    detail:
      "Mengunduh salinan resmi SK KP terbaru sebagai dasar administrasi penyesuaian gaji tanpa membuka akses ke berkas pribadi pegawai (KTP, Ijazah, SKP).",
  },
  {
    step: "3",
    title: "Konfirmasi Penyesuaian Gaji Pokok",
    detail:
      "Menandai status 'Gaji Sudah Diproses' setelah perubahan gaji pokok pada aplikasi penggajian selesai sehingga progress langsung tercatat di linimasa pegawai.",
  },
];

export const KP_PERIODS_2027: KpPeriodItem[] = [
  { id: "2027-01", label: "Periode 1 Januari 2027", cutoffOpd: "15 Nov 2026", cutoffBkpsdm: "30 Nov 2026", skpBaseYear: 2025, status: "TUTUP" },
  { id: "2027-02", label: "Periode 1 Februari 2027", cutoffOpd: "15 Des 2026", cutoffBkpsdm: "30 Des 2026", skpBaseYear: 2025, status: "TUTUP" },
  { id: "2027-03", label: "Periode 1 Maret 2027", cutoffOpd: "15 Jan 2027", cutoffBkpsdm: "30 Jan 2027", skpBaseYear: 2026, status: "TUTUP" },
  { id: "2027-04", label: "Periode 1 April 2027", cutoffOpd: "15 Feb 2027", cutoffBkpsdm: "28 Feb 2027", skpBaseYear: 2026, status: "AKTIF" },
  { id: "2027-05", label: "Periode 1 Mei 2027", cutoffOpd: "15 Mar 2027", cutoffBkpsdm: "30 Mar 2027", skpBaseYear: 2026, status: "SEGERA" },
  { id: "2027-06", label: "Periode 1 Juni 2027", cutoffOpd: "15 Apr 2027", cutoffBkpsdm: "30 Apr 2027", skpBaseYear: 2026, status: "SEGERA" },
  { id: "2027-07", label: "Periode 1 Juli 2027", cutoffOpd: "15 Mei 2027", cutoffBkpsdm: "30 Mei 2027", skpBaseYear: 2026, status: "SEGERA" },
  { id: "2027-08", label: "Periode 1 Agustus 2027", cutoffOpd: "15 Jun 2027", cutoffBkpsdm: "30 Jun 2027", skpBaseYear: 2026, status: "SEGERA" },
  { id: "2027-09", label: "Periode 1 September 2027", cutoffOpd: "15 Jul 2027", cutoffBkpsdm: "30 Jul 2027", skpBaseYear: 2026, status: "SEGERA" },
  { id: "2027-10", label: "Periode 1 Oktober 2027", cutoffOpd: "15 Agu 2027", cutoffBkpsdm: "30 Agu 2027", skpBaseYear: 2026, status: "SEGERA" },
  { id: "2027-11", label: "Periode 1 November 2027", cutoffOpd: "15 Sep 2027", cutoffBkpsdm: "30 Sep 2027", skpBaseYear: 2026, status: "SEGERA" },
  { id: "2027-12", label: "Periode 1 Desember 2027", cutoffOpd: "15 Okt 2027", cutoffBkpsdm: "30 Okt 2027", skpBaseYear: 2026, status: "SEGERA" },
];

export const INITIAL_VAULT_DOCUMENTS: VaultDocumentItem[] = [
  {
    id: "doc-1",
    owner_nip: "199004122015032001",
    owner_name: "Rina Kusuma, S.Kom",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "SK_CPNS",
    nama_doc: "SK Pengangkatan CPNS",
    category_id: "single",
    category_label: "Identitas & Dasar",
    storage_behavior: "SINGLE",
    standardized_filename: "SK_CPNS_199004122015032001.pdf",
    nomor_dokumen: "813/102/BKD/2015",
    tmt_or_year: "TMT 01 Mar 2015",
    size_label: "840 KB",
    version: 1,
    status_verifikasi: "VERIFIED_OFFICIAL",
    compression_status: "COMPLETED",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "doc-2",
    owner_nip: "199004122015032001",
    owner_name: "Rina Kusuma, S.Kom",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "SK_KP_TERAKHIR",
    nama_doc: "SK Kenaikan Pangkat Terakhir (III/c)",
    category_id: "chrono",
    category_label: "Kepangkatan & Gaji",
    storage_behavior: "CHRONOLOGICAL",
    standardized_filename: "SK_KP_IIIC_199004122015032001.pdf",
    nomor_dokumen: "823.3/045/BKPSDM/2023",
    tmt_or_year: "TMT 01 Apr 2023",
    size_label: "1.12 MB",
    version: 2,
    status_verifikasi: "VERIFIED_UMPEG",
    compression_status: "COMPLETED",
    is_locked: true,
    archived_versions: [
      {
        version: 1,
        filename: "SK_KP_IIIC_199004122015032001_v1_ARSIP.pdf",
        uploaded_at: "14 Nov 2025",
        size_label: "3.40 MB",
      },
    ],
  },
  {
    id: "doc-2b",
    owner_nip: "199004122015032001",
    owner_name: "Rina Kusuma, S.Kom",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "SK_KP_IIIB",
    nama_doc: "SK Kenaikan Pangkat Gol. III/b (Penata Muda Tk. I)",
    category_id: "chrono",
    category_label: "Kepangkatan & Gaji",
    storage_behavior: "CHRONOLOGICAL",
    standardized_filename: "SK_KP_IIIB_199004122015032001.pdf",
    nomor_dokumen: "823.3/118/BKPSDM/2021",
    tmt_or_year: "TMT 01 Apr 2021",
    size_label: "980 KB",
    version: 1,
    status_verifikasi: "VERIFIED_OFFICIAL",
    compression_status: "COMPLETED",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "doc-2a",
    owner_nip: "199004122015032001",
    owner_name: "Rina Kusuma, S.Kom",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "SK_KP_IIIA",
    nama_doc: "SK Kenaikan Pangkat Gol. III/a (Penata Muda)",
    category_id: "chrono",
    category_label: "Kepangkatan & Gaji",
    storage_behavior: "CHRONOLOGICAL",
    standardized_filename: "SK_KP_IIIA_199004122015032001.pdf",
    nomor_dokumen: "823.3/064/BKPSDM/2019",
    tmt_or_year: "TMT 01 Apr 2019",
    size_label: "910 KB",
    version: 1,
    status_verifikasi: "VERIFIED_OFFICIAL",
    compression_status: "COMPLETED",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "doc-3",
    owner_nip: "198805122014021001",
    owner_name: "Budi Santoso, S.Sos",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "SKP e-Kinerja Tahun 2025",
    category_id: "yearly",
    category_label: "Kinerja SKP",
    storage_behavior: "PERIODIC_YEARLY",
    standardized_filename: "SKP_2025_198805122014021001.pdf",
    nomor_dokumen: "eKinerja-TTE-2025-991",
    tmt_or_year: "Tahun 2025",
    size_label: "1.45 MB",
    version: 1,
    status_verifikasi: "UNVERIFIED",
    compression_status: "SKIPPED_TTE",
    is_locked: false,
    archived_versions: [],
  },
  {
    id: "doc-4",
    owner_nip: "199004122015032001",
    owner_name: "Rina Kusuma, S.Kom",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "SKP e-Kinerja Tahun 2024",
    category_id: "yearly",
    category_label: "Kinerja SKP",
    storage_behavior: "PERIODIC_YEARLY",
    standardized_filename: "SKP_2024_199004122015032001.pdf",
    nomor_dokumen: "eKinerja-TTE-2024-410",
    tmt_or_year: "Tahun 2024",
    size_label: "1.28 MB",
    version: 1,
    status_verifikasi: "VERIFIED_UMPEG",
    compression_status: "SKIPPED_TTE",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "doc-5",
    owner_nip: "199004122015032001",
    owner_name: "Rina Kusuma, S.Kom",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "IJAZAH_TERAKHIR",
    nama_doc: "Ijazah & Transkrip Nilai S-1",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "SINGLE",
    standardized_filename: "IJAZAH_S1_199004122015032001.pdf",
    nomor_dokumen: "UNIV-028199/2013",
    tmt_or_year: "Lulus 2013",
    size_label: "960 KB",
    version: 1,
    status_verifikasi: "VERIFIED_OFFICIAL",
    compression_status: "COMPLETED",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "doc-6",
    owner_nip: "199004122015032001",
    owner_name: "Rina Kusuma, S.Kom",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "PAK_KONVERSI",
    nama_doc: "PAK Integrasi / Konversi Fungsional",
    category_id: "jabatan",
    category_label: "Jabatan & Kompetensi",
    storage_behavior: "CHRONOLOGICAL",
    standardized_filename: "PAK_2025_199004122015032001.pdf",
    nomor_dokumen: "PAK/DINKES/882/2025",
    tmt_or_year: "TMT 31 Des 2025",
    size_label: "720 KB",
    version: 1,
    status_verifikasi: "REJECTED",
    compression_status: "COMPLETED",
    is_locked: false,
    catatan_revisi: "Halaman ke-2 penetapan angka kredit terpotong di tepi kanan. Mohon pindai ulang dengan jelas.",
    archived_versions: [],
  },
  {
    id: "doc-7",
    owner_nip: "198807152012121003",
    owner_name: "Hendra Wijaya, S.T.",
    owner_opd_id: "opd-pupr",
    owner_opd_nama: "Dinas PUPR",
    kode_doc: "IJAZAH_S2",
    nama_doc: "Ijazah S-2 Teknik Sipil",
    category_id: "pendidikan",
    category_label: "Pendidikan & Ijazah",
    storage_behavior: "SINGLE",
    standardized_filename: "IJAZAH_S2_198807152012121003.pdf",
    nomor_dokumen: "ITB-S2-7721/2020",
    tmt_or_year: "Lulus 2020",
    size_label: "1.05 MB",
    version: 1,
    status_verifikasi: "VERIFIED_OFFICIAL",
    compression_status: "COMPLETED",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "pppk-1",
    owner_nip: "199608142024021003",
    owner_name: "Ahmad Rizal, A.Md.Kep",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "SK_PPPK",
    nama_doc: "SK Pengangkatan & Perjanjian Kerja (PK) PPPK",
    category_id: "single",
    category_label: "SK & Perjanjian Kerja",
    storage_behavior: "SINGLE",
    standardized_filename: "SK_PPPK_199608142024021003.pdf",
    nomor_dokumen: "810/088/BKPSDM/2024",
    tmt_or_year: "TMT 01 Feb 2024",
    size_label: "920 KB",
    version: 1,
    status_verifikasi: "VERIFIED_OFFICIAL",
    compression_status: "COMPLETED",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "pppk-2",
    owner_nip: "199608142024021003",
    owner_name: "Ahmad Rizal, A.Md.Kep",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "SKP_TAHUNAN",
    nama_doc: "Evaluasi Kinerja PPPK (SKP) Tahun 2025",
    category_id: "yearly",
    category_label: "Evaluasi Kinerja (SKP)",
    storage_behavior: "PERIODIC_YEARLY",
    standardized_filename: "SKP_2025_199608142024021003.pdf",
    nomor_dokumen: "eKinerja-TTE-2025-214",
    tmt_or_year: "Tahun 2025",
    size_label: "1.18 MB",
    version: 1,
    status_verifikasi: "VERIFIED_UMPEG",
    compression_status: "SKIPPED_TTE",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "pppk-3",
    owner_nip: "199608142024021003",
    owner_name: "Ahmad Rizal, A.Md.Kep",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "IJAZAH_DIII",
    nama_doc: "Ijazah & Transkrip Diploma III",
    category_id: "pendidikan",
    category_label: "Ijazah & Kualifikasi",
    storage_behavior: "CHRONOLOGICAL",
    standardized_filename: "IJAZAH_DIII_199608142024021003.pdf",
    nomor_dokumen: "POLTEKKES-0192/2021",
    tmt_or_year: "Lulus 2021",
    size_label: "880 KB",
    version: 1,
    status_verifikasi: "VERIFIED_OFFICIAL",
    compression_status: "COMPLETED",
    is_locked: true,
    archived_versions: [],
  },
  {
    id: "pppk-4",
    owner_nip: "199608142024021003",
    owner_name: "Ahmad Rizal, A.Md.Kep",
    owner_opd_id: "opd-dinkes",
    owner_opd_nama: "Dinas Kesehatan",
    kode_doc: "STR_PROFESI",
    nama_doc: "Surat Tanda Registrasi (STR) Tenaga Kesehatan",
    category_id: "jabatan",
    category_label: "Tugas, Orientasi & Profesi",
    storage_behavior: "CHRONOLOGICAL",
    standardized_filename: "STR_NAKES_199608142024021003.pdf",
    nomor_dokumen: "STR-004912/2024",
    tmt_or_year: "Berlaku s.d. 2029",
    size_label: "740 KB",
    version: 1,
    status_verifikasi: "UNVERIFIED",
    compression_status: "SKIPPED_TTE",
    is_locked: false,
    archived_versions: [],
  },
];

export const INITIAL_PROPOSALS: KpProposalItem[] = [
  {
    id: "prop-bts-rina",
    nip: "199004122015032001",
    nama_lengkap: "Rina Kusuma, S.Kom",
    opd_id: "opd-dinkes",
    nama_opd: "Dinas Kesehatan",
    sub_unit_kerja: "Bidang Pelayanan & Sistem Informasi Kesehatan",
    jabatan: "Pranata Komputer Ahli Muda",
    periode_id: "2027-04",
    periode_label: "1 April 2027",
    jenis_kp: "FUNGSIONAL",
    jalur_detail_label: "KP Fungsional · Tetap Jenjang (PAK)",
    catatan_pemohon: "Mengajukan perbaikan tangkapan layar profil MyASN sesuai TMT III/c terbaru.",
    golongan_asal: "III/c",
    golongan_tujuan: "III/d",
    tmt_pangkat: "2023-04-01",
    pendidikan: "S-1 Teknik Informatika",
    status: "BTS_BKN",
    surat_pengantar_id: "sp-dinkes-1",
    surat_pengantar_nomor: "823/045/DINKES",
    assigned_bkpsdm_nip: "198203152009021002",
    assigned_bkpsdm_name: "Hendra Saputra, M.Si",
    bts_deadline_at: "18 Feb 2027",
    bts_note: "Mohon unggah ulang tangkapan layar profil MyASN terbaru karena tampilan TMT lama masih muncul.",
    is_myasn_declared: true,
    is_hukdis_clear: true,
    is_profile_verified: true,
    documents: [
      {
        id: "pdoc-1",
        kode_doc: "SK_KP_TERAKHIR",
        label: "SK Pangkat Terakhir (III/c)",
        filename: "SK_KP_199004122015032001.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        preview_subtitle: "Diambil otomatis dari Brankas Arsip",
      },
      {
        id: "pdoc-2",
        kode_doc: "SKP_2025",
        label: "SKP e-Kinerja Tahun 2025",
        filename: "SKP_2025_199004122015032001.pdf",
        source: "REVISED_BTS",
        status: "PENDING",
        preview_subtitle: "Berkas perbaikan baru diunggah pegawai — siap disahkan BKN",
      },
      {
        id: "pdoc-3",
        kode_doc: "SS_MYASN",
        label: "Tangkapan Layar Profil MyASN",
        filename: "SS_MYASN_199004122015032001.png",
        source: "EPHEMERAL_UPLOAD",
        status: "REJECTED",
        catatan_verifikator: "Tangkapan layar MyASN masih menampilkan TMT lama; mohon unggah ulang tangkapan layar terbaru.",
        preview_subtitle: "Lampiran khusus pengajuan periode ini",
      },
    ],
  },
  {
    id: "prop-umpeg-budi",
    nip: "198805122014021001",
    nama_lengkap: "Budi Santoso, S.Sos",
    opd_id: "opd-dinkes",
    nama_opd: "Dinas Kesehatan",
    sub_unit_kerja: "Bidang Sumber Daya Kesehatan",
    jabatan: "Analis Kebijakan Ahli Pertama",
    periode_id: "2027-04",
    periode_label: "1 April 2027",
    jenis_kp: "REGULER",
    jalur_detail_label: "KP Reguler · Pelaksana / Staf",
    catatan_pemohon: "Masa kerja golongan III/b genap 4 tahun pada TMT 1 April 2027; SKP 2025 & 2024 terlampir.",
    golongan_asal: "III/b",
    golongan_tujuan: "III/c",
    tmt_pangkat: "2023-04-01",
    pendidikan: "S-1 Administrasi Publik",
    status: "SUBMITTED",
    surat_pengantar_id: null,
    surat_pengantar_nomor: null,
    is_myasn_declared: true,
    is_hukdis_clear: true,
    is_profile_verified: false,
    documents: [
      {
        id: "udoc-1",
        kode_doc: "SK_KP_TERAKHIR",
        label: "SK Pangkat Terakhir (III/b)",
        filename: "SK_KP_198805122014021001.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        preview_subtitle: "Terverifikasi otomatis dari Brankas OPD",
      },
      {
        id: "udoc-2",
        kode_doc: "SKP_2025",
        label: "SKP Tahun 2025 (e-Kinerja)",
        filename: "SKP_2025_198805122014021001.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "PENDING",
        preview_subtitle: "Evaluasi Kinerja Pegawai Periode 1 Jan - 31 Des 2025",
      },
      {
        id: "udoc-3",
        kode_doc: "SS_MYASN",
        label: "Tangkapan Layar MyASN",
        filename: "SS_MYASN_198805122014021001.png",
        source: "EPHEMERAL_UPLOAD",
        status: "PENDING",
        preview_subtitle: "Lampiran khusus periode ini",
      },
    ],
  },
  {
    id: "prop-umpeg-siti",
    nip: "199208102019032005",
    nama_lengkap: "Siti Rahma, A.Md",
    opd_id: "opd-dinkes",
    nama_opd: "Dinas Kesehatan",
    sub_unit_kerja: "UPT Puskesmas Kota",
    jabatan: "Perawat Mahir",
    periode_id: "2027-04",
    periode_label: "1 April 2027",
    jenis_kp: "FUNGSIONAL",
    jalur_detail_label: "KP Fungsional · Naik Jenjang Jabatan",
    golongan_asal: "II/c",
    golongan_tujuan: "II/d",
    tmt_pangkat: "2023-04-01",
    pendidikan: "Diploma III Keperawatan",
    status: "APPROVED_UMPEG",
    surat_pengantar_id: null,
    surat_pengantar_nomor: null,
    is_myasn_declared: true,
    is_hukdis_clear: true,
    is_profile_verified: true,
    documents: [
      {
        id: "stdoc-1",
        kode_doc: "SK_KP_TERAKHIR",
        label: "SK Pangkat Terakhir (II/c)",
        filename: "SK_KP_199208102019032005.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        preview_subtitle: "Terverifikasi otomatis dari Brankas OPD",
      },
      {
        id: "stdoc-2",
        kode_doc: "PAK_KONVERSI",
        label: "PAK Konversi Fungsional Perawat",
        filename: "PAK_2025_199208102019032005.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        preview_subtitle: "Angka Kredit Terpenuhi",
      },
      {
        id: "stdoc-3",
        kode_doc: "SS_MYASN",
        label: "Tangkapan Layar MyASN",
        filename: "SS_MYASN_199208102019032005.png",
        source: "EPHEMERAL_UPLOAD",
        status: "VALID",
        preview_subtitle: "Lampiran sesuai data MyASN",
      },
    ],
  },
  {
    id: "prop-umpeg-self",
    nip: "198506102011012008",
    nama_lengkap: "Dewi Anggraini, S.AP",
    opd_id: "opd-dinkes",
    nama_opd: "Dinas Kesehatan",
    sub_unit_kerja: "Subbagian Umum & Kepegawaian",
    jabatan: "Kepala Sub Bagian Umum dan Kepegawaian",
    periode_id: "2027-04",
    periode_label: "1 April 2027",
    jenis_kp: "STRUKTURAL",
    golongan_asal: "III/c",
    golongan_tujuan: "III/d",
    tmt_pangkat: "2022-10-01",
    pendidikan: "S-1 Ilmu Administrasi",
    status: "SUBMITTED",
    surat_pengantar_id: null,
    surat_pengantar_nomor: null,
    is_myasn_declared: true,
    is_hukdis_clear: true,
    is_profile_verified: true,
    documents: [
      {
        id: "sdoc-1",
        kode_doc: "SK_PELANTIKAN",
        label: "SK Pelantikan Struktural Eselon IV.a",
        filename: "SK_PELANTIKAN_198506102011012008.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "PENDING",
        preview_subtitle: "Usulan pribadi pemeriksa — terkunci demi pencegahan verifikasi diri sendiri",
      },
    ],
  },
  {
    id: "prop-bkpsdm-hendra",
    nip: "198807152012121003",
    nama_lengkap: "Hendra Wijaya, S.T.",
    opd_id: "opd-pupr",
    nama_opd: "Dinas PUPR",
    sub_unit_kerja: "Bidang Bina Marga",
    jabatan: "Kepala Seksi Jalan & Jembatan",
    periode_id: "2027-04",
    periode_label: "1 April 2027",
    jenis_kp: "STRUKTURAL",
    jalur_detail_label: "KP Struktural · Lintas Ruang III/d → IV/a",
    catatan_pemohon: "Telah melampirkan Ijazah S-2 Teknik Sipil sebagai syarat pindah golongan IV/a.",
    golongan_asal: "III/d",
    golongan_tujuan: "IV/a",
    tmt_pangkat: "2023-04-01",
    pendidikan: "S-2 Teknik Sipil",
    status: "READY_FOR_BKPSDM",
    surat_pengantar_id: "sp-pupr-1",
    surat_pengantar_nomor: "823/018/DPUPR",
    assigned_bkpsdm_nip: null,
    assigned_bkpsdm_name: null,
    is_myasn_declared: true,
    is_hukdis_clear: true,
    is_profile_verified: true,
    documents: [
      {
        id: "bdoc-1",
        kode_doc: "SK_KP_TERAKHIR",
        label: "SK Pangkat Terakhir (III/d)",
        filename: "SK_KP_198807152012121003.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        preview_subtitle: "Siap input SIASN sesuai standar penamaan BKN",
      },
      {
        id: "bdoc-2",
        kode_doc: "IJAZAH_S2",
        label: "Ijazah S-2 Teknik Sipil (Syarat Gol. IV/a)",
        filename: "IJAZAH_S2_198807152012121003.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        requirement_group: "SYARAT_GOL_IVA",
        preview_subtitle: "Memenuhi pilihan alternatif STLUD II / Diklatpim III / S-2",
      },
    ],
  },
  {
    id: "prop-bkpsdm-dian",
    nip: "199102202015042002",
    nama_lengkap: "Dian Permata, S.T.",
    opd_id: "opd-pupr",
    nama_opd: "Dinas PUPR",
    sub_unit_kerja: "Bidang Tata Ruang",
    jabatan: "Penata Ruang Ahli Muda",
    periode_id: "2027-04",
    periode_label: "1 April 2027",
    jenis_kp: "FUNGSIONAL",
    jalur_detail_label: "KP Fungsional · Tetap Jenjang (PAK)",
    catatan_pemohon: "Mengajukan perbaikan tangkapan layar profil MyASN sesuai TMT III/c terbaru.",
    golongan_asal: "III/c",
    golongan_tujuan: "III/d",
    tmt_pangkat: "2023-04-01",
    pendidikan: "S-1 Perencanaan Wilayah",
    status: "READY_FOR_BKPSDM",
    surat_pengantar_id: "sp-pupr-1",
    surat_pengantar_nomor: "823/018/DPUPR",
    assigned_bkpsdm_nip: null,
    assigned_bkpsdm_name: null,
    is_myasn_declared: true,
    is_hukdis_clear: true,
    is_profile_verified: true,
    documents: [
      {
        id: "didoc-1",
        kode_doc: "SK_KP_TERAKHIR",
        label: "SK Pangkat Terakhir (III/c)",
        filename: "SK_KP_199102202015042002.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        preview_subtitle: "Terlampir dari Brankas",
      },
      {
        id: "didoc-2",
        kode_doc: "PAK_KONVERSI",
        label: "PAK Konversi Penata Ruang",
        filename: "PAK_2025_199102202015042002.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        preview_subtitle: "Memenuhi syarat angka kredit",
      },
    ],
  },
  {
    id: "prop-bkpsdm-dewi",
    nip: "198203102008012007",
    nama_lengkap: "Dewi Lestari, M.Pd",
    opd_id: "opd-dikbud",
    nama_opd: "Dinas Pendidikan",
    sub_unit_kerja: "SMAN 1 Kota",
    jabatan: "Guru Ahli Madya",
    periode_id: "2027-04",
    periode_label: "1 April 2027",
    jenis_kp: "FUNGSIONAL",
    golongan_asal: "IV/a",
    golongan_tujuan: "IV/b",
    tmt_pangkat: "2023-10-01",
    pendidikan: "S-2 Manajemen Pendidikan",
    status: "PROSES_SIASN",
    surat_pengantar_id: "sp-dikbud-1",
    surat_pengantar_nomor: "823/072/DIKBUD",
    assigned_bkpsdm_nip: "198005112006042009",
    assigned_bkpsdm_name: "Verifikator #2",
    is_myasn_declared: true,
    is_hukdis_clear: true,
    is_profile_verified: true,
    documents: [
      {
        id: "ddoc-1",
        kode_doc: "PAK_KONVERSI",
        label: "PAK Konversi Madya",
        filename: "PAK_198203102008012007.pdf",
        source: "AUTO_ATTACH_VAULT",
        status: "VALID",
        preview_subtitle: "Sedang diproses pada sistem SIASN BKN",
      },
    ],
  },
];

export const INITIAL_SURAT_PENGANTAR: SuratPengantarItem[] = [
  {
    id: "sp-dinkes-1",
    opd_id: "opd-dinkes",
    opd_nama: "Dinas Kesehatan",
    periode_label: "1 April 2027",
    nomor_surat: "823/045/DINKES",
    tanggal_surat: "2027-02-10",
    penandatangan_status: "DEFINITIF",
    penandatangan_jabatan: "Kepala Dinas Kesehatan",
    status: "SIGNED_UPLOADED",
    proposal_count: 1,
    proposal_ids: ["prop-bts-rina"],
  },
  {
    id: "sp-pupr-1",
    opd_id: "opd-pupr",
    opd_nama: "Dinas PUPR",
    periode_label: "1 April 2027",
    nomor_surat: "823/018/DPUPR",
    tanggal_surat: "2027-02-11",
    penandatangan_status: "DEFINITIF",
    penandatangan_jabatan: "Kepala Dinas PUPR",
    status: "SIGNED_UPLOADED",
    proposal_count: 2,
    proposal_ids: ["prop-bkpsdm-hendra", "prop-bkpsdm-dian"],
  },
  {
    id: "sp-dikbud-1",
    opd_id: "opd-dikbud",
    opd_nama: "Dinas Pendidikan",
    periode_label: "1 April 2027",
    nomor_surat: "823/072/DIKBUD",
    tanggal_surat: "2027-02-09",
    penandatangan_status: "DEFINITIF",
    penandatangan_jabatan: "Kepala Dinas Pendidikan",
    status: "SIGNED_UPLOADED",
    proposal_count: 1,
    proposal_ids: ["prop-bkpsdm-dewi"],
  },
];

export const INITIAL_SK_TERBIT_KEUANGAN: SkTerbitKeuanganItem[] = [
  {
    id: "keu-1",
    nip: "198601152010011004",
    nama_lengkap: "Ahmad Fauzi, S.E.",
    initials: "AF",
    golongan_asal: "III/c",
    golongan_tujuan: "III/d",
    periode_label: "Periode 1 April 2027",
    tmt_baru: "01 Apr 2027",
    tanggal_sk_terbit: "10 Mar 2027",
    nomor_sk: "823.3/112/BKN-2027",
    opd_asal: "Dinas Kesehatan",
    opd_sekarang: "Dinas Kesehatan",
    is_mutasi_masuk: false,
    is_gaji_processed: false,
  },
  {
    id: "keu-2",
    nip: "199004122015032001",
    nama_lengkap: "Nadia Putri, S.Kom",
    initials: "NP",
    golongan_asal: "III/b",
    golongan_tujuan: "III/c",
    periode_label: "Periode 1 April 2027",
    tmt_baru: "01 Apr 2027",
    tanggal_sk_terbit: "10 Mar 2027",
    nomor_sk: "823.3/115/BKN-2027",
    opd_asal: "Dinas Kominfo",
    opd_sekarang: "Dinas Kesehatan",
    is_mutasi_masuk: true,
    is_gaji_processed: true,
    processed_at: "11 Mar 2027",
  },
  {
    id: "keu-3",
    nip: "199208102019032005",
    nama_lengkap: "Siti Rahma, A.Md",
    initials: "SR",
    golongan_asal: "II/c",
    golongan_tujuan: "II/d",
    periode_label: "Periode 1 April 2027",
    tmt_baru: "01 Apr 2027",
    tanggal_sk_terbit: "10 Mar 2027",
    nomor_sk: "823.2/089/BKN-2027",
    opd_asal: "Dinas Kesehatan",
    opd_sekarang: "Dinas Kesehatan",
    is_mutasi_masuk: false,
    is_gaji_processed: false,
  },
];

export const INITIAL_KP_RULES: KpRuleItem[] = [
  {
    id: "rule-1",
    jenis_kp: "FUNGSIONAL",
    target_rank: "Semua Golongan",
    condition_context: "Saat Naik Jenjang",
    requirement_group: "Pilih Salah Satu (OR)",
    doc_names: "SK Kenaikan Jenjang / Peta Jabatan + Sertifikat Ujikom",
    required_count: 1,
    is_mandatory: true,
  },
  {
    id: "rule-2",
    jenis_kp: "STRUKTURAL",
    target_rank: "Gol. IV/a",
    condition_context: "Selalu Berlaku",
    requirement_group: "Pilih Salah Satu (OR)",
    doc_names: "STLUD Tk. II / Diklatpim III / Ijazah S-2",
    required_count: 1,
    is_mandatory: true,
  },
  {
    id: "rule-3",
    jenis_kp: "SEMUA JALUR",
    target_rank: "Semua Golongan",
    condition_context: "Selalu Berlaku",
    requirement_group: "Wajib Semua (AND)",
    doc_names: "SKP e-Kinerja 2 Tahun Terakhir + Profil MyASN",
    required_count: 2,
    is_mandatory: true,
  },
  {
    id: "rule-4",
    jenis_kp: "PENYESUAIAN IJAZAH",
    target_rank: "III/a / III/b",
    condition_context: "Selalu Berlaku",
    requirement_group: "Wajib Semua (AND)",
    doc_names: "Ijazah & Transkrip S-1 + Izin Belajar + Sertifikat PI",
    required_count: 3,
    is_mandatory: true,
  },
];

export const OPD_SAMPLE_LIST = [
  { id: "opd-bkpsdm", kode: "BKPSDM", nama: "Badan Kepegawaian dan PSDM", totalAsn: 112, kopStatus: "Kop PDF & PNG Aktif", binaanBy: "Semua Tim BKPSDM" },
  { id: "opd-dinkes", kode: "DINKES", nama: "Dinas Kesehatan", totalAsn: 1248, kopStatus: "Kop Aktif", binaanBy: "Hendra Saputra, M.Si" },
  { id: "opd-dikbud", kode: "DIKBUD", nama: "Dinas Pendidikan dan Kebudayaan", totalAsn: 2410, kopStatus: "Kop Aktif", binaanBy: "Verifikator #2" },
  { id: "opd-pupr", kode: "DPUPR", nama: "Dinas Pekerjaan Umum dan Penataan Ruang", totalAsn: 342, kopStatus: "Kop Aktif", binaanBy: "Hendra Saputra, M.Si" },
  { id: "opd-kominfo", kode: "DISKOMINFO", nama: "Dinas Komunikasi dan Informatika", totalAsn: 96, kopStatus: "Menunggu TTD Plt.", binaanBy: "Verifikator #2" },
];

export const OPD_MS_BTS_STATS = [
  { nama: "BKPSDM", ms: 98, bts: 2 },
  { nama: "Dinas Pendidikan", ms: 94, bts: 6 },
  { nama: "Dinas Kesehatan", ms: 91, bts: 9 },
  { nama: "Dinas PUPR", ms: 89, bts: 11 },
];

export const INITIAL_NOTIFICATION_LOGS: NotificationLogItem[] = [
  {
    id: "n-1",
    recipient_nip: "199004122015032001",
    channel: "WHATSAPP",
    recipient_name: "Rina Kusuma, S.Kom",
    recipient_contact: "081234567890",
    subject: "Usulan KP Periode 1 April 2027 perlu perbaikan berkas (tenggat 18 Feb 2027)",
    target_route: "/kp?tab=bts",
    status: "SENT",
    timestamp: "16 Des 2026 • 14:22 WIB",
  },
  {
    id: "n-2",
    recipient_nip: "198506102011012008",
    channel: "WHATSAPP",
    recipient_name: "Budi Santoso, S.Sos",
    recipient_contact: "081355443322",
    subject: "1 usulan KP baru dari Dinas Kesehatan siap diverifikasi Umpeg",
    target_route: "/umpeg",
    status: "FAILED",
    timestamp: "16 Des 2026 • 13:10 WIB",
  },
  {
    id: "n-3",
    recipient_nip: "198711222015022004",
    channel: "EMAIL",
    recipient_name: "Ratna Sari, S.E.",
    recipient_contact: "bendahara.dinkes@pemda.go.id",
    subject: "3 pegawai berstatus SK Terbit siap penyesuaian gaji pokok",
    target_route: "/keuangan",
    status: "SENT",
    timestamp: "16 Des 2026 • 09:05 WIB",
  },
  {
    id: "n-4",
    recipient_nip: "199608142024021003",
    channel: "WHATSAPP",
    recipient_name: "Ahmad Rizal, A.Md.Kep",
    recipient_contact: "081398761234",
    subject: "Lengkapi konfirmasi profil pegawai PPPK Anda pada halaman Profil",
    target_route: "/onboarding",
    status: "SENT",
    timestamp: "16 Des 2026 • 08:30 WIB",
  },
  {
    id: "n-5",
    recipient_nip: "199001012020011001",
    channel: "EMAIL",
    recipient_name: "Drs. Wahyu Pratama, M.AP",
    recipient_contact: "bkpsdm@pemda.go.id",
    subject: "2 berkas OPD siap diperiksa tanpa ZIP di antrean BKPSDM",
    target_route: "/bkpsdm",
    status: "SENT",
    timestamp: "16 Des 2026 • 08:15 WIB",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: "log-1",
    action: "VERIFY",
    document_name: "SK_Pangkat_19840212.pdf",
    actor_role: "Superadmin BKPSDM",
    ip_address: "103.147.22.18",
    timestamp: "16 Des 2026 • 15:40",
  },
  {
    id: "log-2",
    action: "VIEW",
    document_name: "SKP_eKinerja_2025.pdf",
    actor_role: "Admin Kepegawaian OPD",
    ip_address: "182.1.44.90",
    timestamp: "16 Des 2026 • 15:12",
  },
  {
    id: "log-3",
    action: "DOWNLOAD",
    document_name: "SURAT_PENGANTAR_823_045.pdf",
    actor_role: "Superadmin BKPSDM",
    ip_address: "103.147.22.04",
    timestamp: "16 Des 2026 • 14:48",
  },
];

export type FlowchartRoleKey =
  | "PEGAWAI_PNS"
  | "PEGAWAI_PPPK"
  | "ADMIN_UMPEG"
  | "SUPERADMIN";

export type FlowchartTone =
  | "blush"
  | "lavender"
  | "peach"
  | "mint"
  | "sky"
  | "sand";

export interface RoleFlowchartStep {
  stepNumber: number;
  title: string;
  description: string;
  targetPath: string;
  targetLabel: string;
  tone: FlowchartTone;
}

export interface RoleFlowchartConfig {
  key: FlowchartRoleKey;
  badge: string;
  title: string;
  subtitle: string;
  summaryNote: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  steps: RoleFlowchartStep[];
}

export const ROLE_FLOWCHARTS: Record<FlowchartRoleKey, RoleFlowchartConfig> = {
  PEGAWAI_PNS: {
    key: "PEGAWAI_PNS",
    badge: "Alur Kerja PNS",
    title: "Alur Pengajuan Kenaikan Pangkat PNS",
    subtitle:
      "Unggah berkas sekali di Brankas untuk digunakan pada pengusulan periode KP.",
    summaryNote:
      "Pegawai cukup memantau progres verifikasi dari Dasbor tanpa mengirim ulang berkas fisik.",
    primaryCtaLabel: "Buka Beranda",
    primaryCtaHref: "/dashboard",
    steps: [
      {
        stepNumber: 1,
        title: "Cek Profil Pegawai",
        description: "Masuk dengan NIP dan pastikan unit kerja, jabatan, serta pangkat terakhir sesuai.",
        targetPath: "/onboarding",
        targetLabel: "Profil",
        tone: "blush",
      },
      {
        stepNumber: 2,
        title: "Lengkapi Brankas PDF",
        description: "Unggah SK CPNS, SK PNS, SK Pangkat terakhir, ijazah, dan SKP tahunan.",
        targetPath: "/vault",
        targetLabel: "Brankas",
        tone: "lavender",
      },
      {
        stepNumber: 3,
        title: "Pilih Periode & Jalur",
        description: "Buka menu Usul KP, tentukan periode pengajuan, lalu cek syarat otomatis.",
        targetPath: "/kp",
        targetLabel: "Usul KP",
        tone: "sky",
      },
      {
        stepNumber: 4,
        title: "Kirim Pengajuan",
        description: "Lengkapi lampiran MyASN dan kirim usulan ke Admin Umpeg OPD.",
        targetPath: "/kp",
        targetLabel: "Ajukan",
        tone: "peach",
      },
      {
        stepNumber: 5,
        title: "Verifikasi OPD & BKPSDM",
        description: "Admin Umpeg menerbitkan Pengantar OPD lalu diteruskan ke tim BKPSDM.",
        targetPath: "/dashboard",
        targetLabel: "Pantau",
        tone: "mint",
      },
      {
        stepNumber: 6,
        title: "Proses SIASN & SK Terbit",
        description: "Pantau pemeriksaan BKN/SIASN hingga SK Kenaikan Pangkat diterbitkan.",
        targetPath: "/dashboard",
        targetLabel: "Status",
        tone: "sand",
      },
    ],
  },
  PEGAWAI_PPPK: {
    key: "PEGAWAI_PPPK",
    badge: "Alur Kerja PPPK",
    title: "Alur Pengelolaan Arsip PPPK",
    subtitle:
      "Kelola SK pengangkatan, perjanjian kerja, dan evaluasi kinerja pada Brankas Dokumen.",
    summaryNote:
      "Menu pengajuan Kenaikan Pangkat hanya tersedia bagi PNS sesuai ketentuan kepegawaian.",
    primaryCtaLabel: "Buka Brankas",
    primaryCtaHref: "/vault",
    steps: [
      {
        stepNumber: 1,
        title: "Periksa Profil Pegawai",
        description: "Pastikan data NIP, unit kerja OPD, dan jabatan pada profil sudah benar.",
        targetPath: "/onboarding",
        targetLabel: "Profil",
        tone: "lavender",
      },
      {
        stepNumber: 2,
        title: "Simpan Berkas di Brankas",
        description: "Unggah SK PPPK, perjanjian kerja, ijazah, dan SKP tahunan berformat PDF.",
        targetPath: "/vault",
        targetLabel: "Brankas",
        tone: "sky",
      },
      {
        stepNumber: 3,
        title: "Pantau Pemberitahuan",
        description: "Lihat pembaruan arsip dan pengingat dari unit kerja di Beranda.",
        targetPath: "/dashboard",
        targetLabel: "Beranda",
        tone: "mint",
      },
    ],
  },
  ADMIN_UMPEG: {
    key: "ADMIN_UMPEG",
    badge: "Panduan Tugas OPD",
    title: "Tugas Admin Umpeg OPD",
    subtitle:
      "Empat tahap pemeriksaan berkas pegawai di lingkungan unit kerja Anda.",
    summaryNote:
      "Admin Umpeg hanya memeriksa usulan pegawai lain di OPD yang sama dan tidak dapat memverifikasi usulan atas NIP sendiri.",
    primaryCtaLabel: "Mulai di Ruang Umpeg",
    primaryCtaHref: "/umpeg",
    steps: [
      {
        stepNumber: 1,
        title: "Tinjau Antrean Masuk",
        description: "Buka daftar pengajuan pegawai OPD dan periksa kesesuaian identitas profilnya.",
        targetPath: "/umpeg",
        targetLabel: "Antrean OPD",
        tone: "blush",
      },
      {
        stepNumber: 2,
        title: "Periksa Dokumen PDF",
        description: "Tandai dokumen sebagai sesuai atau beri catatan perbaikan bila masih kurang.",
        targetPath: "/umpeg",
        targetLabel: "Periksa Berkas",
        tone: "lavender",
      },
      {
        stepNumber: 3,
        title: "Buat Surat Pengantar",
        description: "Terbitkan pengantar kolektif per periode lalu unggah versi PDF bertanda tangan.",
        targetPath: "/umpeg",
        targetLabel: "Surat Pengantar",
        tone: "peach",
      },
      {
        stepNumber: 4,
        title: "Pantau Tindak Lanjut",
        description: "Koordinasikan revisi berkas apabila ada pengembalian atau catatan susulan.",
        targetPath: "/umpeg",
        targetLabel: "Pantau Status",
        tone: "mint",
      },
    ],
  },
  SUPERADMIN: {
    key: "SUPERADMIN",
    badge: "Panduan Tugas BKPSDM",
    title: "Tugas Superadmin BKPSDM",
    subtitle:
      "Pemeriksaan berkas lintas OPD, proses SIASN BKN, dan pengelolaan aturan dalam satu alur.",
    summaryNote:
      "Seluruh dokumen pengajuan dan surat pengantar OPD dapat diperiksa langsung di layar tanpa unduh ZIP.",
    primaryCtaLabel: "Buka Antrean BKPSDM",
    primaryCtaHref: "/bkpsdm",
    steps: [
      {
        stepNumber: 1,
        title: "Kelola Periode & Aturan",
        description: "Atur jadwal 12 periode KP, syarat dokumen wajib, data OPD, dan akun pengguna.",
        targetPath: "/admin",
        targetLabel: "Pengaturan",
        tone: "lavender",
      },
      {
        stepNumber: 2,
        title: "Klaim & Periksa Berkas",
        description: "Ambil antrean usulan dari OPD lalu periksa dokumen lampirannya berdampingan.",
        targetPath: "/bkpsdm",
        targetLabel: "Antrean BKPSDM",
        tone: "sky",
      },
      {
        stepNumber: 3,
        title: "Proses ke SIASN BKN",
        description: "Teruskan usulan yang memenuhi syarat atau berkas revisi BTS ke penginputan SIASN.",
        targetPath: "/bkpsdm",
        targetLabel: "Proses SIASN",
        tone: "peach",
      },
      {
        stepNumber: 4,
        title: "Catat SK & Pantau Audit",
        description: "Finalisasi nomor SK kenaikan pangkat saat terbit dan tinjau log aktivitas.",
        targetPath: "/admin",
        targetLabel: "Log Sistem",
        tone: "mint",
      },
    ],
  },
};

