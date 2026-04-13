import { useMemo, useState } from "react";
import { Calculator, ExternalLink } from "lucide-react";
import type { TaxInput } from "@/lib/types";
import { calculateTaxes } from "@/lib/tax-calculator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RevenueForm } from "@/components/RevenueForm";
import { ExpensesForm } from "@/components/ExpensesForm";
import { TaxBreakdown } from "@/components/TaxBreakdown";
import { TvaSection } from "@/components/TvaSection";
import { ThresholdAlerts } from "@/components/ThresholdAlerts";

const DEFAULT_INPUT: TaxInput = {
  activityType: "bic_services",
  annualRevenue: 0,
  hasACRE: false,
  hasVersementLiberatoire: false,
  billingTvaRate: 20,
  expenses: [],
};

export default function App() {
  const [input, setInput] = useState<TaxInput>(DEFAULT_INPUT);

  const result = useMemo(() => calculateTaxes(input), [input]);

  function handleExpensesChange(expenses: TaxInput["expenses"]) {
    setInput((prev) => ({ ...prev, expenses }));
  }

  return (
    <TooltipProvider delayDuration={300}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
        {/* Header */}
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary p-2">
                <Calculator className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold leading-none">
                  Simulateur Fiscal Auto-Entrepreneur
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Taux 2025 — URSSAF / DGFiP
                </p>
              </div>
            </div>
            <a
              href="https://www.autoentrepreneur.urssaf.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              URSSAF officiel
            </a>
          </div>
        </header>

        {/* Main content */}
        <main className="container mx-auto px-4 py-8 max-w-6xl">
          {/* Alertes sur les seuils */}
          {input.annualRevenue > 0 && (
            <div className="mb-6">
              <ThresholdAlerts result={result} activityType={input.activityType} />
            </div>
          )}

          {/* Layout en deux colonnes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Colonne gauche — Paramètres */}
            <div className="space-y-6">
              <RevenueForm input={input} onChange={setInput} />
              <ExpensesForm
                expenses={input.expenses}
                onExpensesChange={handleExpensesChange}
                isAboveTvaThreshold={result.isAboveTvaThreshold}
              />
            </div>

            {/* Colonne droite — Résultats */}
            <div className="space-y-6">
              {input.annualRevenue > 0 ? (
                <>
                  <TaxBreakdown result={result} input={input} />
                  <TvaSection result={result} />
                </>
              ) : (
                <div className="flex items-center justify-center h-64 rounded-lg border-2 border-dashed border-muted-foreground/20">
                  <div className="text-center space-y-2">
                    <Calculator className="h-10 w-10 text-muted-foreground/40 mx-auto" />
                    <p className="text-muted-foreground text-sm">
                      Saisissez votre chiffre d'affaires pour voir les résultats
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t mt-12 bg-white/50">
          <div className="container mx-auto px-4 py-6 text-center text-xs text-muted-foreground space-y-1">
            <p>
              Simulateur basé sur les taux en vigueur en 2025 (URSSAF, DGFiP). Les résultats sont
              indicatifs et ne constituent pas un conseil fiscal.
            </p>
            <p>
              Sources :{" "}
              <a
                href="https://www.autoentrepreneur.urssaf.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground"
              >
                URSSAF
              </a>{" "}
              ·{" "}
              <a
                href="https://www.service-public.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground"
              >
                Service-Public.fr
              </a>{" "}
              ·{" "}
              <a
                href="https://www.impots.gouv.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground"
              >
                impots.gouv.fr
              </a>
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
