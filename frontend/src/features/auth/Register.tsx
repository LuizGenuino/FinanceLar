import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegisterMutation } from "@/store/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import z from "zod";

const formSchema = z.object({
  name: z
    .string()
    .trim()
    .max(60, "Deve conter no maximo 60 caracteres")
    .min(4, "Nome Invalido"),
  email: z.email("Deve ser um E-mail valido").max(60),
  password: z
    .string()
    .trim()
    .max(20, "A senha é Invalida")
    .min(6, "Deve conter no minimo 6 caracteres"),
});

type FormValues = z.infer<typeof formSchema>;

const Register = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const [registerUser] = useRegisterMutation();

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const response = await registerUser({
      name: data.name,
      email: data.email,
      password: data.password,
    }).unwrap();

     reset();

    if (response && response.id) {
      navigate("/login");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card className="relative w-[90vw] max-w-120 overflow-hidden mb-4">
        <CardHeader>
          <CardTitle className="text-center text-3xl font-bold">
            Criar Conta
          </CardTitle>
          <CardDescription className="text-center">
            Preencha todos os Campos para criar sua Conta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid w-full items-center  gap-6">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                type="text"
                placeholder="Seu Nome"
                {...register("name")}
              />
              {errors.name && (
                <p role="alert" className="text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="flex flex-col space-y-2">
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
            </div>

            <div className="flex flex-col space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="Sua senha"
                {...register("password")}
              />
              {errors.password && (
                <p role="alert" className="text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline">
            <Link to="/login">Voltar ao Login</Link>
          </Button>

          <Button type="submit">Registrar</Button>
        </CardFooter>
        <BorderBeam duration={6} size={150} />
      </Card>
    </form>
  );
};

export default Register;
