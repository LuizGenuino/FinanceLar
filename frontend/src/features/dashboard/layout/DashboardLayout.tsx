import {
  SidebarInset,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { Separator } from "@/components/ui/separator";
import { Outlet, useLocation } from "react-router";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { useGetFamilyByIdQuery } from "@/store/family";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IconBell,
  IconLogout,
  IconRosetteDiscountCheck,
  IconSelector,
  IconSettings,
  IconUser,
} from "@tabler/icons-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { logout } from "@/store/user";

const DashboardLayout = () => {
  const location = useLocation();
  const page = location.pathname.replace("/", "");

  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.user);
  const family = useAppSelector((state) => state.family);

  useGetFamilyByIdQuery(
    { id: user.familyId },
    { skip: !user.familyId || !!family.id },
  );

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="">
        <header className="w-full  flexh-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="w-full flex items-center justify-between gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <p className=" mr-auto capitalize text-2xl font-bold p-2">
              {page} Page
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger
                className={"w-fit"}
                render={
                  <SidebarMenuButton size="lg">
                    <div className="grid  text-left text-sm leading-tight">
                      <span className="truncate font-medium">{user.name}</span>
                      <span className="truncate text-xs">{user.email}</span>
                    </div>
                    <Avatar>
                      <AvatarFallback>
                        <IconUser />
                      </AvatarFallback>
                    </Avatar>
                    <IconSelector className="size-4" />
                  </SidebarMenuButton>
                }
              />
              <DropdownMenuContent>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                      <Avatar>
                        <AvatarFallback>
                          <IconUser />
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid text-left text-sm leading-tight">
                        <span className="truncate font-medium">
                          {user.name}
                        </span>
                        <span className="truncate text-xs">{user.email}</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <IconRosetteDiscountCheck />
                    Perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <IconSettings />
                    Configurações
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <IconBell />
                    Notificações
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => dispatch(logout())}>
                  <IconLogout />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex  flex-col gap-4 p-4 ">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
