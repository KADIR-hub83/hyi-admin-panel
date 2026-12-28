import type { Metadata } from "next";
import { SidebarProvider } from "@/components/ui/sidebar";
import QueryProvider from "@/components/QueryProvider";
import { Toaster } from "sonner";
import "@/components/editor/themes/editor-theme.css";
import { redirect } from "next/navigation";
import { roleBasedRoutes } from "@/lib/role-config";
import { cookies } from "next/headers";
import AppLayoutWrapper from "@/components/AppLayoutWrapper";

export const metadata: Metadata = {
  title: "Hyi - VA Admin Panel",
  description: "",
};

export default async function PagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();

  const role = cookieStore.get("user_role")?.value || "";
  const pathname = cookieStore.get("next_path")?.value || "";

  const currentPath = pathname?.split("/")?.[1] || "dashboard";
  const allowedRoutes = roleBasedRoutes[role] ?? [];

  if (
    pathname &&
    !pathname.startsWith("/public-profile/") &&
    !allowedRoutes.includes(currentPath)
  ) {
    redirect("/dashboard");
  }

  return (
    <SidebarProvider>
      <AppLayoutWrapper role={role}>
        <QueryProvider>
          {children}

          <Toaster
            richColors
            position="bottom-right"
          />
        </QueryProvider>
      </AppLayoutWrapper>
    </SidebarProvider>
  );
}