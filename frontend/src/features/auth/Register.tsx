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

const Register = () => {
  return (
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
        <form>
          <div className="grid w-full items-center gap-6">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" type="text" placeholder="Seu Nome" />
            </div>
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
          <Link to="/login">Voltar ao Login</Link>
        </Button>
        <Button>Registrar</Button>
      </CardFooter>
      <BorderBeam duration={6} size={100} />
    </Card>
  );
};

export default Register;
