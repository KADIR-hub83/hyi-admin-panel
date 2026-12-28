"use client";

import { usePathname } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset } from "@/components/ui/sidebar";

export default function AppLayoutWrapper({
  children,
  role,
}: {
  children: React.ReactNode;
  role: string;
}) {
  const pathname = usePathname();
  const hideSidebar = pathname.startsWith("/public-profile");

  return (
    <>
      {!hideSidebar && <AppSidebar role={role} />}
      <SidebarInset>{children}</SidebarInset>
    </>
  );
}
