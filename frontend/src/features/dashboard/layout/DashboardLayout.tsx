import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { Separator } from "@/components/ui/separator";
import { Outlet, useLocation } from "react-router";
import { useAppSelector } from "@/hooks/useRedux";
import { useGetFamilyByIdQuery } from "@/store/family";

const DashboardLayout = () => {
  const location = useLocation();
  const page = location.pathname.replace("/", "");

  const { user, family } = useAppSelector((state) => ({
    user: state.user.user,
    family: state.family,
  }));

  useGetFamilyByIdQuery(
    { id: user.familyId },
    { skip: !user.familyId || !!family.id },
  );
    
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="">
        <header className="  flexh-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <p className="capitalize text-2xl font-bold p-2">{page} Page</p>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 ">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
