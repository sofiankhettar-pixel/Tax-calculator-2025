# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Node.js is installed at `C:\Program Files\nodejs\` but is **not in the system PATH**. All commands must be run via PowerShell with the PATH patched, or via `!` in Claude Code:

```powershell
# Always prefix PowerShell sessions with:
$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
cd "C:\Users\User\Desktop\claude\Tax-calculator"

npm run dev      # Start dev server → http://localhost:5173
npm run build    # TypeScript check + Vite production build
npm run preview  # Preview the production build
```

To fix the PATH permanently (run PowerShell as Administrator once):
```powershell
[System.Environment]::SetEnvironmentVariable("PATH", [System.Environment]::GetEnvironmentVariable("PATH","Machine") + ";C:\Program Files\nodejs", "Machine")
```

## Architecture

### Data flow

`TaxInput` (user state in `App.tsx`) → `calculateTaxes()` → `TaxResult` → display components.

All calculation logic is pure and side-effect-free. `App.tsx` calls `useMemo(() => calculateTaxes(input), [input])` — no hooks, stores, or async involved.

### Core domain: `src/lib/`

- **`types.ts`** — All TypeScript interfaces. `TaxInput` is the form state; `TaxResult` is the computed output. `ActivityType` (`"bic_marchandises" | "bic_services" | "bnc"`) drives every rate lookup.
- **`tax-calculator.ts`** — Single source of truth for all 2025 French tax rates. Every constant (social rates, CFP, TVA thresholds, AE ceilings) lives here as a `Record<ActivityType, number>`. The exported `calculateTaxes(input: TaxInput): TaxResult` function is the only entry point. Also exports individual getter functions (`getSocialRate`, `getTvaThreshold`, etc.) used by UI components to display rate info.
- **`utils.ts`** — `formatCurrency` (Intl fr-FR), `formatPercent`, `formatNumber`.

### UI components: `src/components/`

Each component receives only what it needs — no shared context or global state:

| Component | Receives | Renders |
|---|---|---|
| `RevenueForm` | `TaxInput`, `onChange` | Activity tabs, CA input, ACRE/VL switches, billing TVA select |
| `ExpensesForm` | `expenses[]`, `onExpensesChange`, `isAboveTvaThreshold` | Add/delete purchases, TTC/HT/TVA breakdown per item |
| `TaxBreakdown` | `TaxResult`, `TaxInput` | CA progress bar, charges detail, net income cards, monthly estimate |
| `TvaSection` | `TaxResult` | Franchise vs assujetti status, TVA collectée/déductible/solde |
| `ThresholdAlerts` | `TaxResult`, `activityType` | Warning banners for AE ceiling and TVA threshold crossings |

### shadcn/ui components: `src/components/ui/`

Copied from shadcn (MIT) — **do not run `npx shadcn add`**, these are already installed manually. Uses Tailwind CSS v3 with CSS variables for theming (defined in `src/index.css`). Path alias `@/` maps to `src/`.

## French Tax Rates (2025)

All rates are in `src/lib/tax-calculator.ts`. Sources: URSSAF, décret n° 2024-1391.

| | BIC Marchandises | BIC Services | BNC Libéral |
|---|---|---|---|
| Cotisations sociales | 12,3 % | 21,4 % | 23,2 % |
| CFP | 0,1 % | 0,3 % | 0,2 % |
| Versement libératoire IR | 1,0 % | 1,7 % | 2,2 % |
| Abattement forfaitaire | 71 % | 50 % | 34 % |
| Seuil TVA franchise | 85 000 € | 37 500 € | 37 500 € |
| Seuil TVA tolérance | 93 500 € | 41 250 € | 41 250 € |
| Plafond CA auto-entrepreneur | 188 700 € | 77 700 € | 77 700 € |

**ACRE** = −50 % sur les cotisations sociales (12 premiers mois, demande URSSAF sous 45 jours).  
**TVA déductible** sur achats = récupérable uniquement si CA > seuil de franchise. En dessous : charge définitive, mention «TVA non applicable, art. 293 B du CGI» obligatoire sur les factures.  
**Versement libératoire** : IR payé forfaitairement avec les cotisations. Éligible si RFR N-2 ≤ 28 797 € (1 part).

## Updating tax rates

When rates change annually, update only `src/lib/tax-calculator.ts` — all constants are co-located at the top of the file. No other files need changing for rate updates.
