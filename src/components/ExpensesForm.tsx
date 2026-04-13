import { useState } from "react";
import { Plus, Trash2, ShoppingBag } from "lucide-react";
import type { Expense, ExpenseCategory, TvaRate } from "@/lib/types";
import { TVA_RATE_LABELS, getAmountHT, getTvaAmount } from "@/lib/tax-calculator";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Props {
  expenses: Expense[];
  onExpensesChange: (expenses: Expense[]) => void;
  isAboveTvaThreshold: boolean;
}

const TVA_RATES: TvaRate[] = [20, 10, 5.5, 2.1, 0];

const CATEGORIES: Record<ExpenseCategory, string> = {
  materiel: "Matériel / Équipement",
  logiciel: "Logiciel / Abonnement",
  formation: "Formation / Livres",
  deplacement: "Déplacement / Transport",
  communication: "Communication / Marketing",
  loyer: "Loyer / Bureau",
  autre: "Autre",
};

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  materiel: "bg-blue-100 text-blue-800",
  logiciel: "bg-purple-100 text-purple-800",
  formation: "bg-green-100 text-green-800",
  deplacement: "bg-orange-100 text-orange-800",
  communication: "bg-pink-100 text-pink-800",
  loyer: "bg-yellow-100 text-yellow-800",
  autre: "bg-gray-100 text-gray-700",
};

interface NewExpense {
  description: string;
  amountTTC: string;
  tvaRate: TvaRate;
  category: ExpenseCategory;
}

const DEFAULT_NEW_EXPENSE: NewExpense = {
  description: "",
  amountTTC: "",
  tvaRate: 20,
  category: "autre",
};

export function ExpensesForm({ expenses, onExpensesChange, isAboveTvaThreshold }: Props) {
  const [newExpense, setNewExpense] = useState<NewExpense>(DEFAULT_NEW_EXPENSE);

  function handleAdd() {
    const amountTTC = parseFloat(newExpense.amountTTC.replace(",", "."));
    if (!newExpense.description.trim() || isNaN(amountTTC) || amountTTC <= 0) return;

    const expense: Expense = {
      id: crypto.randomUUID(),
      description: newExpense.description.trim(),
      amountTTC,
      tvaRate: newExpense.tvaRate,
      category: newExpense.category,
    };

    onExpensesChange([...expenses, expense]);
    setNewExpense(DEFAULT_NEW_EXPENSE);
  }

  function handleDelete(id: string) {
    onExpensesChange(expenses.filter((e) => e.id !== id));
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleAdd();
  }

  const totalTTC = expenses.reduce((sum, e) => sum + e.amountTTC, 0);
  const totalHT = expenses.reduce((sum, e) => sum + getAmountHT(e.amountTTC, e.tvaRate), 0);
  const totalTVA = expenses.reduce((sum, e) => sum + getTvaAmount(e.amountTTC, e.tvaRate), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <ShoppingBag className="h-5 w-5" />
          Achats professionnels
        </CardTitle>
        <CardDescription>
          Listez vos achats pour calculer la TVA récupérable (si assujetti) et visualiser vos
          dépenses.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Formulaire d'ajout */}
        <div className="rounded-md border p-4 space-y-3 bg-muted/30">
          <p className="text-sm font-medium">Ajouter un achat</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="exp-description" className="text-xs">
                Description
              </Label>
              <Input
                id="exp-description"
                placeholder="Ex : Ordinateur portable"
                value={newExpense.description}
                onChange={(e) => setNewExpense((p) => ({ ...p, description: e.target.value }))}
                onKeyDown={handleKeyDown}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="exp-amount" className="text-xs">
                Montant TTC (€)
              </Label>
              <Input
                id="exp-amount"
                type="number"
                min={0}
                step={0.01}
                placeholder="0,00"
                value={newExpense.amountTTC}
                onChange={(e) => setNewExpense((p) => ({ ...p, amountTTC: e.target.value }))}
                onKeyDown={handleKeyDown}
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Taux de TVA</Label>
              <Select
                value={String(newExpense.tvaRate)}
                onValueChange={(v) =>
                  setNewExpense((p) => ({ ...p, tvaRate: parseFloat(v) as TvaRate }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TVA_RATES.map((r) => (
                    <SelectItem key={r} value={String(r)}>
                      {TVA_RATE_LABELS[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <Label className="text-xs">Catégorie</Label>
              <Select
                value={newExpense.category}
                onValueChange={(v) =>
                  setNewExpense((p) => ({ ...p, category: v as ExpenseCategory }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.entries(CATEGORIES) as [ExpenseCategory, string][]).map(
                    ([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleAdd} size="sm" className="w-full">
            <Plus className="h-4 w-4" />
            Ajouter l'achat
          </Button>
        </div>

        {/* Liste des achats */}
        {expenses.length > 0 ? (
          <div className="space-y-2">
            {expenses.map((expense) => {
              const ht = getAmountHT(expense.amountTTC, expense.tvaRate);
              const tva = getTvaAmount(expense.amountTTC, expense.tvaRate);

              return (
                <div
                  key={expense.id}
                  className="flex items-start justify-between gap-2 rounded-md border p-3 bg-background"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium truncate">
                        {expense.description}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          CATEGORY_COLORS[expense.category]
                        }`}
                      >
                        {CATEGORIES[expense.category]}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 flex gap-3 flex-wrap">
                      <span>TTC : {formatCurrency(expense.amountTTC)}</span>
                      <span>HT : {formatCurrency(ht)}</span>
                      {expense.tvaRate > 0 && (
                        <span className="text-blue-600">
                          TVA {expense.tvaRate}% : {formatCurrency(tva)}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(expense.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}

            <Separator />

            {/* Totaux */}
            <div className="rounded-md bg-muted p-3 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total TTC</span>
                <span className="font-medium">{formatCurrency(totalTTC)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total HT</span>
                <span className="font-medium">{formatCurrency(totalHT)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">TVA payée</span>
                <span
                  className={`font-medium ${
                    isAboveTvaThreshold ? "text-green-600" : "text-muted-foreground"
                  }`}
                >
                  {formatCurrency(totalTVA)}
                  {isAboveTvaThreshold && (
                    <Badge variant="success" className="ml-2 text-xs">
                      Récupérable
                    </Badge>
                  )}
                </span>
              </div>
            </div>

            {!isAboveTvaThreshold && totalTVA > 0 && (
              <p className="text-xs text-muted-foreground italic">
                En franchise de TVA, la TVA payée sur vos achats n'est pas récupérable. Elle est
                une charge définitive.
              </p>
            )}
          </div>
        ) : (
          <div className="text-center py-6 text-sm text-muted-foreground">
            Aucun achat enregistré. Ajoutez vos dépenses professionnelles ci-dessus.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
