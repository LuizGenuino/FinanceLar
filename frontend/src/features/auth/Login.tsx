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
import { Link } from "react-router";

const Login = () => {
  return (
    <Card className="relative w-[90vw] max-w-120 overflow-hidden">
      <CardHeader>
        <CardTitle className="text-center text-3xl font-bold">Login</CardTitle>
        <CardDescription className="text-center">
          Informe as credenciais cadastrado para realizar o Login
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form>
          <div className="grid w-full items-center  gap-6">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="user@example.com" />
            </div>
            <div className="flex flex-col space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" placeholder="Sua senha" />
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline">
          <Link to="/login/register">Criar Conta</Link>
        </Button>

        <Button>Entrar</Button>
      </CardFooter>
      <BorderBeam duration={6} size={150} />
    </Card>
  );
};

export default Login;
