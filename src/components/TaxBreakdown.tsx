import {
  TrendingDown,
  TrendingUp,
  Wallet,
  Building2,
  GraduationCap,
  Receipt,
} from "lucide-react";
import type { TaxInput, TaxResult } from "@/lib/types";
import { ACTIVITY_LABELS } from "@/lib/tax-calculator";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Props {
  result: TaxResult;
  input: TaxInput;
}

interface ChargeRowProps {
  label: string;
  sublabel?: string;
  amount: number;
  rate?: number;
  highlight?: "reduction" | "total";
}

function ChargeRow({ label, sublabel, amount, rate, highlight }: ChargeRowProps) {
  return (
    <div
      className={`flex items-center justify-between py-2 ${
        highlight === "total"
          ? "font-semibold text-foreground"
          : highlight === "reduction"
          ? "text-green-700"
          : "text-muted-foreground"
      }`}
    >
      <div>
        <div className="text-sm">{label}</div>
        {sublabel && <div className="text-xs opacity-70">{sublabel}</div>}
      </div>
      <div className="text-right">
        <div className="text-sm font-medium">
          {highlight === "reduction" ? "−" : ""}
          {formatCurrency(amount)}
        </div>
        {rate !== undefined && (
          <div className="text-xs opacity-70">{formatPercent(rate)} du CA</div>
        )}
      </div>
    </div>
  );
}

