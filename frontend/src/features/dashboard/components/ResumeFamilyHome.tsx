import { useEffect, useMemo, useState } from "react";

import { AnimatedList } from "@/components/ui/animated-list";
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
import { Marquee } from "@/components/ui/marquee";

import { useAppSelector } from "@/hooks/useRedux";
import type { TransactionType } from "@/lib/types";

import {
  IconCash,
  IconCashBanknoteDown,
  IconCashBanknoteOff,
  IconCashBanknoteUp,
  IconCashBanknoteX,
  IconCashOff,
  IconCheck,
  IconCopy,
} from "@tabler/icons-react";

import { toast } from "sonner";

import Transactions from "./Transactions";
import ReviewCard, { type KPICardAnimationType } from "./KPICardAnimation";
import RegisterTransaction from "./RegisterTransaction";
import FamilyMembers from "./FamilyMembers";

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
    };
  }, [transactions, fixedExpenses, fixedIncomes]);

  // Budget indicators
  const limits: KPICardAnimationType[] = [
    {
      title: "Total de Receitas Fixas",
      value: financialSummary.totalFixedIncomes,
      icon: IconCash,
      color: "blue",
    },
    {
      title: "Limite de Despesas Fixas",
      value: formatAmount(family.budget?.fixedLimit),
      icon: IconCashBanknoteOff,
      color: "orange",
    },
    {
      title: "Limite de Despesas Variáveis",
      value: formatAmount(family.budget?.variableLimit),
      icon: IconCashOff,
      color: "pink",
    },
  ];

  // Financial totals
  const totals: KPICardAnimationType[] = [
    {
      title: "Total de Despesas Fixas",
      value: financialSummary.totalFixedExpenses,
      icon: IconCashBanknoteX,
      color: "indigo",
    },
    {
      title: "Total de Despesas Atuais",
      value: financialSummary.transactionTotals.EXPENSE,
      icon: IconCashBanknoteDown,
      color: "red",
    },
    {
      title: "Total de Receitas Atuais",
      value: financialSummary.transactionTotals.INCOME,
      icon: IconCashBanknoteUp,
      color: "green",
    },
  ];

  // Copy invitation code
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

        <div className="mt-6 flex flex-col gap-3">
          <Marquee pauseOnHover>
            {limits.map((item) => (
              <ReviewCard key={item.title} {...item} />
            ))}
          </Marquee>

          <Marquee pauseOnHover>
            {totals.map((item) => (
              <ReviewCard key={item.title} {...item} />
            ))}
          </Marquee>
        </div>
        <div className="m-2 mt-6">
          <FamilyMembers users={family.users ?? []} />
        </div>
      </section>

      <section className="min-w-0">
        <div className="flex h-[70vh] flex-col overflow-hidden">
          <h2 className="mb-3 text-center font-extrabold">Transações do Mês</h2>

          <div className="relative flex w-full flex-1 flex-col overflow-y-auto p-2">
            {transactions.length > 0 ? (
              <AnimatedList>
                {transactions.map((item) => (
                  <Transactions {...item} key={item.id} />
                ))}
              </AnimatedList>
            ) : (
              <div className="flex flex-1 items-center justify-center text-center text-sm text-muted-foreground">
                Nenhuma transação registrada neste mês.
              </div>
            )}
          </div>
        </div>
      </section>
    </section>
  );
};

export default ResumeFamilyHome;
