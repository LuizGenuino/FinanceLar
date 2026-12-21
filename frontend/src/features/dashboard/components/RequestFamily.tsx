import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import InviteCardItems from "./InviteCardItem";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import {
  usePostAcceptInviteMutation,
  usePostCancelInviteMutation,
  usePostRejectInviteMutation,
} from "@/store/invite";
import { updatedUserLocal } from "@/store/user";
import { useGetFamilyByIdQuery } from "@/store/family";

const RequestFamily = () => {
  const { user } = useAppSelector((state) => state.user);
  const { invites } = useAppSelector((state) => state.invite);
  const { id } = useAppSelector((state) => state.family);

  const { refetch: refetchFamily } = useGetFamilyByIdQuery(
    { id: id },
    { skip: !id },
  );

  const [acceptInvite] = usePostAcceptInviteMutation();
  const [rejectInvite] = usePostRejectInviteMutation();
  const [cancelInvite] = usePostCancelInviteMutation();

  const dispatch = useAppDispatch();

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
            const response = await acceptInvite({ id }).unwrap();
            console.log(response)
            if (!response.familyId) return;
            await dispatch(
              updatedUserLocal({ key: "familyId", value: response.familyId }),
            );
            refetchFamily();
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
