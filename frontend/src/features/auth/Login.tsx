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
import { Link, useNavigate } from "react-router";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { logout, useLoginMutation } from "@/store/user";
import { useAppDispatch } from "@/hooks/useRedux";
import { useEffect } from "react";

const formSchema = z.object({
  email: z.email("Deve ser um E-mail valido").max(60),
  password: z
    .string()
    .trim()
    .max(20, "A senha é Invalida")
    .min(6, "Deve conter no minimo 6 caracteres"),
});

  type FormValues = z.infer<typeof formSchema>;

const Login = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const dispatch = useAppDispatch()
  const [login] = useLoginMutation();

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const response = await login({
      email: data.email,
      password: data.password,
    }).unwrap();
    if (response.access_token && response.user) {
      navigate("/home");
    }
  };

  useEffect(() => {
    dispatch(logout())
  }, [dispatch])

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card className="relative w-[90vw] max-w-120 overflow-hidden mb-4">
        <CardHeader>
          <CardTitle className="text-center text-3xl font-bold">
            Entrar
          </CardTitle>
          <CardDescription className="text-center">
            Informe as credenciais cadastrado para realizar o Login
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid w-full items-center  gap-6">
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
            <Link to="/login/register">Criar Conta</Link>
          </Button>

          <Button type="submit">Entrar</Button>
        </CardFooter>
        <BorderBeam duration={6} size={150} />
      </Card>
    </form>
  );
};

export default Login;
