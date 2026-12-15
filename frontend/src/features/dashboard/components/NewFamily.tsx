import { useState } from "react";

import {
  IconPlus,
  IconKey,
  IconUsers,
  IconCheck,
  IconX,
  IconArrowRight,
  IconWallet,
} from "@tabler/icons-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type CreateFamilyPayload = {
  name: string;
  inviteCode: string;
  variableLimit: number;
  fixedLimit: number;
};

export type FamilyRequest = {
  id: number;
  user: {
    id: number;
    name: string;
    email: string;
  };
  createdAt: string;
};

type NewFamilyProps = {
  requests: FamilyRequest[];

  onCreateFamily: (data: CreateFamilyPayload) => Promise<void>;

  onJoinFamily: (inviteCode: string) => Promise<void>;

  onApproveRequest: (requestId: number) => Promise<void>;

  onRejectRequest: (requestId: number) => Promise<void>;

  isLoading?: boolean;
};

const NewFamily = ({
  requests,
  onCreateFamily,
  onJoinFamily,
  onApproveRequest,
  onRejectRequest,
  isLoading = false,
}: NewFamilyProps) => {
  const [activeTab, setActiveTab] = useState("create");

  const [familyName, setFamilyName] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const [fixedLimit, setFixedLimit] = useState("1000");
  const [variableLimit, setVariableLimit] = useState("1000");

  const [joinCode, setJoinCode] = useState("");

  const [processingRequest, setProcessingRequest] = useState<number | null>(
    null,
  );

  const [processingAction, setProcessingAction] = useState<
    "approve" | "reject" | null
  >(null);

  const [joining, setJoining] = useState(false);

  const handleCreateFamily = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (familyName.trim().length < 3) {
      toast.error("O nome deve ter pelo menos 3 caracteres.");
      return;
    }

    if (inviteCode.trim().length < 6 || inviteCode.trim().length > 12) {
      toast.error("O código deve conter entre 6 e 12 caracteres.");
      return;
    }

    const fixed = Number(fixedLimit);
    const variable = Number(variableLimit);

    if (
      !Number.isFinite(fixed) ||
      !Number.isFinite(variable) ||
      fixed < 0 ||
      variable < 0
    ) {
      toast.error("Informe valores válidos para o orçamento.");
      return;
    }

    try {
      await onCreateFamily({
        name: familyName.trim(),
        inviteCode: inviteCode.trim(),
        fixedLimit: fixed,
        variableLimit: variable,
      });

      toast.success("Família criada com sucesso!");
    } catch {
      toast.error("Não foi possível criar a família.");
    }
  };

  const handleJoinFamily = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const code = joinCode.trim();

    if (code.length < 6 || code.length > 12) {
      toast.error("Informe um código entre 6 e 12 caracteres.");
      return;
    }

    try {
      setJoining(true);

      await onJoinFamily(code);

      toast.success("Solicitação enviada com sucesso!");
      setJoinCode("");
    } catch {
      toast.error("Não foi possível solicitar participação.");
    } finally {
      setJoining(false);
    }
  };

  const handleRequestAction = async (
    requestId: number,
    action: "approve" | "reject",
  ) => {
    try {
      setProcessingRequest(requestId);
      setProcessingAction(action);

      if (action === "approve") {
        await onApproveRequest(requestId);
        toast.success("Solicitação aceita!");
      } else {
        await onRejectRequest(requestId);
        toast.success("Solicitação recusada.");
      }
    } catch {
      toast.error("Não foi possível processar a solicitação.");
    } finally {
      setProcessingRequest(null);
      setProcessingAction(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
          <IconUsers className="size-6 text-primary" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight">Gerenciar família</h1>

        <p className="text-sm text-muted-foreground">
          Crie sua família, participe de um grupo ou gerencie as solicitações de
          participação.
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid h-auto w-full grid-cols-3">
          <TabsTrigger value="create" className="gap-2">
            <IconPlus className="size-4" />
            <span className="hidden sm:inline">Criar</span>
          </TabsTrigger>

          <TabsTrigger value="join" className="gap-2">
            <IconKey className="size-4" />
            <span className="hidden sm:inline">Participar</span>
          </TabsTrigger>

          <TabsTrigger value="requests" className="gap-2">
            <IconUsers className="size-4" />
            <span className="hidden sm:inline">Solicitações</span>

            {requests.length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {requests.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Create family */}
        <TabsContent value="create">
          <Card>
            <CardHeader>
              <CardTitle>Criar nova família</CardTitle>
              <CardDescription>
                Defina os dados iniciais e o orçamento financeiro da sua
                família.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleCreateFamily} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="familyName">Nome da família</Label>

                  <Input
                    id="familyName"
                    placeholder="Ex: Família Silva"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    maxLength={60}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="inviteCode">Código de convite</Label>

                  <Input
                    id="inviteCode"
                    placeholder="Ex: FAMILIA123"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    minLength={6}
                    maxLength={12}
                    required
                  />

                  <p className="text-xs text-muted-foreground">
                    Utilize de 6 a 12 caracteres. Compartilhe esse código para
                    convidar integrantes.
                  </p>
                </div>

                <div className="space-y-4 rounded-lg border p-4">
                  <div className="flex items-center gap-2">
                    <IconWallet className="size-5 text-primary" />
                    <h3 className="font-semibold">Orçamento familiar</h3>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="fixedLimit">
                        Limite de despesas fixas
                      </Label>

                      <Input
                        id="fixedLimit"
                        type="number"
                        min="0"
                        step="0.01"
                        value={fixedLimit}
                        onChange={(e) => setFixedLimit(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="variableLimit">
                        Limite de despesas variáveis
                      </Label>

                      <Input
                        id="variableLimit"
                        type="number"
                        min="0"
                        step="0.01"
                        value={variableLimit}
                        onChange={(e) => setVariableLimit(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  <IconPlus className="mr-2 size-4" />
                  {isLoading ? "Criando família..." : "Criar minha família"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Join family */}
        <TabsContent value="join">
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
                  {joining
                    ? "Enviando solicitação..."
                    : "Solicitar participação"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Requests */}
        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle>Solicitações de participação</CardTitle>
              <CardDescription>
                Gerencie os usuários que desejam participar da sua família.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {requests.length > 0 ? (
                requests.map((request) => {
                  const processing = processingRequest === request.id;

                  return (
                    <div
                      key={request.id}
                      className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="truncate font-medium">
                          {request.user.name}
                        </p>

                        <p className="truncate text-sm text-muted-foreground">
                          {request.user.email}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {new Date(request.createdAt).toLocaleDateString(
                            "pt-BR",
                          )}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            handleRequestAction(request.id, "approve")
                          }
                          disabled={processingRequest !== null}
                        >
                          <IconCheck className="mr-1 size-4" />
                          {processing && processingAction === "approve"
                            ? "Aceitando..."
                            : "Aceitar"}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleRequestAction(request.id, "reject")
                          }
                          disabled={processingRequest !== null}
                        >
                          <IconX className="mr-1 size-4" />
                          {processing && processingAction === "reject"
                            ? "Recusando..."
                            : "Recusar"}
                        </Button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                  <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <IconUsers className="size-6 text-muted-foreground" />
                  </div>

                  <div className="space-y-1">
                    <p className="font-medium">
                      Nenhuma solicitação encontrada
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Quando alguém solicitar participação, aparecerá aqui.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default NewFamily;
