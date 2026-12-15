import { useAppSelector } from "@/hooks/useRedux";
import NewFamily from "./components/NewFamily";

const Family = () => {
  const { user } = useAppSelector((state) => state.user);

  return (
    <div>
      Family
      {user.familyId ? (
        <p>Gerenciar Familia se for ADMIN ou apenas Visualizar se for Membro</p>
      ) : (
        <NewFamily />
      )}
    </div>
  );
};

export default Family;
