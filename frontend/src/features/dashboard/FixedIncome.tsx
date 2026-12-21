import FormFixedAttributes, {
  type FormOperationValue,
} from "./components/FormFixedAttributes";
import { useAppSelector } from "@/hooks/useRedux";
import { useGetFamilyByIdQuery } from "@/store/family";
import {
  useDeleteFixedIncomeByIdMutation,
  usePatchFixedIncomeMutation,
  usePostFixedIncomeMutation,
} from "@/store/fixedIncome";
import NoFamily from "./components/NoFamily";

const FixedIncome = () => {
  const { user } = useAppSelector((state) => state.user);
  const family = useAppSelector((state) => state.family);

  const { refetch: refetchFamily } = useGetFamilyByIdQuery(
    { id: family.id },
    { skip: !family.id },
  );

  const [create] = usePostFixedIncomeMutation();
  const [update] = usePatchFixedIncomeMutation();
  const [deleteById] = useDeleteFixedIncomeByIdMutation();

  const createNewIncome = async (data: FormOperationValue) => {
    await create({
      description: data.description,
      amount: data.amount,
    }).unwrap();

    refetchFamily();
  };
  const updateIncome = async (id: number, data: FormOperationValue) => {
    await update({
      id,
      data: {
        description: data.description,
        amount: data.amount,
      },
    }).unwrap();

    refetchFamily();
  };
  const deleteIncome = async (id: number) => {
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
          Gerenciar Ganhos
        </h1>
      </div>
      <FormFixedAttributes
        canEdit={true}
        currentUserId={user.id!}
        isAdmin={user.role === "ADMIN"}
        operation={family.fixedIncomes}
        familyMembers={family.users}
        type="income"
        onCreate={createNewIncome}
        onUpdate={updateIncome}
        onDelete={deleteIncome}
      />
    </div>
  );
};

export default FixedIncome;
