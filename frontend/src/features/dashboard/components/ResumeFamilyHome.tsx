import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Item,
  ItemContent,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { useAppSelector } from "@/hooks/useRedux";
import type { TransactionType } from "@/lib/types";

import {
  IconCash,
  IconCashBanknoteDown,
  IconCashBanknoteUp,
  IconCashOff,
  IconCheck,
  IconCopy,
} from "@tabler/icons-react";

import { toast } from "sonner";

import Transactions from "./Transactions";
import ReviewCard from "./KPICardAnimation";
import RegisterTransaction from "./RegisterTransaction";
import FamilyMembers from "./FamilyMembers";
import { Badge } from "@/components/ui/badge";
import { AnimatedList } from "@/components/ui/animated-list";

const formatAmount = (amount: number | string | null | undefined) => {
  const value = Number(amount ?? 0);

  return Number.isFinite(value) ? value : 0;
};

const ResumeFamilyHome = () => {
  const [copied, setCopied] = useState(false);

  const family = useAppSelector((state) => state.family);

  const transactions = family.transactions ?? [];
  const fixedExpenses = family.fixedExpenses ?? [];
  const fixedIncomes = family.fixedIncomes ?? [];

  // Reset copy feedback
  useEffect(() => {
    if (!copied) return;

    const timeout = setTimeout(() => {
      setCopied(false);
    }, 1500);

    return () => clearTimeout(timeout);
  }, [copied]);

  // Financial calculations
  const financialSummary = useMemo(() => {
    const transactionTotals: Record<TransactionType, number> = {
      EXPENSE: 0,
      INCOME: 0,
    };

    transactions.forEach(({ type, amount }) => {
      transactionTotals[type] += formatAmount(amount);
    });

    const totalFixedExpenses = fixedExpenses.reduce(
      (total, item) => total + formatAmount(item.amount),
      0,
    );

    const totalFixedIncomes = fixedIncomes.reduce(
      (total, item) => total + formatAmount(item.amount),
      0,
    );

    return {
      transactionTotals,
      totalFixedExpenses,
      totalFixedIncomes,
      balance: transactionTotals.INCOME - transactionTotals.EXPENSE,
      fixedBudgetUsage:
        formatAmount(family.budget?.fixedLimit) > 0
          ? (totalFixedExpenses / formatAmount(family.budget?.fixedLimit)) * 100
          : 0,
    };
  }, [transactions, fixedExpenses, fixedIncomes, family.budget]);

  const copyFamilyCode = async () => {
    if (!family.inviteCode) {
      toast.error("Código de convite indisponível.");
      return;
    }

    try {
      await navigator.clipboard.writeText(family.inviteCode);

      setCopied(true);
      toast.success("Código de convite copiado!");
    } catch {
      toast.error("Não foi possível copiar o código.");
    }
  };

  const getProgress = (value: number) => Math.min(Math.max(value, 0), 100);

  const recentTransactions = transactions.slice(0, 5);

  const currentMonth = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <section className="grid grid-cols-1 gap-6 p-4 lg:grid-cols-3">
      <section className="relative min-w-0 overflow-hidden lg:col-span-2">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="mr-2 text-3xl font-bold text-primary">
            {family.name}
          </h1>

          <Item variant="outline" size="sm" className="w-auto">
            <ItemMedia>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={copyFamilyCode}
                aria-label="Copiar código da família"
                title="Copiar código"
              >
                {copied ? (
                  <IconCheck className="size-5 text-green-600" />
                ) : (
                  <IconCopy className="size-5" />
                )}
              </Button>
            </ItemMedia>

            <ItemSeparator orientation="vertical" />

            <ItemContent>
              <ItemTitle className="font-mono uppercase">
                CODE: {family.inviteCode}
              </ItemTitle>
            </ItemContent>
          </Item>
        </div>

        {family.id != null && (
          <>
            <div className="hidden md:block md:my-8">
              <RegisterTransaction familyId={family.id} />
            </div>

            <div className="y-4 md:hidden">
              <Sheet>
                <SheetTrigger
                  render={
                    <Button variant="outline" className="w-full">
                      Cadastrar Transação
                    </Button>
                  }
                />

                <SheetContent side="top" className="max-h-[85vh]">
                  <SheetHeader>
                    <SheetTitle>Cadastrar Transação</SheetTitle>
                  </SheetHeader>

                  <div className="no-scrollbar overflow-y-auto px-4 py-2">
                    <RegisterTransaction familyId={family.id} />
                  </div>

                  <SheetFooter>
                    <SheetClose
                      render={<Button variant="outline">Fechar</Button>}
                    />
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </div>
          </>
        )}

        <div className="my-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Resumo financeiro</h2>
            <p className="text-sm text-muted-foreground capitalize">
              {currentMonth}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ReviewCard
              title="Receitas"
              value={financialSummary.transactionTotals.INCOME}
              icon={IconCashBanknoteUp}
              color="green"
            />

            <ReviewCard
              title="Despesas"
              value={financialSummary.transactionTotals.EXPENSE}
              icon={IconCashBanknoteDown}
              color="red"
            />

            <ReviewCard
              title="Saldo do mês"
              value={financialSummary.balance}
              icon={IconCash}
              color={financialSummary.balance >= 0 ? "blue" : "red"}
            />
          </div>
        </div>
        <div className="rounded-xl border p-4 space-y-4">
          <div>
            <h2 className="font-semibold">Orçamento familiar</h2>
            <p className="text-sm text-muted-foreground">
              Acompanhe os limites definidos pela família.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between gap-2 text-sm">
              <span>Despesas fixas</span>
              <span className="font-medium">
                {new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(financialSummary.totalFixedExpenses)}
                {" / "}
                {new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(formatAmount(family.budget?.fixedLimit))}
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all ${
                  financialSummary.fixedBudgetUsage > 100
                    ? "bg-destructive"
                    : "bg-primary"
                }`}
                style={{
                  width: `${getProgress(financialSummary.fixedBudgetUsage)}%`,
                }}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              {financialSummary.fixedBudgetUsage.toFixed(0)}% do limite de
              despesas fixas utilizado.
            </p>
          </div>
        </div>
        <div className="m-2 mt-6">
          <FamilyMembers users={family.users ?? []} />
        </div>
      </section>

      <section className="min-w-0">
        <div className="flex h-fit flex-col overflow-hidden rounded-xl border p-4">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">Atividade recente</h2>
              <p className="text-xs text-muted-foreground">
                Últimas movimentações
              </p>
            </div>

            <Badge variant="secondary">{transactions.length}</Badge>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="space-y-2">
                <AnimatedList>
              {recentTransactions.map((item) => (
                  <Transactions {...item} key={item.id} />
                ))}
                </AnimatedList>
            </div>
          ) : (
            <div className="flex min-h-40 flex-col items-center justify-center text-center">
              <IconCashOff className="mb-2 size-8 text-muted-foreground" />

              <p className="text-sm font-medium">Nenhuma movimentação</p>

              <p className="text-xs text-muted-foreground">
                As transações registradas aparecerão aqui.
              </p>
            </div>
          )}
        </div>
      </section>
    </section>
  );
};

export default ResumeFamilyHome;
