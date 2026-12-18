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
      className={`relative flex items-center my-1 mx-auto min-h-fit w-full max-w-[600px] cursor-pointer overflow-hidden rounded-2xl p-4 ${type === "EXPENSE" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}
    >
      <span className="text-lg mr-4">
        {type === "EXPENSE" ? <IconCashDown /> : <IconCashUp />}
      </span>
      <div className="flex flex-col overflow-hidden w-full">
        <figcaption className=" w-full flex flex-row justify-between items-center text-lg">
          <span className="text-sm sm:text-lg font-bold">{description}</span>
          <span className="text-sm sm:text-lg font-bold whitespace-nowrap">
            {type === "EXPENSE" ? "-" : "+"} {currencyFormat(amount)}
          </span>
        </figcaption>
        <div className="flex w-full items-center justify-between p-1">
          <p className="text-xs text-gray-500">
            {dateFormat(date, "datetime", "numeric")}
          </p>
          <p className="text-sm font-normal dark:text-white/60">
            {users.find((e) => e.id === userId)?.name}
          </p>
        </div>
      </div>
    </figure>
  );
};

export default Transactions;
