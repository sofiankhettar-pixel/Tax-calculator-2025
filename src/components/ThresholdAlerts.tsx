import { AlertTriangle, Info } from "lucide-react";
import type { ActivityType, TaxResult } from "@/lib/types";
import { ACTIVITY_LABELS } from "@/lib/tax-calculator";
import { formatNumber } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface Props {
  result: TaxResult;
  activityType: ActivityType;
}

export function ThresholdAlerts({ result, activityType }: Props) {
  const {
    isAboveAeThreshold,
    aeThreshold,
    isAboveTvaThreshold,
    isAboveTvaTolerance,
    tvaThreshold,
    tvaTolerance,
    caProgressPercent,
  } = result;

  const alerts: React.ReactNode[] = [];

  // Alerte dépassement plafond AE
  if (isAboveAeThreshold) {
    alerts.push(
      <Alert key="ae-exceeded" variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Plafond auto-entrepreneur dépassé !</AlertTitle>
        <AlertDescription>
          Votre CA dépasse le plafond de {formatNumber(aeThreshold)} € pour l'activité{" "}
          {ACTIVITY_LABELS[activityType]}. Vous sortez du régime micro-entrepreneur et devez
          basculer vers un régime réel (EIRL, EURL, SARL…). Consultez un expert-comptable.
        </AlertDescription>
      </Alert>
    );
  } else if (caProgressPercent >= 80) {
    // Alerte approche du plafond AE
    alerts.push(
      <Alert key="ae-warning" variant="warning">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Approche du plafond auto-entrepreneur</AlertTitle>
        <AlertDescription>
          Vous avez utilisé {caProgressPercent.toFixed(0)} % de votre plafond ({formatNumber(aeThreshold)} €).
          Anticipez votre éventuelle sortie du régime micro-entrepreneur si votre activité continue
          de croître.
        </AlertDescription>
      </Alert>
    );
  }

  // Alerte TVA tolérance dépassée
  if (isAboveTvaTolerance) {
    alerts.push(
      <Alert key="tva-exceeded" variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Seuil de tolérance TVA dépassé</AlertTitle>
        <AlertDescription>
          Votre CA dépasse le seuil de tolérance TVA de {formatNumber(tvaTolerance)} €. Vous devez
          vous immatriculer à la TVA immédiatement (dès le 1er jour du mois de dépassement) et
          facturer la TVA à vos clients.
        </AlertDescription>
      </Alert>
    );
  } else if (isAboveTvaThreshold && !isAboveTvaTolerance) {
    // Entre seuil de franchise et seuil de tolérance
    alerts.push(
      <Alert key="tva-threshold" variant="warning">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Seuil de franchise TVA dépassé</AlertTitle>
        <AlertDescription>
          Votre CA dépasse {formatNumber(tvaThreshold)} € mais reste sous le seuil de tolérance de{" "}
          {formatNumber(tvaTolerance)} €. Si ce dépassement se produit pour la 2ème année consécutive,
          l'assujettissement à la TVA sera obligatoire. La première année de dépassement, la franchise
          est conservée.
        </AlertDescription>
      </Alert>
    );
  }

  // Info versement libératoire
  // (aucune alerte spécifique ici, géré dans le formulaire)

  if (alerts.length === 0) return null;

  return <div className="space-y-3">{alerts}</div>;
}
