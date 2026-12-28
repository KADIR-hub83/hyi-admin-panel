"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Logo from "@/public/HYILog.png";

import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { getCookie } from "@/lib/cookies";
import { talentApi } from "@/lib/services/talentApi";

export function TeamSwitcher() {
  const token = getCookie("token") || "";
  const router = useRouter();
  const [userType, setUserType] = useState<string>("");

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!token) {
        return;
      }
      try {
        const response = await talentApi.getUserData(token);
        if (response?.data?.userType) {
          setUserType(response.data.userType);
        }
      } catch (error) {
        console.error("Error fetching user data", error);
      }
    };

    fetchAdminData();
  }, [token]);

  const handleNavigation = () => {
    switch (userType) {
      case "admin":
      case "super admin":
        router.push("/dashboard");
        break;
      case "sales":
        router.push("/salesDashboard");
        break;
      case "operations":
        router.push("/operationsDashboard");
        break;
      case "finance":
        router.push("/financeDashboard");
        break;
      case "grievance":
        router.push("/grievanceDashboard");
        break;
      default:
        router.push("/dashboard");
        break;
    }
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              onClick={handleNavigation}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-sidebar-primary-foreground cursor-pointer">
                <Image
                  src={Logo}
                  alt="HYI.AI Logo"
                  className="w-26 sm:w-28 md:w-auto"
                />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight cursor-pointer">
                <span className="truncate font-semibold">
                  Virtual Assistance
                </span>
                <span className="truncate text-xs">Admin Panel</span>
              </div>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
