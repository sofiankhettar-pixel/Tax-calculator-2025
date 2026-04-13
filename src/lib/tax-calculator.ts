/**
 * Calculateur de taxes pour auto-entrepreneur en France — 2025
 *
 * Sources :
 * - URSSAF : https://www.autoentrepreneur.urssaf.fr
 * - Service-Public.fr
 * - Legisocial.fr (cotisations 2025)
 * - Portail-autoentrepreneur.fr (seuils TVA 2025)
 */

import type {
  ActivityType,
  CotisationsBreakdown,
  TaxInput,
  TaxResult,
  TvaRate,
} from "./types";

// ── Taux de cotisations sociales 2025 (hors CFP) ─────────────────────────────

const SOCIAL_CONTRIBUTION_RATES: Record<ActivityType, number> = {
  bic_marchandises: 0.123, // 12,3 % — vente de marchandises / hébergement
  bic_services: 0.214, // 21,4 % — prestations de services commerciales / artisanales
  bnc: 0.232, // 23,2 % — professions libérales (CIPAV ou SSI)
};

// ── CFP — Contribution à la Formation Professionnelle ─────────────────────────

const CFP_RATES: Record<ActivityType, number> = {
  bic_marchandises: 0.001, // 0,1 % — commerçants
  bic_services: 0.003, // 0,3 % — artisans
  bnc: 0.002, // 0,2 % — professions libérales
};

// ── Versement libératoire de l'IR (option) ────────────────────────────────────

const VERSEMENT_LIBERATOIRE_RATES: Record<ActivityType, number> = {
  bic_marchandises: 0.01, // 1,0 %
  bic_services: 0.017, // 1,7 %
  bnc: 0.022, // 2,2 %
};

// ── Abattements forfaitaires (calcul du revenu imposable) ────────────────────

const ABATTEMENT_RATES: Record<ActivityType, number> = {
  bic_marchandises: 0.71, // 71 %
  bic_services: 0.5, // 50 %
  bnc: 0.34, // 34 %
};

// ── Seuils de franchise en base de TVA 2025 ──────────────────────────────────
// Source : décret n° 2024-1391 du 31 décembre 2024

const TVA_FRANCHISE_THRESHOLDS: Record<ActivityType, number> = {
  bic_marchandises: 85_000, // livraisons de biens / hébergement
  bic_services: 37_500, // prestations de services
  bnc: 37_500, // professions libérales
};

const TVA_TOLERANCE_THRESHOLDS: Record<ActivityType, number> = {
  bic_marchandises: 93_500,
  bic_services: 41_250,
  bnc: 41_250,
};

// ── Plafonds chiffre d'affaires auto-entrepreneur 2025 ───────────────────────

const AE_REVENUE_THRESHOLDS: Record<ActivityType, number> = {
  bic_marchandises: 188_700,
  bic_services: 77_700,
  bnc: 77_700,
};

// ── Labels & descriptions (pour l'UI) ────────────────────────────────────────

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  bic_marchandises: "BIC Marchandises",
  bic_services: "BIC Services",
  bnc: "BNC Libéral",
};

export const ACTIVITY_DESCRIPTIONS: Record<ActivityType, string> = {
  bic_marchandises:
    "Vente de marchandises, fournitures, denrées, activités d'hébergement (ex. hôtels, chambres d'hôtes)",
  bic_services:
    "Prestations de services commerciales ou artisanales (ex. plombier, coiffeur, consultant)",
  bnc: "Professions libérales réglementées ou non, relevant du CIPAV ou de la SSI (ex. médecin, développeur, traducteur)",
};

export const TVA_RATE_LABELS: Record<TvaRate, string> = {
  20: "20 % — Taux normal",
  10: "10 % — Taux intermédiaire (restauration, travaux…)",
  5.5: "5,5 % — Taux réduit (alimentation, livres…)",
  2.1: "2,1 % — Taux super-réduit (médicaments, presse…)",
  0: "0 % — Exonéré",
};

// ── Helpers TVA ───────────────────────────────────────────────────────────────

export function getAmountHT(amountTTC: number, tvaRate: TvaRate): number {
  if (tvaRate === 0) return amountTTC;
  return amountTTC / (1 + tvaRate / 100);
}

export function getTvaAmount(amountTTC: number, tvaRate: TvaRate): number {
  return amountTTC - getAmountHT(amountTTC, tvaRate);
}

// ── Accesseurs publics des constantes ────────────────────────────────────────

