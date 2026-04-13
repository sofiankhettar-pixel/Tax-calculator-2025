import { Info } from "lucide-react";
import type { ActivityType, TaxInput, TvaRate } from "@/lib/types";
import {
  ACTIVITY_LABELS,
  ACTIVITY_DESCRIPTIONS,
  TVA_RATE_LABELS,
  getVersementLiberatoireRate,
  getSocialRate,
  getCFPRate,
  getAbattementRate,
} from "@/lib/tax-calculator";
import { formatPercent } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Props {
  input: TaxInput;
  onChange: (updated: TaxInput) => void;
}

const TVA_RATES: TvaRate[] = [20, 10, 5.5, 2.1];

function InfoTooltip({ content }: { content: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Info className="h-4 w-4 text-muted-foreground cursor-help inline-block ml-1" />
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{content}</TooltipContent>
    </Tooltip>
  );
}

export function RevenueForm({ input, onChange }: Props) {
  const {
    activityType,
    annualRevenue,
    hasACRE,
    hasVersementLiberatoire,
    billingTvaRate,
  } = input;

  function set<K extends keyof TaxInput>(key: K, value: TaxInput[K]) {
    onChange({ ...input, [key]: value });
  }

  function handleActivityChange(value: string) {
    set("activityType", value as ActivityType);
  }

  function handleRevenueChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = parseFloat(e.target.value.replace(",", ".")) || 0;
    set("annualRevenue", val);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Votre activité</CardTitle>
        <CardDescription>
          Renseignez votre chiffre d'affaires et votre situation fiscale.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Type d'activité */}
        <div className="space-y-2">
          <Label>Type d'activité</Label>
          <Tabs value={activityType} onValueChange={handleActivityChange}>
            <TabsList className="w-full h-auto flex-wrap gap-1 p-1">
              {(Object.keys(ACTIVITY_LABELS) as ActivityType[]).map((type) => (
                <TabsTrigger key={type} value={type} className="flex-1 text-xs">
                  {ACTIVITY_LABELS[type]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <p className="text-xs text-muted-foreground">
            {ACTIVITY_DESCRIPTIONS[activityType]}
          </p>
        </div>

        {/* Taux récapitulatif */}
        <div className="rounded-md bg-muted p-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <div className="font-semibold text-foreground">
              {formatPercent(getSocialRate(activityType))}
            </div>
            <div className="text-muted-foreground">Cotisations sociales</div>
          </div>
          <div>
            <div className="font-semibold text-foreground">
              {formatPercent(getCFPRate(activityType))}
            </div>
            <div className="text-muted-foreground">CFP</div>
          </div>
          <div>
            <div className="font-semibold text-foreground">
              {formatPercent(getAbattementRate(activityType))}
            </div>
            <div className="text-muted-foreground">Abattement IR</div>
          </div>
        </div>

        {/* Chiffre d'affaires */}
        <div className="space-y-2">
          <Label htmlFor="revenue">
            Chiffre d'affaires annuel (€ HT)
            <InfoTooltip content="Saisissez votre CA annuel hors taxes. Si vous êtes sous le seuil de franchise TVA, ce montant correspond à votre CA total facturé." />
          </Label>
          <div className="relative">
            <Input
              id="revenue"
              type="number"
              min={0}
              step={100}
              placeholder="0"
              value={annualRevenue || ""}
              onChange={handleRevenueChange}
              className="pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              €
            </span>
          </div>
        </div>

        {/* ACRE */}
        <div className="flex items-start justify-between gap-4 rounded-md border p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <Label htmlFor="acre" className="cursor-pointer">
                ACRE (1ère année)
              </Label>
              <InfoTooltip content="L'Aide aux Créateurs et Repreneurs d'Entreprise offre une exonération de 50% sur les cotisations sociales pendant les 12 premiers mois. Demande obligatoire à l'URSSAF dans les 45 jours suivant la création." />
            </div>
            <p className="text-xs text-muted-foreground">
              −50 % de cotisations sociales la première année
            </p>
          </div>
          <Switch
            id="acre"
            checked={hasACRE}
            onCheckedChange={(v) => set("hasACRE", v)}
          />
        </div>

        {/* Versement libératoire */}
        <div className="flex items-start justify-between gap-4 rounded-md border p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <Label htmlFor="versement" className="cursor-pointer">
                Versement libératoire de l'IR
              </Label>
              <InfoTooltip content={`Option permettant de payer l'impôt sur le revenu en même temps que les cotisations sociales, au taux de ${formatPercent(getVersementLiberatoireRate(activityType))} sur le CA. Éligible si votre revenu fiscal de référence N-2 ne dépasse pas 28 797 € (1 part).`} />
            </div>
            <p className="text-xs text-muted-foreground">
              IR forfaitaire à {formatPercent(getVersementLiberatoireRate(activityType))} du CA
              — simplifie la déclaration
            </p>
          </div>
          <Switch
            id="versement"
            checked={hasVersementLiberatoire}
            onCheckedChange={(v) => set("hasVersementLiberatoire", v)}
          />
        </div>

        {/* TVA de facturation (affiché seulement si pertinent) */}
        <div className="space-y-2">
          <Label>
            Taux de TVA facturé aux clients
            <InfoTooltip content="Si votre CA dépasse le seuil de franchise (85 000 € pour les ventes, 37 500 € pour les services), vous devez facturer la TVA. Sélectionnez le taux applicable à votre activité." />
          </Label>
          <Select
            value={String(billingTvaRate)}
            onValueChange={(v) => set("billingTvaRate", parseFloat(v) as TvaRate)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TVA_RATES.map((rate) => (
                <SelectItem key={rate} value={String(rate)}>
                  {TVA_RATE_LABELS[rate]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Utilisé uniquement si vous êtes assujetti à la TVA (CA au-delà du seuil de franchise).
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
