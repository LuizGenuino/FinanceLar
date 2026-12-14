import { currencyFormat, dateFormat } from "@/helpers";
import { useAppSelector } from "@/hooks/useRedux";
import type { FamilyTransactionResponse } from "@/lib/types";
import { IconCashDown, IconCashUp } from "@tabler/icons-react";

const Transactions = ({
  description,
  amount,
  type,
  date,
  userId,
}: FamilyTransactionResponse) => {
  const { users } = useAppSelector((state) => state.family);

  return (
    <figure
      className={`relative mx-auto min-h-fit w-full max-w-[400px] cursor-pointer overflow-hidden rounded-2xl p-4 ${type === "EXPENSE" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}
    >
      <div className={`flex flex-row items-center gap-3`}>
        <div className="flex size-10 items-center justify-center rounded-2xl">
          <span className="text-lg">
            {type === "EXPENSE" ? <IconCashDown /> : <IconCashUp />}
          </span>
        </div>
        <div className="flex flex-col overflow-hidden">
          <figcaption className="flex flex-row items-center text-lg font-medium whitespace-pre dark:text-white">
            <span className="text-sm sm:text-lg font-bold">
              {currencyFormat(amount)}
            </span>
            <span className="mx-1">·</span>
            <span className="text-xs text-gray-500">
              {dateFormat(date, "datetime", "numeric")}
            </span>
          </figcaption>
          <p className="text-sm font-normal dark:text-white/60">
            {description}
          </p>
          <p className="text-sm font-normal dark:text-white/60">
            Responsavel: {users.find((e) => e.id === userId)?.name}
          </p>
        </div>
      </div>
    </figure>
  );
};

export default Transactions;