export function getSocialRate(activityType: ActivityType): number {
  return SOCIAL_CONTRIBUTION_RATES[activityType];
}

export function getCFPRate(activityType: ActivityType): number {
  return CFP_RATES[activityType];
}

export function getVersementLiberatoireRate(activityType: ActivityType): number {
  return VERSEMENT_LIBERATOIRE_RATES[activityType];
}

export function getAbattementRate(activityType: ActivityType): number {
  return ABATTEMENT_RATES[activityType];
}

export function getTvaThreshold(activityType: ActivityType): number {
  return TVA_FRANCHISE_THRESHOLDS[activityType];
}

export function getAeThreshold(activityType: ActivityType): number {
  return AE_REVENUE_THRESHOLDS[activityType];
}

// ── Calcul principal ──────────────────────────────────────────────────────────

export function calculateTaxes(input: TaxInput): TaxResult {
  const {
    activityType,
    annualRevenue,
    hasACRE,
    hasVersementLiberatoire,
    expenses,
    billingTvaRate,
  } = input;

  // Cotisations sociales
  const baseRate = SOCIAL_CONTRIBUTION_RATES[activityType];
  const acreReductionRate = hasACRE ? baseRate * 0.5 : 0;
  const effectiveRate = baseRate - acreReductionRate;

  const cotisationsSociales: CotisationsBreakdown = {
    base: annualRevenue * baseRate,
    acreReduction: annualRevenue * acreReductionRate,
    final: annualRevenue * effectiveRate,
    effectiveRate,
  };

  // CFP
  const cfp = annualRevenue * CFP_RATES[activityType];

  // Versement libératoire (optionnel)
  const versementLiberatoire = hasVersementLiberatoire
    ? annualRevenue * VERSEMENT_LIBERATOIRE_RATES[activityType]
    : null;

  // Total charges
  const totalCharges =
    cotisationsSociales.final + cfp + (versementLiberatoire ?? 0);

  // Revenu net après charges sociales
  const netAfterCharges = annualRevenue - totalCharges;

  // Revenu imposable (micro-fiscal, si pas de versement libératoire)
  const abattementRate = ABATTEMENT_RATES[activityType];
  const abattementForfaitaire = annualRevenue * abattementRate;
  const revenueImposable = annualRevenue - abattementForfaitaire;

  // TVA
  const tvaThreshold = TVA_FRANCHISE_THRESHOLDS[activityType];
  const tvaTolerance = TVA_TOLERANCE_THRESHOLDS[activityType];
  const isAboveTvaThreshold = annualRevenue > tvaThreshold;
  const isAboveTvaTolerance = annualRevenue > tvaTolerance;

  // TVA collectée sur le CA facturé (le CA déclaré est HT si assujetti)
  const tvaCollectee = isAboveTvaThreshold
    ? annualRevenue * (billingTvaRate / 100)
    : 0;

  // TVA déductible sur achats (récupérable uniquement si assujetti)
  const tvaDeductible = isAboveTvaThreshold
    ? expenses.reduce((sum, e) => sum + getTvaAmount(e.amountTTC, e.tvaRate), 0)
    : 0;

  const tvaSolde = tvaCollectee - tvaDeductible;

  // Plafond auto-entrepreneur
  const aeThreshold = AE_REVENUE_THRESHOLDS[activityType];
  const isAboveAeThreshold = annualRevenue > aeThreshold;
  const caProgressPercent = Math.min((annualRevenue / aeThreshold) * 100, 100);

  // Résumé des achats
  const totalExpensesTTC = expenses.reduce((sum, e) => sum + e.amountTTC, 0);
  const totalExpensesHT = expenses.reduce(
    (sum, e) => sum + getAmountHT(e.amountTTC, e.tvaRate),
    0
  );
  const totalTvaPaid = totalExpensesTTC - totalExpensesHT;

  return {
    cotisationsSociales,
    cfp,
    versementLiberatoire,
    totalCharges,
    netAfterCharges,
    abattementForfaitaire,
    abattementRate,
    revenueImposable,
    tvaThreshold,
    tvaTolerance,
    isAboveTvaThreshold,
    isAboveTvaTolerance,
    tvaCollectee,
    tvaDeductible,
    tvaSolde,
    aeThreshold,
    isAboveAeThreshold,
    caProgressPercent,
    totalExpensesTTC,
    totalExpensesHT,
    totalTvaPaid,
  };
}
