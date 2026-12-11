import { FieldSeparator } from "@/components/ui/field";
import { useAppSelector } from "@/hooks/useRedux";
import ResumeFamilyHome from "./components/ResumeFamilyHome";

const Home = () => {
  const { user } = useAppSelector((state) => state.user);

  console.log(user);

  return (
    <div className="flex flex-col justify-center items-center h-full">
      <section className="p-2 mt-2">
        <h1 className="text-center text-3xl sm:text-5xl font-bold text-primary">
          Seja Bem Vindo, {user.name}!
        </h1>
        <p className="text-center font-heading text-primary my-2">
          Acompanhe e gerencie as finança de sua cas em um só lugar!
        </p>
        <FieldSeparator />
      </section>
      {user.familyId ? <ResumeFamilyHome /> : <p>nao tem familia</p>}
    </div>
  );
};

export default Home;
