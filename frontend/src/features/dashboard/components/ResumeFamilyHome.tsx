import { AnimatedList } from "@/components/ui/animated-list";
import { useAppSelector } from "@/hooks/useRedux";
import Notification from "./Notification";
import {
  Item,
  ItemContent,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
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
import type { TransactionType } from "@/lib/types";
import { useState } from "react";
import { Marquee } from "@/components/ui/marquee";
import ReviewCard, { type KPICardAnimationType } from "./KPICardAnimation";

let notifications = [
  {
    name: "Payment received",
    description: "Magic UI",
    time: "15m ago",
    icon: "💸",
    color: "#00C9A7",
  },
  {
    name: "User signed up",
    description: "Magic UI",
    time: "10m ago",
    icon: "👤",
    color: "#FFB800",
  },
  {
    name: "New message",
    description: "Magic UI",
    time: "5m ago",
    icon: "💬",
    color: "#FF3D71",
  },
  {
    name: "New event",
    description: "Magic UI",
    time: "2m ago",
    icon: "🗞️",
    color: "#1E86FF",
  },
];
notifications = Array.from({ length: 10 }, () => notifications).flat();

const ResumeFamilyHome = () => {
  const [copy, setCopy] = useState(false);

  const family = useAppSelector((state) => state.family);

  const totalTransactions = family.transactions.reduce<
    Record<TransactionType, number>
  >(
    (acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + (item.amount as number);
      return acc;
    },
    { EXPENSE: 0, INCOME: 0 },
  );

  const totalFixedExpenses = family.fixedExpenses.reduce(
    (acc, { amount }) => acc + (amount as number),
    0,
  );

  const totalFixedIncomes = family.fixedIncomes.reduce(
    (acc, { amount }) => acc + (amount as number),
    0,
  );

  const limits: KPICardAnimationType[] = [
    {
      title: "Total de Ganhos Fixo",
      value: totalFixedIncomes,
      icon: IconCash,
      color: "teal",
    },
    {
      title: "Limite de Despesas Fixas",
      value: family.budget?.fixedLimit || 0,
      icon: IconCashBanknoteOff,
      color: "orange",
    },
    {
      title: "Limite de Despesas Variavel",
      value: family.budget?.fixedLimit || 0,
      icon: IconCashOff,
      color: "pink",
    },
  ];

  const total: KPICardAnimationType[] = [
    {
      title: "Total de Despesas fixas",
      value: totalFixedExpenses,
      icon: IconCashBanknoteX,
      color: "rose",
    },
    {
      title: "Total de Gastos Atual",
      value: totalTransactions["EXPENSE"],
      icon: IconCashBanknoteDown,
      color: "red",
    },
    {
      title: "Total de Ganhos Atual",
      value: totalTransactions["INCOME"],
      icon: IconCashBanknoteUp,
      color: "green",
    },
  ];

  const copyFamilyCode = async () => {
    try {
      await window.navigator.clipboard.writeText(family.inviteCode);
      toast.success("Codigo Copiado!");
      setCopy(true);
      setTimeout(() => {
        setCopy(false);
      }, 1000);
    } catch {
      //
    }
  };

  return (
    <div className="flex flex-col">
      <section className="flex items-center">
        <h1 className="font-bold text-3xl mr-4">{family.name}</h1>
        <Item variant="outline" className="w-auto" size={"sm"}>
          <ItemMedia className="cursor-pointer" onClick={copyFamilyCode}>
            {!copy ? (
              <IconCopy className="size-6" />
            ) : (
              <IconCheck className="size-6" />
            )}
          </ItemMedia>
          <ItemSeparator orientation="vertical" />
          <ItemContent>
            <ItemTitle className="font-mono uppercase">
              CODE: {family.inviteCode}
            </ItemTitle>
          </ItemContent>
        </Item>
      </section>
      <section className="p-4 grid grid-cols-1 sm:grid-cols-2">
        <div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
          <Marquee pauseOnHover>
            {limits.map((review) => (
              <ReviewCard key={review.title} {...review} />
            ))}
          </Marquee>
          <Marquee pauseOnHover>
            {total.map((review) => (
              <ReviewCard key={review.title} {...review} />
            ))}
          </Marquee>
        </div>
        {/* <div>

          <p>Total de gasto atual: {totalTransactions["EXPENSE"]}</p>
          <p>Total de gasto atual: {totalTransactions["INCOME"]}</p>
        </div> */}
        <div className="flex h-[500px] w-full flex-col overflow-hidden">
          <p>Transações do Mes</p>
          <div
            className={
              "relative flex h-[500px] overflow-y-auto w-full flex-col  p-2"
            }
          >
            <AnimatedList>
              {notifications.map((item, idx) => (
                <Notification {...item} key={idx} />
              ))}
            </AnimatedList>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ResumeFamilyHome;
