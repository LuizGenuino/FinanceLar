import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import FormFamily, { type FormValue } from "./components/FormFamily";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Badge } from "@/components/ui/badge";
import { IconPlus, IconKey, IconUsers } from "@tabler/icons-react";

import { useState } from "react";
import JoinFamily from "./components/JoinFamily";
import RequestFamily from "./components/RequestFamily";
import { useGetFamilyByIdQuery, usePostFamilyMutation } from "@/store/family";
import ConfigFamily from "./components/ConfigFamily";
import { usePostBudgetMutation } from "@/store/budget";
import { updatedUserLocal } from "@/store/user";

const Family = () => {
  const [activeTab, setActiveTab] = useState("create");

  const { id } = useAppSelector((state) => state.family);

  const dispatch = useAppDispatch();

  const { refetch: refetchFamily } = useGetFamilyByIdQuery(
    { id: id },
    { skip: !id },
  );

  const [createFamily] = usePostFamilyMutation();

  const [createBudget] = usePostBudgetMutation();

  const createNewFamily = async (data: FormValue) => {
    await createFamily({
      name: data.name,
      inviteCode: data.inviteCode.toLowerCase(),
    }).unwrap();

    const response = await createBudget({
      fixedLimit: data.fixedLimit,
      variableLimit: data.variableLimit,
    }).unwrap();

    await dispatch(
      updatedUserLocal({ key: "familyId", value: response.familyId }),
    );

    refetchFamily();
  };

  return (
    <div className="mx-auto w-full space-y-6 p-4">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-primary">
          Gerenciar Família
        </h1>
      </div>
      {id ? (
        <ConfigFamily />
      ) : (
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

          <TabsContent value="create">
            <FormFamily actionFamily={createNewFamily} />
          </TabsContent>

          <TabsContent value="join">
            <JoinFamily />
          </TabsContent>

          <TabsContent value="requests">
            <RequestFamily />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default Family;
