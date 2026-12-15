import { useAppSelector } from "@/hooks/useRedux";
import FormFamily, { type FormValue } from "./FormFamily";
import { useGetFamilyByIdQuery, usePatchFamilyMutation } from "@/store/family";
import { usePatchBudgetMutation, usePostBudgetMutation } from "@/store/budget";
import { toast } from "sonner";

const ConfigFamily = () => {
  const family = useAppSelector((state) => state.family);
  const { user } = useAppSelector((state) => state.user);

  const { refetch: refetchFamily } = useGetFamilyByIdQuery(
    { id: family.id },
    { skip: !family.id },
  );

  const [updateFamily] = usePatchFamilyMutation();
  const [updateBudget] = usePatchBudgetMutation();
  const [createBudget] = usePostBudgetMutation();

  const editMyFamily = async (data: FormValue) => {
    const familyId = family.id;
    const budgetId = family.budget?.id;

    if (!familyId) {
      toast.error("Família não encontrada.");
      return;
    }

    const familyForm = {
      ...(data.name.trim() !== form.name.trim() && {
        name: data.name.trim(),
      }),
      ...(data.inviteCode.trim().toLowerCase() !==
        form.inviteCode.trim().toLowerCase() && {
        inviteCode: data.inviteCode.trim().toLowerCase(),
      }),
    };

    const fixedLimit = Number(data.fixedLimit);
    const variableLimit = Number(data.variableLimit);

    const budgetForm = {
      ...(fixedLimit !== Number(form.fixedLimit) && {
        fixedLimit,
      }),
      ...(variableLimit !== Number(form.variableLimit) && {
        variableLimit,
      }),
    };

    const hasFamilyChanges = Object.keys(familyForm).length > 0;
    const hasBudgetChanges = Object.keys(budgetForm).length > 0;

    if (!hasFamilyChanges && !hasBudgetChanges) {
      return;
    }

    try {
      const requests: Promise<unknown>[] = [];

      if (hasFamilyChanges) {
        requests.push(
          updateFamily({
            id: familyId,
            data: familyForm,
          }).unwrap(),
        );
      }

      if (hasBudgetChanges) {
        if (budgetId != null) {
          requests.push(
            updateBudget({
              id: budgetId,
              data: budgetForm,
            }).unwrap(),
          );
        } else {
          requests.push(
            createBudget({
              fixedLimit,
              variableLimit,
            }).unwrap(),
          );
        }
      }

      await Promise.all(requests);

      await refetchFamily();

      toast.success("Família atualizada com sucesso!");
    } catch (error) {
      console.error("Error updating family:", error);
    }
  };

  const form: FormValue = {
    name: family.name,
    inviteCode: family.inviteCode,
    fixedLimit: family.budget?.fixedLimit || 0,
    variableLimit: family.budget?.variableLimit || 0,
  };

  return (
    <div>
      <FormFamily
        actionFamily={editMyFamily}
        canEdit={user.role === "ADMIN"}
        update={form}
      />
    </div>
  );
};

export default ConfigFamily;
