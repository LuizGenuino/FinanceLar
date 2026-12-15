import { IconUsers, IconCheck, IconArrowRight } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router";

const NoFamily = () => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate("/family");
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <Card className="w-full max-w-lg border-dashed shadow-sm">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
            <IconUsers className="size-8 text-primary" />
          </div>

          <h2 className="text-2xl font-bold tracking-tight">
            Você ainda não tem uma família
          </h2>

          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Para começar a organizar suas finanças, crie uma família ou
            participe de um grupo existente.
          </p>

          <div className="my-6 w-full max-w-xs space-y-3 text-left">
            {[
              "Compartilhe o controle financeiro.",
              "Organize receitas e despesas.",
              "Acompanhe o orçamento familiar.",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <IconCheck className="size-4 shrink-0 text-primary" />
                <span className="text-sm text-muted-foreground">{item}</span>
              </div>
            ))}
          </div>

          <Button className="w-full max-w-xs" onClick={handleNavigate}>
            Configurar minha família
            <IconArrowRight className="ml-2 size-4" />
          </Button>

          <p className="mt-4 text-xs text-muted-foreground">
            Você poderá criar uma nova família ou entrar em uma já existente.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default NoFamily;
