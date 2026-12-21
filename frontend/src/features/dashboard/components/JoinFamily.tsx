import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconArrowRight } from "@tabler/icons-react";
import z from "zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePostInviteByCodeMutation } from "@/store/invite";

const formSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .min(6, "O codigo deve conter no minimo 6 caracteres.")
    .max(12, "O codigo deve conter no maximo 12 caracteres"),
});

type FormValues = z.infer<typeof formSchema>;

const JoinFamily = () => {
  const [joining, setJoining] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      inviteCode: "",
    },
  });

  const [invite] = usePostInviteByCodeMutation();

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      const response = await invite({
        inviteCode: data.inviteCode.toLowerCase(),
      }).unwrap();

      if (response && response.message) {
        reset();
        setJoining(true);
      }
    } catch (error: any) {// eslint-disable-line
      setError("inviteCode", { message: error.data.message });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Participar de uma família</CardTitle>
        <CardDescription>
          Informe o código de convite compartilhado por um integrante da
          família.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="joinCode">Código de convite</Label>

            <Input
              id="joinCode"
              placeholder="Digite o código"
              minLength={6}
              maxLength={12}
              required
              {...register("inviteCode")}
            />
            {errors.inviteCode && (
              <p role="alert" className="text-destructive">
                {errors.inviteCode.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={joining}>
            <IconArrowRight className="mr-2 size-4" />
            {joining ? "Enviando solicitação..." : "Solicitar participação"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default JoinFamily;
