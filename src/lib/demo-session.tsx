"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { EmployeeSession } from "@/lib/api";
import {
  DEMO_PERSONAS,
  INITIAL_AUDIT_LOGS,
  INITIAL_KP_RULES,
  INITIAL_NOTIFICATION_LOGS,
  INITIAL_PROPOSALS,
  INITIAL_SK_TERBIT_KEUANGAN,
  INITIAL_SURAT_PENGANTAR,
  INITIAL_VAULT_DOCUMENTS,
  KP_PERIODS_2027,
  type AuditLogItem,
  type KpPeriodItem,
  type KpProposalItem,
  type KpRuleItem,
  type NotificationLogItem,
  type PersonaKey,
  type SkTerbitKeuanganItem,
  type SuratPengantarItem,
  type VaultDocumentItem,
} from "@/lib/mock-data";

interface DemoState {
  activePersonaKey: PersonaKey;
  isLoggedIn: boolean;
  userOverrides: Partial<Record<PersonaKey, EmployeeSession>>;
  vaultDocs: VaultDocumentItem[];
  proposals: KpProposalItem[];
  suratList: SuratPengantarItem[];
  skTerbitList: SkTerbitKeuanganItem[];
  kpRules: KpRuleItem[];
  kpPeriods: KpPeriodItem[];
  notifications: NotificationLogItem[];
  auditLogs: AuditLogItem[];
}

const STORAGE_KEY = "si_ukp_ui_demo_v25";

function createInitialState(): DemoState {
  return {
    activePersonaKey: "pns_bts",
    isLoggedIn: true,
    userOverrides: {},
    vaultDocs: INITIAL_VAULT_DOCUMENTS,
    proposals: INITIAL_PROPOSALS,
    suratList: INITIAL_SURAT_PENGANTAR,
    skTerbitList: INITIAL_SK_TERBIT_KEUANGAN,
    kpRules: INITIAL_KP_RULES,
    kpPeriods: KP_PERIODS_2027,
    notifications: INITIAL_NOTIFICATION_LOGS,
    auditLogs: INITIAL_AUDIT_LOGS,
  };
}

interface DemoSessionContextValue {
  ready: boolean;
  isLoggedIn: boolean;
  activePersonaKey: PersonaKey;
  user: EmployeeSession;
  vaultDocs: VaultDocumentItem[];
  proposals: KpProposalItem[];
  suratList: SuratPengantarItem[];
  skTerbitList: SkTerbitKeuanganItem[];
  kpRules: KpRuleItem[];
  kpPeriods: KpPeriodItem[];
  notifications: NotificationLogItem[];
  auditLogs: AuditLogItem[];
  switchPersona: (key: PersonaKey) => DemoState;
  loginWithPersona: (key: PersonaKey) => void;
  loginWithNip: (nip: string) => PersonaKey;
  logout: () => void;
  updateProfile: (patch: Partial<EmployeeSession>) => void;
  addVaultDoc: (doc: VaultDocumentItem) => void;
  replaceVaultDoc: (
    id: string,
    filename: string,
    sizeLabel: string,
    nomorDokumen: string,
    tmtOrYear?: string,
  ) => void;
  editVaultDocMeta: (
    id: string,
    patch: Partial<
      Pick<
        VaultDocumentItem,
        | "kode_doc"
        | "nama_doc"
        | "category_id"
        | "category_label"
        | "storage_behavior"
        | "nomor_dokumen"
        | "tmt_or_year"
        | "standardized_filename"
      >
    >,
  ) => void;
  deleteVaultDoc: (id: string) => void;
  verifyVaultDocUmpeg: (docId: string) => void;
  upsertProposal: (proposal: KpProposalItem) => void;
  verifyProposalDoc: (
    proposalId: string,
    docId: string,
    status: "VALID" | "REJECTED",
    note?: string,
  ) => void;
  toggleProfileVerified: (proposalId: string) => void;
  updateProposalStatus: (
    proposalId: string,
    status: KpProposalItem["status"],
    extra?: Partial<KpProposalItem>,
  ) => void;
  addSuratPengantar: (item: SuratPengantarItem) => void;
  updateSuratStatus: (id: string, status: SuratPengantarItem["status"]) => void;
  claimBkpsdmTicket: (proposalId: string) => void;
  promoteDocVerifiedOfficial: (proposalId: string, docId: string) => void;
  markGajiProcessed: (skId: string) => void;
  toggleKpRule: (ruleId: string) => void;
  addKpRule: (rule: KpRuleItem) => void;
  togglePeriodStatus: (periodId: string) => void;
  retryNotification: (notifId: string) => void;
  resetDemoState: () => void;
  welcomeFlowOpen: boolean;
  openWelcomeFlow: () => void;
  closeWelcomeFlow: () => void;
}

