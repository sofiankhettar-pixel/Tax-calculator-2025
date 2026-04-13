// ── Activity types ────────────────────────────────────────────────────────────

export type ActivityType = "bic_marchandises" | "bic_services" | "bnc";

// ── TVA ───────────────────────────────────────────────────────────────────────

export type TvaRate = 0 | 2.1 | 5.5 | 10 | 20;

// ── Expense (achat professionnel) ─────────────────────────────────────────────

export interface Expense {
  id: string;
  description: string;
  /** Montant total TTC payé */
  amountTTC: number;
  tvaRate: TvaRate;
  category: ExpenseCategory;
}

export type ExpenseCategory =
  | "materiel"
  | "logiciel"
  | "formation"
  | "deplacement"
  | "communication"
  | "loyer"
  | "autre";

// ── Tax calculator input ──────────────────────────────────────────────────────

export interface TaxInput {
  activityType: ActivityType;
  /** Chiffre d'affaires annuel HT en euros */
  annualRevenue: number;
  /** ACRE : exonération partielle 1ère année (50% de réduction) */
  hasACRE: boolean;
  /** Versement libératoire de l'impôt sur le revenu */
  hasVersementLiberatoire: boolean;
  /** Taux de TVA facturé aux clients (si assujetti) */
  billingTvaRate: TvaRate;
  expenses: Expense[];
}

// ── Tax calculator output ─────────────────────────────────────────────────────

export interface CotisationsBreakdown {
  /** Cotisations avant ACRE */
  base: number;
  /** Réduction ACRE (50%) */
  acreReduction: number;
  /** Montant final à payer */
  final: number;
  /** Taux effectif appliqué */
  effectiveRate: number;
}

export interface TaxResult {
  // Charges sociales
  cotisationsSociales: CotisationsBreakdown;
  cfp: number;
  versementLiberatoire: number | null;
  totalCharges: number;

  // Revenu net
  netAfterCharges: number;

  // Revenu imposable (régime micro, si pas de versement libératoire)
  abattementForfaitaire: number;
  abattementRate: number;
  revenueImposable: number;

  // TVA
  tvaThreshold: number;
  tvaTolerance: number;
  isAboveTvaThreshold: boolean;
  isAboveTvaTolerance: boolean;
  tvaCollectee: number;
  tvaDeductible: number;
  tvaSolde: number;

  // Plafond auto-entrepreneur
  aeThreshold: number;
  isAboveAeThreshold: boolean;
  caProgressPercent: number;

  // Résumé achats
  totalExpensesTTC: number;
  totalExpensesHT: number;
  totalTvaPaid: number;
}