export function TaxBreakdown({ result, input }: Props) {
  const {
    cotisationsSociales,
    cfp,
    versementLiberatoire,
    totalCharges,
    netAfterCharges,
    abattementForfaitaire,
    abattementRate,
    revenueImposable,
    aeThreshold,
    isAboveAeThreshold,
    caProgressPercent,
  } = result;

  const { activityType, annualRevenue, hasACRE, hasVersementLiberatoire } = input;

  const chargePercent = annualRevenue > 0 ? totalCharges / annualRevenue : 0;

  return (
    <div className="space-y-4">
      {/* Barre de progression CA */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Chiffre d'affaires</CardTitle>
            <Badge variant={isAboveAeThreshold ? "destructive" : "success"}>
              {isAboveAeThreshold ? "Plafond dépassé" : "Dans les limites"}
            </Badge>
          </div>
          <CardDescription>
            Plafond auto-entrepreneur — {ACTIVITY_LABELS[activityType]}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm mb-1">
            <span className="font-semibold text-lg">{formatCurrency(annualRevenue)}</span>
            <span className="text-muted-foreground">/ {formatNumber(aeThreshold)} €</span>
          </div>
          <Progress
            value={caProgressPercent}
            className={`h-3 ${
              caProgressPercent >= 90
                ? "[&>div]:bg-red-500"
                : caProgressPercent >= 70
                ? "[&>div]:bg-amber-500"
                : "[&>div]:bg-green-500"
            }`}
          />
          <p className="text-xs text-muted-foreground">
            {caProgressPercent.toFixed(1)} % du plafond utilisé
            {!isAboveAeThreshold && (
              <span>
                {" "}— Marge restante : {formatCurrency(aeThreshold - annualRevenue)}
              </span>
            )}
          </p>
        </CardContent>
      </Card>

      {/* Détail des charges */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Charges sociales et fiscales
          </CardTitle>
          <CardDescription>
            Décomposition des prélèvements obligatoires sur votre CA
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {/* Cotisations sociales */}
            <ChargeRow
              label="Cotisations sociales (URSSAF)"
              sublabel={`Taux de base : ${formatPercent(cotisationsSociales.base / (annualRevenue || 1))}`}
              amount={cotisationsSociales.base}
            />

            {hasACRE && cotisationsSociales.acreReduction > 0 && (
              <ChargeRow
                label="Réduction ACRE −50 %"
                sublabel="Exonération 1ère année"
                amount={cotisationsSociales.acreReduction}
                highlight="reduction"
              />
            )}

            <ChargeRow
              label={hasACRE ? "Cotisations après ACRE" : "Cotisations sociales nettes"}
              amount={cotisationsSociales.final}
              rate={cotisationsSociales.effectiveRate}
            />

            <ChargeRow
              label="CFP — Formation professionnelle"
              sublabel="Contribution à la Formation Professionnelle"
              amount={cfp}
              rate={cfp / (annualRevenue || 1)}
            />

            {hasVersementLiberatoire && versementLiberatoire !== null && (
              <ChargeRow
                label="Versement libératoire IR"
                sublabel="Impôt sur le revenu forfaitaire"
                amount={versementLiberatoire}
                rate={versementLiberatoire / (annualRevenue || 1)}
              />
            )}

            <Separator className="my-1" />

            <ChargeRow
              label="Total des charges"
              sublabel={`${formatPercent(chargePercent)} du CA`}
              amount={totalCharges}
              highlight="total"
            />
          </div>
        </CardContent>
      </Card>

      {/* Revenus nets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-green-100 p-2">
                <Wallet className="h-5 w-5 text-green-700" />
              </div>
              <div>
                <p className="text-xs text-green-700 font-medium">Revenu net après charges</p>
                <p className="text-xl font-bold text-green-800">
                  {formatCurrency(netAfterCharges)}
                </p>
                <p className="text-xs text-green-600">
                  {annualRevenue > 0
                    ? `${(100 - chargePercent * 100).toFixed(1)} % du CA`
                    : "—"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-2">
                {hasVersementLiberatoire ? (
                  <Receipt className="h-5 w-5 text-blue-700" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-blue-700" />
                )}
              </div>
              <div>
                {hasVersementLiberatoire ? (
                  <>
                    <p className="text-xs text-blue-700 font-medium">IR inclus (versement lib.)</p>
                    <p className="text-xl font-bold text-blue-800">
                      {formatCurrency(versementLiberatoire ?? 0)}
                    </p>
                    <p className="text-xs text-blue-600">IR déjà intégré dans les charges</p>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-blue-700 font-medium">Revenu imposable (IR)</p>
                    <p className="text-xl font-bold text-blue-800">
                      {formatCurrency(revenueImposable)}
                    </p>
                    <p className="text-xs text-blue-600">
                      Après abattement {formatPercent(abattementRate)} ({formatCurrency(abattementForfaitaire)})
                    </p>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Synthèse mensuelle */}
      {annualRevenue > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Estimation mensuelle
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className="rounded-md bg-muted p-3">
                <div className="text-lg font-bold">{formatCurrency(annualRevenue / 12)}</div>
                <div className="text-xs text-muted-foreground">CA moyen / mois</div>
              </div>
              <div className="rounded-md bg-red-50 p-3">
                <div className="text-lg font-bold text-red-700">
                  {formatCurrency(totalCharges / 12)}
                </div>
                <div className="text-xs text-red-600">Charges / mois</div>
              </div>
              <div className="rounded-md bg-green-50 p-3">
                <div className="text-lg font-bold text-green-700">
                  {formatCurrency(netAfterCharges / 12)}
                </div>
                <div className="text-xs text-green-600">Net / mois</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info IR si pas de versement libératoire */}
      {!hasVersementLiberatoire && annualRevenue > 0 && (
        <Card className="border-dashed">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <GraduationCap className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">
                  Impôt sur le revenu (barème progressif)
                </p>
                <p>
                  Votre revenu imposable de{" "}
                  <strong>{formatCurrency(revenueImposable)}</strong> sera intégré à votre
                  déclaration annuelle 2042-C-PRO. L'impôt dépend de votre situation familiale
                  et de vos autres revenus (barème progressif de 0 % à 45 %).
                </p>
                <p>
                  Pensez à provisionner environ <strong>10 à 20 %</strong> supplémentaires selon
                  votre tranche marginale d'imposition.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
