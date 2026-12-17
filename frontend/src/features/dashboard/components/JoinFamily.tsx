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

const JoinFamily = () => {
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);

  const handleJoinFamily = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
        <form onSubmit={handleJoinFamily} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="joinCode">Código de convite</Label>

            <Input
              id="joinCode"
              placeholder="Digite o código"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              minLength={6}
              maxLength={12}
              required
            />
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
