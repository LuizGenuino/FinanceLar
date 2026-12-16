import { useEffect, useState } from "react";

import { IconPlus, IconWallet } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import z from "zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const formSchema = z.object({
  name: z
    .string()
    .trim()
    .min(4, "O nome deve conter no minimo 4 caracteres.")
    .max(40, "O nome deve conter no maximo 40 caracteres"),
  inviteCode: z
    .string()
    .trim()
    .min(6, "O codigo deve conter no minimo 6 caracteres.")
    .max(12, "O codigo deve conter no maximo 12 caracteres"),
  variableLimit: z
    .number({ error: "Informe um valor válido." })
    .positive("O valor deve ser maior que zero."),
  fixedLimit: z
    .number({ error: "Informe um valor válido." })
    .positive("O valor deve ser maior que zero."),
});

export type FormValue = z.infer<typeof formSchema>;

const defaultValues: FormValue = {
  name: "",
  inviteCode: "",
  fixedLimit: 1000,
  variableLimit: 1000,
};

const FormFamily = ({
  actionFamily,
  update = null,
  canEdit = true,
}: {
  actionFamily: (data: FormValue) => void;
  update?: null | FormValue;
  canEdit?: boolean;
}) => {
  const [renda, setRenda] = useState<number>();

  const {
    register,
    setValue,
    setValues,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValue>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const onSubmit: SubmitHandler<FormValue> = async (data) => {
    try {
      await actionFamily(data);
      if (!update) {
        reset(defaultValues);
      }
    } catch {
      //   toast.error("Não foi possível cadastrar a transação. Tente novamente.");
    }
  };

  const calculateSpendingLimits = () => {
    if (!renda) return;
    setValue("fixedLimit", renda * 0.5);
    setValue("variableLimit", renda * 0.3);
  };

  useEffect(() => {
    if (!update) return;
    setValues(() => {
      return { ...update };
    });
  }, [update, setValues]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {update ? "Editar Configurações da Família" : "Criar nova família"}
        </CardTitle>
        <CardDescription>
          {update
            ? "Edite os dados iniciais e os membros da sua família."
            : "Defina os dados iniciais e o orçamento financeiro da sua família."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="familyName">Nome da família</Label>

            <Input
              disabled={!canEdit}
              id="familyName"
              placeholder="Ex: Família Silva"
              maxLength={60}
              required
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name && (
              <p role="alert" className="text-sm text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="inviteCode">Código de convite</Label>

            <Input
              disabled={!canEdit}
              id="inviteCode"
              placeholder="Ex: FAMILIA123"
              minLength={6}
              maxLength={12}
              required
              aria-invalid={!!errors.inviteCode}
              {...register("inviteCode")}
            />
            {errors.inviteCode ? (
              <p role="alert" className="text-sm text-destructive">
                {errors.inviteCode.message}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Utilize de 6 a 12 caracteres. Compartilhe esse código para
                convidar integrantes.
              </p>
            )}
          </div>

          <div className="space-y-4 rounded-lg border p-4">
            <div className="flex items-center gap-2">
              <IconWallet className="size-5 text-primary" />
              <h3 className="font-semibold">Orçamento familiar</h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fixedLimit">Limite de despesas fixas</Label>

                <Input
                  disabled={!canEdit}
                  id="fixedLimit"
                  type="number"
                  min="0"
                  step="10"
                  required
                  aria-invalid={!!errors.fixedLimit}
                  {...register("fixedLimit", {
                    valueAsNumber: true,
                  })}
                />
                {errors.fixedLimit && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.fixedLimit.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="variableLimit">
                  Limite de despesas variáveis
                </Label>

                <Input
                  disabled={!canEdit}
                  id="variableLimit"
                  type="number"
                  min="0"
                  step="10"
                  required
                  aria-invalid={!!errors.variableLimit}
                  {...register("variableLimit", {
                    valueAsNumber: true,
                  })}
                />
                {errors.variableLimit && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.variableLimit.message}
                  </p>
                )}
              </div>
            </div>
          </div>
          {canEdit && (
            <div className="flex space-y-2  flex-wrap items-center justify-between rounded-lg border p-4">
              <div className="space-y-2 w-full sm:w-[70%]">
                <Label htmlFor="variableLimit">
                  Calcular a partir da estimativa da sua renda total
                </Label>

                <Input
                  id="variableLimit"
                  type="number"
                  min="0"
                  step="10"
                  value={renda}
                  onChange={(e) => setRenda(+e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Esse valor será usado apenas para o calculo dos limites
                </p>
              </div>
              <div className="space-y-2 w-full sm:w-[20%]">
                <Button
                  variant={"link"}
                  onClick={calculateSpendingLimits}
                  className="w-full"
                >
                  Calcular
                </Button>
              </div>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={!canEdit}>
            <IconPlus className="mr-2 size-4" />
            {update ? "Editar Minha Familia" : "Criar minha família"}
          </Button>
          {!canEdit && (
            <p className="text-xs text-muted-foreground">
              Apenas o Administrador pode Editar a Familia
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

export default FormFamily;
