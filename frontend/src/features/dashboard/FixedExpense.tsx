import FormFixedAttributes, {
  type FormOperationValue,
} from "./components/FormFixedAttributes";
import { useAppSelector } from "@/hooks/useRedux";
import { useGetFamilyByIdQuery } from "@/store/family";
import {
  useDeleteFixedExpenseByIdMutation,
  usePatchFixedExpenseMutation,
  usePostFixedExpenseMutation,
} from "@/store/fixedExpense";
import NoFamily from "./components/NoFamily";

const FixedExpense = () => {
  const { user } = useAppSelector((state) => state.user);
  const family = useAppSelector((state) => state.family);

  const { refetch: refetchFamily } = useGetFamilyByIdQuery(
    { id: family.id },
    { skip: !family.id },
  );

  const [create] = usePostFixedExpenseMutation();
  const [update] = usePatchFixedExpenseMutation();
  const [deleteById] = useDeleteFixedExpenseByIdMutation();

  const createNewExpense = async (data: FormOperationValue) => {
    await create({
      description: data.description,
      amount: data.amount,
    }).unwrap();

    refetchFamily();
  };
  const updateExpense = async (id: number, data: FormOperationValue) => {
    await update({
      id,
      data: {
        description: data.description,
        amount: data.amount,
      },
    }).unwrap();

    refetchFamily();
  };
  const deleteExpense = async (id: number) => {
    await deleteById({ id }).unwrap();

    refetchFamily();
  };


  if(!user.familyId){
    return <NoFamily />
  }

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
        onCreate={createNewExpense}
        onUpdate={updateExpense}
        onDelete={deleteExpense}
      />
    </div>
  );
};

export default FixedExpense;
