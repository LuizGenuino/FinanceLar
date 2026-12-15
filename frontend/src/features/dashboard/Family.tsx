import { useAppSelector } from "@/hooks/useRedux";
import NewFamily from "./components/NewFamily";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Badge } from "@/components/ui/badge";
import { IconPlus, IconKey, IconUsers } from "@tabler/icons-react";

import { useState } from "react";
import JoinFamily from "./components/JoinFamily";
import RequestFamily from "./components/RequestFamily";
import { useGetFamilyByIdQuery } from "@/store/family";

const Family = () => {
  const [activeTab, setActiveTab] = useState("create");

  const { id } = useAppSelector((state) => state.family);

    const { refetch: refetchFamily } = useGetFamilyByIdQuery(
      { id: id },
      { skip: !id },
    );

  return (
    <div>
      {id ? (
        <p>Gerenciar Familia se for ADMIN ou apenas Visualizar se for Membro</p>
      ) : (
        <div className="mx-auto w-full max-w-4xl space-y-6 p-4">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight text-primary">
              Gerenciar família
            </h1>

            <p className="text-sm text-muted-foreground">
              Crie sua família, participe de um grupo ou gerencie as
              solicitações de participação.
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

                {[1].length > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {[1].length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Create family */}
            <TabsContent value="create">
              <NewFamily refetchFamily={refetchFamily}/>
            </TabsContent>

            {/* Join family */}
            <TabsContent value="join">
              <JoinFamily />
            </TabsContent>

            {/* Requests */}
            <TabsContent value="requests">
              <RequestFamily />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
};

export default Family;
