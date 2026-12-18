import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FamilyUserResponse } from "@/lib/types";

import { IconUsers } from "@tabler/icons-react";

type FamilyMembersProps = {
  users: FamilyUserResponse[];
  canEdit?: boolean;
  update?: boolean;
};

const getInitials = (name: string) => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
};

const FamilyMembers = ({
  users,
  canEdit = false,
  update = false,
}: FamilyMembersProps) => {
  const activeUsers = users.filter((user) => user.active).length;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <IconUsers className="size-5 text-muted-foreground" />

          <CardTitle className="text-base">Membros da família</CardTitle>
        </div>

        <Badge variant="secondary">{users.length} integrantes</Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        {users.length > 0 ? (
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="flex items-center gap-3 flex-wrap">
                <Avatar className="size-10">
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>

                <div className=" min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{user.name}</p>

                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <Badge
                    variant={user.role === "ADMIN" ? "default" : "secondary"}
                  >
                    {user.role === "ADMIN" ? "Administrador" : "Membro"}
                  </Badge>

                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span
                      className={`size-2 rounded-full ${
                        user.active ? "bg-green-500" : "bg-muted-foreground"
                      }`}
                    />

                    {user.active ? "Ativo" : "Inativo"}
                  </span>
                </div>
                {canEdit && update && (
                  <Button variant={"destructive"} className={"mx-4"}>
                    Remover
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhum integrante encontrado.
          </p>
        )}

        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-xs text-muted-foreground">
            {activeUsers} de {users.length} ativos
          </span>

          {canEdit && update && (
            <Button variant="outline" size="sm">
              Convidar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default FamilyMembers;
