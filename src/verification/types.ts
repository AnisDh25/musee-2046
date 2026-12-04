import type { Exhibit, Visite } from "../data/museum";

export const SCHEMA_VERSION = 2;

export type Source = "museum" | "demo";
export type WorkingRecord = Exhibit & { source: Source };
export type WorkingTour = Visite & { source: Source };
export type Mode = "demo" | "production";
export type Value = number | string;

export type Severity = "confirmed" | "potential" | "informational";
export type Category =
  | "uniqueness" | "completeness" | "validity" | "temporal" | "classification"
  | "referential" | "bilingual" | "outlier" | "drift" | "provenance";
export type AnomalyStatus = "open" | "pending" | "resolved";

export type CorrectionKind = "delete_record" | "fix_field" | "reclassify" | "remove_reference" | "needs_input";

/** Une correction décrit précisément ce qui serait modifié. `needsInput` : l'utilisateur doit fournir la valeur. */
export type Correction = {
  kind: CorrectionKind;
  description: string;
  recordId?: string;
  field?: string; // chemin : "futur", "titre.ar", "tags", "salle", "id", ...
  from?: unknown;
  to?: unknown;
  needsInput?: boolean;
  options?: string[];
  suggestion?: string;
  tourSlug?: string;
  stepIndex?: number;
  stepId?: string;
  viewsKey?: string;
  displayedKey?: string;
};

/** Informations nécessaires pour annuler une correction acceptée. */
export type Undo = {
  records: WorkingRecord[]; // versions précédentes (réinsérées / remplacées par id)
  recordIndex: Record<string, number>; // position d'origine, pour une restauration exacte
  removeRecordIds: string[]; // enregistrements créés par la correction (renommage d'id)
  tours: WorkingTour[];
  views: Record<string, number | null>; // null = clé absente avant
  displayed: Record<string, Value | null>;
  /** Ordre des clés de `views` avant la correction, pour une restauration à l'identique. */
  viewsKeys?: string[];
  /** Hash of the complete post-correction working state; prevents stale undo from clobbering later edits. */
  afterHash?: string;
};

export type Anomaly = {
  id: string; // déterministe
  rule: string;
  category: Category;
  severity: Severity;
  targetId: string;
  recordIds: string[];
  correction: Correction | null;
  score: number;
  reasons: string[];
  status: AnomalyStatus;
  detectedAt: string;
  updatedAt: string;
};

export type Decision = {
  id: string;
  anomalyId: string;
  targetId: string;
  decision: "accept" | "defer";
  justification: string;
  actor: string;
  ts: string;
  originalValue: Value;
  simulatedValue: Value | null;
  correction: Correction | null;
  input: string | null;
  undo: Undo | null;
  fingerprint: string;
};

export type AuditEntry = {
  id: string;
  ts: string;
  action: string;
  actor: string;
  details: Record<string, unknown>;
};

export type Tables = {
  records: WorkingRecord[];
  tours: WorkingTour[];
  views: Record<string, number>;
  viewsPrev: Record<string, number>;
  displayed: Record<string, Value>;
  rooms: string[];
  anomalies: Anomaly[];
  decisions: Decision[];
  audit: AuditEntry[]; // append-only
  meta: { seededAt?: string; schemaVersion?: number; mode?: Mode };
};

export const emptyTables = (): Tables => ({
  records: [], tours: [], views: {}, viewsPrev: {}, displayed: {}, rooms: [],
  anomalies: [], decisions: [], audit: [], meta: {},
});

export interface Store {
  read(): Promise<Tables>;
  /** Transaction sérialisée. L'historique (audit) ne peut qu'être complété. */
  mutate<T>(fn: (t: Tables) => T): Promise<T>;
}
