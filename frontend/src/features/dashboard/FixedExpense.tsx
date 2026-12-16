import React from "react";
import FormFixedAttributes from "./components/FormFixedAttributes";
import { useAppSelector } from "@/hooks/useRedux";

const FixedExpense = () => {
  const { user, family } = useAppSelector((state) => ({
    user: state.user.user,
    family: state.family,
  }));

  return (
    <div className="mx-auto w-full space-y-6 p-4">
      <div className="space-y-4 mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-primary">
          Gerenciar Despesas Fixas
        </h1>
      </div>
      <FormFixedAttributes
        canEdit={true}
        currentUserId={user.id!}
        isAdmin={user.role === "ADMIN"}
        operation={family.fixedExpenses}
        familyMembers={family.users}
        type="expense"
        onCreate={async (data) => {}}
        onUpdate={async (id, data) => {}}
        onDelete={async (id) => {}}
      />
    </div>
  );
};

export default FixedExpense;
