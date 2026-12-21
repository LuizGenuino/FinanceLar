import { useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  IconCheck,
  IconX,
  IconBan,
  IconMail,
  IconClock,
} from "@tabler/icons-react";

import { toast } from "sonner";

import { useGetInviteQuery } from "@/store/invite";
import type { AuthUserResponse, InviteResponse } from "@/lib/types";
import { dateFormat } from "@/helpers";

type InviteCardItemsProps = {
  user: AuthUserResponse;
  invites: InviteResponse[];
  onAccept: (inviteId: number) => Promise<void>;
  onReject: (inviteId: number) => Promise<void>;
  onCancel: (inviteId: number) => Promise<void>;
};

type InviteAction = "accept" | "reject" | "cancel";

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    PENDING: "Pendente",
    ACCEPTED: "Aceito",
    REFUSED: "Recusado",
    CANCELLED: "Cancelado",
  };

  return labels[status.toUpperCase()] ?? status;
};

const InviteCardItems = ({
  user,
  invites,
  onAccept,
  onReject,
  onCancel,
}: InviteCardItemsProps) => {
  const { isLoading, isFetching } = useGetInviteQuery(
    { status: ["PENDING"] },
    {},
  );

  const [processingId, setProcessingId] = useState<number | null>(null);

  const currentEmail = user?.email?.toLowerCase();

  const handleAction = async (inviteId: number, action: InviteAction) => {
    if (processingId !== null) return;

    setProcessingId(inviteId);

    const actions = {
      accept: onAccept,
      reject: onReject,
      cancel: onCancel,
    };

    const successMessages = {
      accept: "Convite aceito com sucesso!",
      reject: "Convite recusado.",
      cancel: "Convite cancelado.",
    };

    try {
      await actions[action](inviteId);
      toast.success(successMessages[action]);
    } catch {
      toast.error("Não foi possível realizar essa ação. Tente novamente.");
    } finally {
      setProcessingId(null);
    }
  };

  if (isLoading && !invites?.length) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Carregando convites...
      </div>
    );
  }

  if (!invites?.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
        <IconMail className="size-8 text-muted-foreground" />

        <p className="font-medium">Nenhum convite encontrado</p>

        <p className="text-sm text-muted-foreground">
          Quando você receber ou enviar um convite, ele aparecerá aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-2">
      {invites.map((invite) => {
        const isReceived =
          (invite.guestUser.email.toLowerCase() === currentEmail &&
          invite.inviterUser?.email) ||( user.role === 'ADMIN' && !invite.inviterUser?.email)

        const isSentRequest =
          !invite.inviterUser?.email &&
          invite.guestUser.email.toLowerCase() === currentEmail;
        const isSentInvite =
          invite.inviterUser?.email.toLowerCase() === currentEmail;

        const isSent = isSentRequest || isSentInvite;

        const isPending =
          invite.active && String(invite.status).toUpperCase() === "PENDING";

        const isProcessing = processingId === invite.id;

        const otherUser = isReceived ? invite.inviterUser : invite.guestUser;

        const title = () => {
          if (isReceived) {
            return "Convite recebido";
          }
          if (isSentRequest) {
            return "Solicitação Enviada";
          }
          if (isSentInvite) {
            return "Convite enviado";
          }
        };

        const content = () => {
          if (isSentRequest) {
            return `Você enviou uma solicitação para: ${invite.family.name}`;
          } else if (isSentInvite) {
            return `Você convidou ${otherUser?.name ?? "Usuário"} para a sua familia`;
          } else {
            return `Solicitação de ${invite.guestUser.name}`;
          }
        };

        return (
          <Card key={invite.id}>
            <CardContent className="space-y-3 px-4 py-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <IconMail className="size-5" />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold">{title()}</p>

                    <p className="truncate text-sm">{content()}</p>

                    <p className="truncate text-xs text-muted-foreground">
                      {invite.family.name} - {invite.family.inviteCode}
                    </p>
                  </div>
                </div>

                <Badge
                  variant={isPending ? "secondary" : "outline"}
                  className="shrink-0 "
                >
                  {getStatusLabel(String(invite.status))}
                </Badge>
              </div>

              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <IconClock className="size-3.5" />
                {dateFormat(invite.created_at)}
              </div>

              {isPending && (isReceived || isSent) && (
                <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
                  {isReceived && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isProcessing || processingId !== null}
                        onClick={() => handleAction(invite.id, "reject")}
                      >
                        <IconX className="mr-1 size-4" />
                        Recusar
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        disabled={isProcessing || processingId !== null}
                        onClick={() => handleAction(invite.id, "accept")}
                      >
                        <IconCheck className="mr-1 size-4" />
                        Aceitar
                      </Button>
                    </>
                  )}

                  {isSent && (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={isProcessing || processingId !== null}
                      onClick={() => handleAction(invite.id, "cancel")}
                    >
                      <IconBan className="mr-1 size-4" />
                      Cancelar convite
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}

      {isFetching && (
        <p className="text-center text-xs text-muted-foreground">
          Atualizando convites...
        </p>
      )}
    </div>
  );
};

export default InviteCardItems;
