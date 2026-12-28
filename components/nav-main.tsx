"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
    isActive?: boolean;
    items?: {
      title: string;
      url: string;
    }[];
  }[];
}) {
  const pathname = usePathname();

  // Function to check if a route is active
  const isRouteActive = (url: string) => {
    // Remove leading slash if present for comparison
    const cleanUrl = url.startsWith("/") ? url.slice(1) : url;
    const cleanPathname = pathname.startsWith("/")
      ? pathname.slice(1)
      : pathname;
    return cleanPathname === cleanUrl || cleanPathname.endsWith(`/${cleanUrl}`);
  };

  // Function to check if any sub-item in a section is active
  const hasActiveSubItem = (subItems?: { title: string; url: string }[]) => {
    if (!subItems) return false;
    return subItems.some((subItem) => isRouteActive(subItem.url));
  };

  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible
            key={item.title}
            asChild
            defaultOpen={item.isActive || hasActiveSubItem(item.items)}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton tooltip={item.title} className="cursor-pointer">
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {item.items?.map((subItem) => (
                    <SidebarMenuSubItem key={subItem.title}>
                      <SidebarMenuSubButton
                        asChild
                        className={`${
                          isRouteActive(subItem.url)
                            ? "bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-100 border-l-2 border-brand-500 font-semibold hover:bg-brand-200 hover:text-brand-600"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800"
                        } transition-colors duration-200`}
                      >
                        <a href={`/${subItem.url}`}>
                          <span>{subItem.title}</span>
                        </a>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
