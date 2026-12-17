export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export interface MasterRank {
  id: number;
  kode_golongan: string;
  nama_pangkat: string;
  sort_order: number;
}

export interface MasterEducationLevel {
  id: number;
  kode_pendidikan: string;
  nama_jenjang: string;
  urutan: number;
  max_regular_rank_id: number;
  max_regular_rank?: MasterRank;
}

export interface MasterEselon {
  id: number;
  kode_eselon: string;
  nama_eselon: string;
  min_rank_id: number | null;
  max_rank_id: number | null;
}

export interface EmployeeSession {
  nip: string;
  nama_lengkap: string;
  role: "PEGAWAI" | "ADMIN_UMPEG" | "VERIFIKATOR_BKPSDM" | "BENDAHARA_GAJI" | "SUPERADMIN";
  status_kepegawaian: "PNS" | "CPNS" | "PPPK" | "PENSIUN";
  opd_id: string;
  nama_opd: string;
  sub_unit_kerja?: string | null;
  current_rank_id?: number | null;
  current_rank?: MasterRank | null;
  tmt_pangkat_terakhir?: string | null;
  jenis_jabatan?: "PELAKSANA" | "FUNGSIONAL" | "STRUKTURAL" | null;
  nama_jabatan?: string | null;
  eselon_id?: number | null;
  eselon?: MasterEselon | null;
  tmt_jabatan?: string | null;
  tmt_pelantikan?: string | null;
  education_level_id?: number | null;
  education_level?: MasterEducationLevel | null;
  no_whatsapp?: string | null;
  email?: string | null;
  must_change_password: boolean;
  is_profile_completed: boolean;
  is_profile_verified: boolean;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request gagal (${res.status})`);
  }
  return data as T;
}
