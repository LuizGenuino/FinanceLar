import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import InviteCardItems from "./InviteCardItem";
import { useAppSelector } from "@/hooks/useRedux";
import {
  usePostAcceptInviteMutation,
  usePostCancelInviteMutation,
  usePostRejectInviteMutation,
} from "@/store/invite";

const RequestFamily = () => {
  const { user } = useAppSelector((state) => state.user);
  const { invites } = useAppSelector((state) => state.invite);

  const [acceptInvite] = usePostAcceptInviteMutation();
  const [rejectInvite] = usePostRejectInviteMutation();
  const [cancelInvite] = usePostCancelInviteMutation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Solicitações de participação</CardTitle>
        <CardDescription>
          Gerencie os usuários que desejam participar da sua família.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <InviteCardItems
          user={user}
          invites={invites}
          onAccept={async (id) => {
            await acceptInvite({ id }).unwrap();
          }}
          onReject={async (id) => {
            await rejectInvite({ id }).unwrap();
          }}
          onCancel={async (id) => {
            await cancelInvite({ id }).unwrap();
          }}
        />
      </CardContent>
    </Card>
  );
};

export default RequestFamily;
