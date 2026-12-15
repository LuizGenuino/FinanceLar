import { useState } from "react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { TransactionType } from "@/lib/types";
import { useGetFamilyByIdQuery } from "@/store/family";
import { usePostTransactionMutation } from "@/store/transaction";

// Validation
const formSchema = z.object({
  description: z
    .string()
    .trim()
    .min(4, "Informe uma descrição com pelo menos 4 caracteres.")
    .max(60, "A descrição deve ter no máximo 60 caracteres."),

  amount: z
    .number({ error: "Informe um valor válido." })
    .positive("O valor deve ser maior que zero."),

  type: z.enum(["EXPENSE", "INCOME"], {
    error: "Selecione o tipo da transação.",
  }),
});

type FormValues = z.infer<typeof formSchema>;

type SelectItem = {
  label: string;
  value: TransactionType;
};

const items: SelectItem[] = [
  { label: "Despesa", value: "EXPENSE" },
  { label: "Receita", value: "INCOME" },
];

const defaultValues: FormValues = {
  description: "",
  amount: 0,
  type: "EXPENSE",
};

const RegisterTransaction = ({ familyId }: { familyId: number }) => {
  const [apiError, setApiError] = useState<string | null>(null);

  const { refetch: refetchFamily } = useGetFamilyByIdQuery(
    { id: familyId },
    { skip: !familyId },
  );
  const [registerTransaction, { isLoading }] = usePostTransactionMutation();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setApiError(null);

    try {
      await registerTransaction(data).unwrap();
      await refetchFamily();

      reset(defaultValues);
    } catch {
      setApiError("Não foi possível cadastrar a transação. Tente novamente.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-wrap items-end gap-6"
      noValidate
    >
      {/* Transaction type */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="type">Tipo</Label>

        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger
                id="type"
                className="w-[180px]"
                aria-invalid={!!errors.type}
              >
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>

              <SelectContent>
                <SelectGroup>
                  {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        />

        {errors.type && (
          <p role="alert" className="text-sm text-destructive">
            {errors.type.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Descrição</Label>

        <Input
          id="description"
          placeholder="Ex: Conta de água"
          maxLength={60}
          aria-invalid={!!errors.description}
          {...register("description")}
        />

        {errors.description && (
          <p role="alert" className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Amount */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="amount">Valor</Label>

        <Input
          id="amount"
          type="number"
          placeholder="Ex: 300,00"
          min="0.01"
          step="0.01"
          aria-invalid={!!errors.amount}
          {...register("amount", {
            valueAsNumber: true,
          })}
        />

        {errors.amount && (
          <p role="alert" className="text-sm text-destructive">
            {errors.amount.message}
          </p>
        )}
      </div>

      {/* Submit */}
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Cadastrando..." : "Cadastrar"}
      </Button>

      {apiError && (
        <p role="alert" className="w-full text-sm text-destructive">
          {apiError}
        </p>
      )}
    </form>
  );
};

export default RegisterTransaction;
