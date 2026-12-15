import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IconUsers, IconCheck, IconX } from "@tabler/icons-react";

const RequestFamily = () => {
  const [processingRequest, setProcessingRequest] = useState<number | null>(
    null,
  );
  const [processingAction, setProcessingAction] = useState<
    "approve" | "reject" | null
  >(null);
  const handleRequestAction = async (
    requestId: number,
    action: "approve" | "reject",
  ) => {
    setProcessingRequest(requestId);
    setProcessingAction(action);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Solicitações de participação</CardTitle>
        <CardDescription>
          Gerencie os usuários que desejam participar da sua família.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {[1].length > 0 ? (
          [
            {
              id: 1,
              createdAt: "123",
              user: { name: "Luiz", email: "email" },
            },
          ].map((request) => {
            const processing = processingRequest === request.id;

            return (
              <div
                key={request.id}
                className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-medium">{request.user.name}</p>

                  <p className="truncate text-sm text-muted-foreground">
                    {request.user.email}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {new Date(request.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleRequestAction(request.id, "approve")}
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
                    onClick={() => handleRequestAction(request.id, "reject")}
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
              <p className="font-medium">Nenhuma solicitação encontrada</p>

              <p className="text-sm text-muted-foreground">
                Quando alguém solicitar participação, aparecerá aqui.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RequestFamily;
