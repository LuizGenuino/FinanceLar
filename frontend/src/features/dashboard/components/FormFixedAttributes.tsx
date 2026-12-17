import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { currencyFormat } from "@/helpers";
import type {
  FamilyFixedOperationResponse,
  FamilyUserResponse,
} from "@/lib/types";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IconCheck,
  IconPencil,
  IconPlus,
  IconReceipt,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import z from "zod";

export type FixedOperationFormOperationValue = {
  description: string;
  amount: number;
};

type FixedOperationsProps = {
  operation: FamilyFixedOperationResponse[];
  type: "expense" | "income";
  canEdit: boolean;
  isAdmin: boolean;
  currentUserId: number;
  familyMembers: FamilyUserResponse[];
  onCreate: (data: FixedOperationFormOperationValue) => Promise<void>;
  onUpdate: (
    id: number,
    data: FixedOperationFormOperationValue,
  ) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

// Schema

const formSchema = z.object({
  description: z
    .string()
    .trim()
    .min(3, "A descrição deve conter no mínimo 3 caracteres.")
    .max(60, "A descrição deve conter no máximo 60 caracteres."),

  amount: z
    .number({ error: "Informe um valor válido." })
    .positive("O valor deve ser maior que zero."),
});

export type FormOperationValue = z.infer<typeof formSchema>;

const defaultValues: FormOperationValue = {
  description: "",
  amount: 0,
};

const FormFixedAttributes = ({
  operation,
  canEdit,
  isAdmin,
  type,
  currentUserId,
  familyMembers,
  onCreate,
  onUpdate,
  onDelete,
}: FixedOperationsProps) => {
  const [editingOperation, setEditingOperation] =
    useState<FamilyFixedOperationResponse | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormOperationValue>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const canManageOperation = (operation: FamilyFixedOperationResponse) => {
    if (!canEdit) return false;

    return isAdmin || operation.createdBy === currentUserId;
  };

  const totalOperations = useMemo(() => {
    return operation.reduce(
      (total, operation) => total + Number(operation.amount),
      0,
    );
  }, [operation]);

  useEffect(() => {
    if (editingOperation) {
      reset({
        description: editingOperation.description,
        amount: Number(editingOperation.amount),
      });
    } else {
      reset(defaultValues);
    }
  }, [editingOperation, reset]);

  const handleCancelEdit = () => {
    setEditingOperation(null);
    reset(defaultValues);
  };

  const handleFormSubmit: SubmitHandler<FormOperationValue> = async (data) => {
    if (!canEdit || isSubmitting) return;

    setIsSubmitting(true);

    try {
      if (editingOperation) {
        if (!canManageOperation(editingOperation) || !editingOperation.id)
          return;

        const formUpdate = {
          ...(data.description.trim() !==
            editingOperation.description.trim() && {
            description: data.description,
          }),
          ...(data.amount !== editingOperation.amount && {
            amount: data.amount,
          }),
        };

        if (Object.keys(formUpdate).length < 1) return;

        await onUpdate(editingOperation.id, data);
        setEditingOperation(null);
      } else {
        await onCreate(data);
      }

      reset(defaultValues);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (operation: FamilyFixedOperationResponse) => {
    if (!canManageOperation(operation) || deletingId !== null) return;

    const confirmed = window.confirm(
      `Deseja realmente excluir ${type === "income" ? "o ganho" : "a despesa"} "${operation.description}"?`,
    );

    if (!confirmed) return;

    setDeletingId(operation.id);

    try {
      await onDelete(operation.id!);

      if (editingOperation?.id === operation.id) {
        setEditingOperation(null);
        reset(defaultValues);
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (operation: FamilyFixedOperationResponse) => {
    if (!canManageOperation(operation)) return;

    setEditingOperation(operation);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <IconReceipt className="size-5 text-primary" />
              {type === "income" ? "Ganhos Fixos" : "Despesas fixas"}
            </CardTitle>

            <CardDescription className="mt-1">
              {type === "income"
                ? "Gerencie os Ganhos fixos recorrentes da sua família"
                : "Gerencie as despesas recorrentes da sua família."}
            </CardDescription>
          </div>

          <Badge variant="secondary">
            {operation.length} {type === "income" ? "Ganhos" : "despesas"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Total */}
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="text-sm text-muted-foreground">
            {type === "income"
              ? "Total de ganhos fixos"
              : "Total de despesas fixas"}
          </p>

          <p className="mt-1 text-2xl font-semibold tracking-tight">
            {currencyFormat(totalOperations)}
          </p>
        </div>

        {/* Formulário */}
        {canEdit && (
          <form
            onSubmit={handleSubmit(handleFormSubmit)}
            className="space-y-4 rounded-lg border p-4"
            noValidate
          >
            <div className="flex items-center justify-between gap-2">
              {type === "income" ? (
                <h3 className="font-semibold">
                  {editingOperation ? "Editar ganho" : "Novo ganho"}
                </h3>
              ) : (
                <h3 className="font-semibold">
                  {editingOperation ? "Editar despesa" : "Nova despesa"}
                </h3>
              )}

              {editingOperation && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelEdit}
                >
                  <IconX className="mr-1 size-4" />
                  Cancelar
                </Button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>

                <Input
                  id="description"
                  placeholder="Ex: Salário, aluguel, internet..."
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

              <div className="space-y-2">
                <Label htmlFor="amount">Valor mensal</Label>

                <Input
                  id="amount"
                  type="number"
                  placeholder="0,00"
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
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              {editingOperation ? (
                <>
                  <IconCheck className="mr-2 size-4" />
                  Salvar alterações
                </>
              ) : (
                <>
                  <IconPlus className="mr-2 size-4" />
                  Cadastrar {type === "income" ? "ganho" : "despesa"}
                </>
              )}
            </Button>
          </form>
        )}

        <div className="space-y-3">
          <h3 className="font-semibold">
            {type === "income" ? "Ganhos Cadastrados" : "Despesas Cadastradas"}
          </h3>

          {operation.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <IconReceipt className="mx-auto mb-3 size-8 text-muted-foreground" />

              <p className="font-medium">
                {type === "income"
                  ? "Nenhum ganho cadastrado"
                  : "Nenhuma despesa cadastrada"}
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                {type === "income"
                  ? "Os ganhos fixos cadastrados"
                  : "As despesas fixas cadastradas"}{" "}
                aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="divide-y rounded-lg border">
              {operation.map((operation) => {
                const canManage = canManageOperation(operation);
                const isEditing = editingOperation?.id === operation.id;

                return (
                  <div
                    key={operation.id}
                    className={`flex flex-wrap items-center justify-between gap-3 p-4 ${
                      isEditing ? "bg-muted/40" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-medium">
                          {operation.description}
                        </p>

                        {operation.createdBy === currentUserId ? (
                          <Badge variant="outline">
                            {" "}
                            {type === "income"
                              ? "Meus ganhos"
                              : "Minha despesa"}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            {
                              familyMembers.find(
                                (user) => user.id === operation.createdBy,
                              )?.name
                            }
                          </Badge>
                        )}
                      </div>

                      <p className="text-lg font-semibold">
                        {currencyFormat(Number(operation.amount))}
                      </p>
                    </div>

                    {canManage && (
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          title={
                            type === "income"
                              ? "Editar ganho"
                              : "Editar despesa"
                          }
                          disabled={isSubmitting || deletingId !== null}
                          onClick={() => handleEdit(operation)}
                        >
                          <IconPencil className="size-4" />
                        </Button>

                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          title={
                            type === "income"
                              ? "Excluir ganho"
                              : "Excluir despesa"
                          }
                          disabled={isSubmitting || deletingId !== null}
                          onClick={() => handleDelete(operation)}
                        >
                          {deletingId === operation.id ? (
                            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <IconTrash className="size-4" />
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {!isAdmin && (
          <p className="text-xs text-muted-foreground">
            Você pode editar ou excluir somente{" "}
            {type === "income"
              ? "os ganhos cadastrados"
              : "as despesas cadastradas"}{" "}
            por você.
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default FormFixedAttributes;
