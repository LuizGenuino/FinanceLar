import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePostInviteByEmailMutation } from "@/store/invite";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import z from "zod";

type DialogInviteProps = {
  type: "Email" | "Codigo";
};

const formSchema = z.object({
  email: z.email("Deve ser um E-mail valido").max(60),
});

type FormValues = z.infer<typeof formSchema>;

export function DialogInvite({ type }: DialogInviteProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const [invite] = usePostInviteByEmailMutation();

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const response = await invite({
      email: data.email,
    }).unwrap();

    console.log(response);
    reset();
  };

  return (
    <Dialog>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTrigger
          render={
            <Button variant="outline">
              {type === "Email" ? "Convidar" : "Solicitar participação"}
            </Button>
          }
        />
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Enviar Convite</DialogTitle>
            <DialogDescription>
              Envie convite atraves do email do usuario, Ele receberá uma
              notificação para aceitar
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p role="alert" className="text-destructive">
                  {errors.email.message}
                </p>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancelar</Button>} />
            <Button type="submit">Enviar Convite</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
