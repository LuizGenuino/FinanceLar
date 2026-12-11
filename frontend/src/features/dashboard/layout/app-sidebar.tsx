import * as React from "react";

import { NavMain } from "@/features/dashboard/layout/nav-main";
import { NavProjects } from "@/features/dashboard/layout/nav-projects";
import { NavUser } from "@/features/dashboard/layout/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  IconTerminal2,
  IconChartPie,
  IconHome,
  IconUsersGroup,
  IconMoneybagMoveBack,
  IconCashBanknote,
} from "@tabler/icons-react";
import Logo from "@/assets/logo.webp";
import Icon from "@/assets/icone.webp";
import { useAppSelector } from "@/hooks/useRedux";
import type { RootState } from "@/store/store";

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },

  menu: [
    {
      name: "Inicio",
      url: "/",
      icon: <IconHome />,
    },
    {
      name: "Familia",
      url: "/family",
      icon: <IconUsersGroup />,
    },
    {
      name: "Rendas",
      url: "/fixeld-income",
      icon: <IconCashBanknote />,
    },
    {
      name: "Despesas",
      url: "/fixed-expense",
      icon: <IconMoneybagMoveBack />,
    },
    {
      name: "Relatório",
      url: "/dashboard",
      icon: <IconChartPie />,
    },
  ],
  settings: [
    {
      title: "Familia",
      url: "#",
      icon: <IconTerminal2 />,
      isActive: false,
      items: [
        {
          title: "Membros",
          url: "#",
        },
        {
          title: "Convites",
          url: "#",
        },
        {
          title: "Settings",
          url: "#",
        },
      ],
    },
    {
      title: "Usuarios",
      url: "#",
      icon: <IconTerminal2 />,

      items: [
        {
          title: "Membros",
          url: "#",
        },
        {
          title: "Convites",
          url: "#",
        },
        {
          title: "Settings",
          url: "#",
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state } = useSidebar();
  const { user } = useAppSelector((state: RootState) => state.user);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <img src={state === "expanded" ? Logo : Icon} alt="Logo" />
      </SidebarHeader>
      <SidebarContent>
        <NavProjects projects={data.menu} />
        <NavMain items={data.settings} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
