import { ArrowDownCircle, ArrowUpCircle, CheckCircle2, XCircle, Landmark } from "lucide-react";
import type { TaxResult } from "@/lib/types";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface Props {
  result: TaxResult;
}

export function TvaSection({ result }: Props) {
  const {
    isAboveTvaThreshold,
    isAboveTvaTolerance,
    tvaThreshold,
    tvaTolerance,
    tvaCollectee,
    tvaDeductible,
    tvaSolde,
    totalTvaPaid,
  } = result;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Landmark className="h-5 w-5" />
            TVA
          </CardTitle>
          <Badge variant={isAboveTvaThreshold ? "warning" : "success"}>
            {isAboveTvaThreshold ? "Assujetti TVA" : "Franchise TVA"}
          </Badge>
        </div>
        <CardDescription>
          Seuil de franchise en base : {formatNumber(tvaThreshold)} € (tolérance :{" "}
          {formatNumber(tvaTolerance)} €)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isAboveTvaThreshold ? (
          /* === Sous le seuil — Franchise en base === */
          <div className="space-y-3">
            <Alert variant="success">
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>Franchise en base de TVA active</AlertTitle>
              <AlertDescription>
                Votre CA est sous le seuil de {formatNumber(tvaThreshold)} €. Vous bénéficiez
                de la franchise en base : vous ne facturez pas de TVA et vous n'en déclarez pas.
              </AlertDescription>
            </Alert>

            <div className="rounded-md bg-muted p-4 space-y-2 text-sm">
              <p className="font-medium">Obligations en franchise TVA :</p>
              <ul className="space-y-1 text-muted-foreground list-disc list-inside">
                <li>
                  Mention obligatoire sur les factures :{" "}
                  <em>«&nbsp;TVA non applicable, art. 293 B du CGI&nbsp;»</em>
                </li>
                <li>Aucune déclaration de TVA à déposer</li>
                <li>TVA payée sur vos achats non récupérable (charge définitive)</li>
                <li>
                  TVA payée sur les achats :{" "}
                  <strong>{formatCurrency(totalTvaPaid)}</strong> (coût réel)
                </li>
              </ul>
            </div>

            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <p className="font-medium mb-1">Seuil de tolérance : {formatNumber(tvaTolerance)} €</p>
              <p className="text-xs">
                Si vous dépassez {formatNumber(tvaThreshold)} € mais restez sous{" "}
                {formatNumber(tvaTolerance)} € pendant 2 années consécutives, vous conservez la
                franchise la première année. Au-delà, assujettissement obligatoire dès le 1er jour
                du mois de dépassement.
              </p>
            </div>
          </div>
        ) : (
          /* === Au-dessus du seuil — Assujetti TVA === */
          <div className="space-y-4">
            {isAboveTvaTolerance && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Dépassement du seuil de tolérance</AlertTitle>
                <AlertDescription>
                  Vous dépassez {formatNumber(tvaTolerance)} €. L'assujettissement à la TVA est
                  immédiat, dès le 1er jour du mois de dépassement.
                </AlertDescription>
              </Alert>
            )}

            <Alert variant="warning">
              <AlertTitle>Vous êtes assujetti à la TVA</AlertTitle>
              <AlertDescription>
                Vous devez facturer la TVA à vos clients, déposer des déclarations de TVA
                (CA12 annuelle ou CA3 mensuelle/trimestrielle) et reverser le solde à l'administration.
              </AlertDescription>
            </Alert>

            <div className="divide-y">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2">
                  <ArrowUpCircle className="h-4 w-4 text-red-500" />
                  <div>
                    <p className="text-sm font-medium">TVA collectée</p>
                    <p className="text-xs text-muted-foreground">
                      TVA facturée à vos clients sur votre CA
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-red-600">{formatCurrency(tvaCollectee)}</span>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2">
                  <ArrowDownCircle className="h-4 w-4 text-green-500" />
                  <div>
                    <p className="text-sm font-medium">TVA déductible</p>
                    <p className="text-xs text-muted-foreground">
                      TVA récupérée sur vos achats professionnels
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-green-600">
                  −{formatCurrency(tvaDeductible)}
                </span>
              </div>

              <Separator className="my-1" />

              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold">
                    TVA à reverser à l'État
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {tvaSolde < 0 ? "Crédit de TVA (remboursable)" : "Solde dû"}
                  </p>
                </div>
                <span
                  className={`text-lg font-bold ${
                    tvaSolde < 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {formatCurrency(Math.abs(tvaSolde))}
                </span>
              </div>
            </div>

            <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">Régimes de déclaration TVA :</p>
              <ul className="space-y-0.5 list-disc list-inside">
                <li>
                  <strong>Réel simplifié (CA12)</strong> : annuel si TVA &lt; 15 000 €/an —
                  2 acomptes (55 % en juillet, 40 % en décembre)
                </li>
                <li>
                  <strong>Réel normal (CA3)</strong> : mensuel ou trimestriel si TVA ≥ 15 000 €/an
                </li>
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
