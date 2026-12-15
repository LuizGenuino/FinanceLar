import { AlertDialog, AlertDialogContent } from "@/components/ui/alert-dialog";
import { Spinner } from "../ui/spinner";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

const GlobalLoader = () => {
    const isFetching = useSelector((state: RootState) => {
      const queries = Object.values(state.api.queries);
      const mutations = Object.values(state.api.mutations);

      return [...queries, ...mutations].some(
        (item) => item?.status === "pending",
      );
    });

    if (!isFetching) return null;

  return (
    <>
      asdsa
      <AlertDialog defaultOpen >
        <AlertDialogContent>
        <div className="flex flex-col items-center justify-center">
          <Spinner className="size-12 mb-4" />
          <p>carregando...</p>
        </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default GlobalLoader;