const DemoSessionContext = createContext<DemoSessionContextValue | null>(null);

export function DemoSessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(createInitialState);
  const [ready, setReady] = useState(false);
  const [welcomeFlowOpen, setWelcomeFlowOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DemoState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage errors
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, ready]);

  const basePersona =
    DEMO_PERSONAS.find((p) => p.key === state.activePersonaKey) ?? DEMO_PERSONAS[0];
  const user: EmployeeSession = state.userOverrides[state.activePersonaKey] ?? basePersona.user;

  const switchPersona = useCallback((key: PersonaKey) => {
    const nextState: DemoState = { ...state, activePersonaKey: key, isLoggedIn: true };
    setState((prev) => ({ ...prev, activePersonaKey: key, isLoggedIn: true }));
    setWelcomeFlowOpen(key === "admin_umpeg" || key === "superadmin");
    return nextState;
  }, [state]);

  const loginWithPersona = useCallback((key: PersonaKey) => {
    setState((prev) => ({ ...prev, activePersonaKey: key, isLoggedIn: true }));
    setWelcomeFlowOpen(key === "admin_umpeg" || key === "superadmin");
  }, []);

  const loginWithNip = useCallback((nip: string): PersonaKey => {
    const cleaned = nip.trim();
    const matched = DEMO_PERSONAS.find((p) => p.user.nip === cleaned);
    const key: PersonaKey = matched ? matched.key : "superadmin";
    setState((prev) => ({ ...prev, activePersonaKey: key, isLoggedIn: true }));
    setWelcomeFlowOpen(key === "admin_umpeg" || key === "superadmin");
    return key;
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, isLoggedIn: false }));
    setWelcomeFlowOpen(false);
  }, []);

  const openWelcomeFlow = useCallback(() => {
    setWelcomeFlowOpen(true);
  }, []);

  const closeWelcomeFlow = useCallback(() => {
    setWelcomeFlowOpen(false);
  }, []);

  const updateProfile = useCallback((patch: Partial<EmployeeSession>) => {
    setState((prev) => {
      const persona = DEMO_PERSONAS.find((p) => p.key === prev.activePersonaKey) ?? DEMO_PERSONAS[0];
      const current = prev.userOverrides[prev.activePersonaKey] ?? persona.user;
      return {
        ...prev,
        userOverrides: {
          ...prev.userOverrides,
          [prev.activePersonaKey]: { ...current, ...patch },
        },
      };
    });
  }, []);

  const addVaultDoc = useCallback((doc: VaultDocumentItem) => {
    setState((prev) => ({
      ...prev,
      vaultDocs: [doc, ...prev.vaultDocs],
    }));
  }, []);

  const replaceVaultDoc = useCallback(
    (id: string, filename: string, sizeLabel: string, nomorDokumen: string, tmtOrYear?: string) => {
      setState((prev) => ({
        ...prev,
        vaultDocs: prev.vaultDocs.map((doc) => {
          if (doc.id !== id) return doc;
          return {
            ...doc,
            standardized_filename: filename,
            size_label: sizeLabel,
            nomor_dokumen: nomorDokumen,
            tmt_or_year: tmtOrYear?.trim() ? tmtOrYear.trim() : doc.tmt_or_year,
            version: doc.version + 1,
            status_verifikasi: "UNVERIFIED",
            compression_status: "SKIPPED_TTE",
            is_locked: false,
            catatan_revisi: undefined,
            archived_versions: [
              {
                version: doc.version,
                filename: `${doc.standardized_filename.replace(".pdf", "")}_v${doc.version}_ARSIP.pdf`,
                uploaded_at: "16 Des 2026",
                size_label: doc.size_label,
              },
              ...doc.archived_versions,
            ],
          };
        }),
      }));
    },
    [],
  );

  const verifyVaultDocUmpeg = useCallback((docId: string) => {
    setState((prev) => ({
      ...prev,
      vaultDocs: prev.vaultDocs.map((doc) =>
        doc.id === docId
          ? { ...doc, status_verifikasi: "VERIFIED_UMPEG", is_locked: true, catatan_revisi: undefined }
          : doc,
      ),
    }));
  }, []);

  const editVaultDocMeta = useCallback(
    (
      id: string,
      patch: Partial<
        Pick<
          VaultDocumentItem,
          | "kode_doc"
          | "nama_doc"
          | "category_id"
          | "category_label"
          | "storage_behavior"
          | "nomor_dokumen"
          | "tmt_or_year"
          | "standardized_filename"
        >
      >,
    ) => {
      setState((prev) => ({
        ...prev,
        vaultDocs: prev.vaultDocs.map((doc) => (doc.id === id ? { ...doc, ...patch } : doc)),
      }));
    },
    [],
  );

  const deleteVaultDoc = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      vaultDocs: prev.vaultDocs.filter((doc) => doc.id !== id),
    }));
  }, []);

  const upsertProposal = useCallback((proposal: KpProposalItem) => {
    setState((prev) => {
      const exists = prev.proposals.some((p) => p.id === proposal.id);
      return {
        ...prev,
        proposals: exists
          ? prev.proposals.map((p) => (p.id === proposal.id ? proposal : p))
          : [proposal, ...prev.proposals],
      };
    });
  }, []);

  const verifyProposalDoc = useCallback(
    (proposalId: string, docId: string, status: "VALID" | "REJECTED", note?: string) => {
      setState((prev) => ({
        ...prev,
        proposals: prev.proposals.map((p) => {
          if (p.id !== proposalId) return p;
          return {
            ...p,
            documents: p.documents.map((d) =>
              d.id === docId
                ? { ...d, status, catatan_verifikator: status === "REJECTED" ? note : undefined }
                : d,
            ),
          };
        }),
      }));
    },
    [],
  );

  const toggleProfileVerified = useCallback((proposalId: string) => {
    setState((prev) => ({
      ...prev,
      proposals: prev.proposals.map((p) =>
        p.id === proposalId ? { ...p, is_profile_verified: !p.is_profile_verified } : p,
      ),
    }));
  }, []);

  const updateProposalStatus = useCallback(
    (proposalId: string, status: KpProposalItem["status"], extra?: Partial<KpProposalItem>) => {
      setState((prev) => ({
        ...prev,
        proposals: prev.proposals.map((p) =>
          p.id === proposalId ? { ...p, ...extra, status } : p,
        ),
      }));
    },
    [],
  );

  const addSuratPengantar = useCallback((item: SuratPengantarItem) => {
    setState((prev) => ({
      ...prev,
      suratList: [item, ...prev.suratList],
      proposals: prev.proposals.map((p) =>
        item.proposal_ids.includes(p.id)
          ? {
              ...p,
              surat_pengantar_id: item.id,
              surat_pengantar_nomor: item.nomor_surat,
              status: item.status === "SIGNED_UPLOADED" ? "READY_FOR_BKPSDM" : p.status,
            }
          : p,
      ),
    }));
  }, []);

  const updateSuratStatus = useCallback((id: string, status: SuratPengantarItem["status"]) => {
    setState((prev) => {
      const targetSurat = prev.suratList.find((s) => s.id === id);
      const linkedIds = new Set(targetSurat?.proposal_ids ?? []);

      return {
        ...prev,
        suratList: prev.suratList.map((s) => (s.id === id ? { ...s, status } : s)),
        proposals: prev.proposals.map((p) => {
          const isLinked = linkedIds.has(p.id) || p.surat_pengantar_id === id;
          if (!isLinked || !targetSurat) return p;

          if (status === "SIGNED_UPLOADED") {
            const canAdvance = ["DRAFT", "SUBMITTED", "APPROVED_UMPEG"].includes(p.status);
            return {
              ...p,
              surat_pengantar_id: id,
              surat_pengantar_nomor: targetSurat.nomor_surat,
              status: canAdvance ? "READY_FOR_BKPSDM" : p.status,
            };
          }

          if (status === "REVOKED") {
            const canRevert = p.status === "READY_FOR_BKPSDM" || p.status === "APPROVED_UMPEG";
            return canRevert
              ? {
                  ...p,
                  surat_pengantar_id: null,
                  surat_pengantar_nomor: null,
                  status: "APPROVED_UMPEG",
                }
              : p;
          }

          return p;
        }),
      };
    });
  }, []);

  const claimBkpsdmTicket = useCallback((proposalId: string) => {
    setState((prev) => {
      const persona = DEMO_PERSONAS.find((p) => p.key === prev.activePersonaKey) ?? DEMO_PERSONAS[3];
      const actor = prev.userOverrides[prev.activePersonaKey] ?? persona.user;
      return {
        ...prev,
        proposals: prev.proposals.map((p) =>
          p.id === proposalId
            ? {
                ...p,
                assigned_bkpsdm_nip: actor.nip,
                assigned_bkpsdm_name: `${actor.nama_lengkap} (Anda)`,
              }
            : p,
        ),
      };
    });
  }, []);

  const promoteDocVerifiedOfficial = useCallback((proposalId: string, docId: string) => {
    setState((prev) => ({
      ...prev,
      proposals: prev.proposals.map((p) => {
        if (p.id !== proposalId) return p;
        return {
          ...p,
          documents: p.documents.map((d) =>
            d.id === docId ? { ...d, status: "VALID", catatan_verifikator: undefined } : d,
          ),
        };
      }),
    }));
  }, []);

  const markGajiProcessed = useCallback((skId: string) => {
    setState((prev) => ({
      ...prev,
      skTerbitList: prev.skTerbitList.map((item) =>
        item.id === skId
          ? { ...item, is_gaji_processed: true, processed_at: "16 Des 2026" }
          : item,
      ),
    }));
  }, []);

  const toggleKpRule = useCallback((ruleId: string) => {
    setState((prev) => ({
      ...prev,
      kpRules: prev.kpRules.map((r) =>
        r.id === ruleId ? { ...r, is_mandatory: !r.is_mandatory } : r,
      ),
    }));
  }, []);

  const addKpRule = useCallback((rule: KpRuleItem) => {
    setState((prev) => ({ ...prev, kpRules: [rule, ...prev.kpRules] }));
  }, []);

  const togglePeriodStatus = useCallback((periodId: string) => {
    setState((prev) => ({
      ...prev,
      kpPeriods: prev.kpPeriods.map((per) =>
        per.id === periodId
          ? {
              ...per,
              status: per.status === "AKTIF" ? "TUTUP" : "AKTIF",
            }
          : per,
      ),
    }));
  }, []);

  const retryNotification = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, channel: "EMAIL", status: "SENT", timestamp: "Baru saja (Terkirim)" } : n,
      ),
    }));
  }, []);

  const resetDemoState = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return (
    <DemoSessionContext.Provider
      value={{
        ready,
        isLoggedIn: state.isLoggedIn,
        activePersonaKey: state.activePersonaKey,
        user,
        vaultDocs: state.vaultDocs,
        proposals: state.proposals,
        suratList: state.suratList,
        skTerbitList: state.skTerbitList,
        kpRules: state.kpRules,
        kpPeriods: state.kpPeriods,
        notifications: state.notifications,
        auditLogs: state.auditLogs,
        switchPersona,
        loginWithPersona,
        loginWithNip,
        logout,
        updateProfile,
        addVaultDoc,
        replaceVaultDoc,
        editVaultDocMeta,
        deleteVaultDoc,
        verifyVaultDocUmpeg,
        upsertProposal,
        verifyProposalDoc,
        toggleProfileVerified,
        updateProposalStatus,
        addSuratPengantar,
        updateSuratStatus,
        claimBkpsdmTicket,
        promoteDocVerifiedOfficial,
        markGajiProcessed,
        toggleKpRule,
        addKpRule,
        togglePeriodStatus,
        retryNotification,
        resetDemoState,
        welcomeFlowOpen,
        openWelcomeFlow,
        closeWelcomeFlow,
      }}
    >
      {children}
    </DemoSessionContext.Provider>
  );
}

export function useDemoSession() {
  const ctx = useContext(DemoSessionContext);
  if (!ctx) {
    throw new Error("useDemoSession harus dipanggil di dalam DemoSessionProvider.");
  }
  return ctx;
}
