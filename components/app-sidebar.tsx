"use client";

import * as React from "react";
import {
  Building,
  Database,
  FileText,
  FolderKanban,
  Newspaper,
  Notebook,
  Receipt,
  Tickets,
  User,
  Users,
} from "lucide-react";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { TeamSwitcher } from "./team-switcher";

const data = {
  user: {
    name: "Adithya",
    email: "adaithya@hyi.ai",
    avatar: "",
  },
  navMain: [
    {
      title: "Executive Management",
      url: "#",
      icon: Users,
      isActive: true,
      items: [
        {
          title: "Users",
          url: "admin",
        },
      ],
    },
    {
      title: "Talent Management",
      url: "#",
      icon: User,
      isActive: true,
      items: [
        {
          title: "All Talents",
          url: "talent",
        },
        {
          title: "Onboarding Complete",
          url: "onboardCompleteTalents",
        },
        {
          title: "Onboarding Incomplete",
          url: "onboardIncompleteTalents",
        },
      ],
    },
    {
      title: "Company Management",
      url: "#",
      icon: Building,
      isActive: true,
      items: [
        {
          title: "All Companies",
          url: "company",
        },
        {
          title: "Onboarding Complete",
          url: "onboardCompleteCompany",
        },
        {
          title: "Onboarding Incomplete",
          url: "onboardIncompleteCompany",
        },
      ],
    },
    {
      title: "Project Management",
      url: "#",
      icon: FolderKanban,
      isActive: false,
      items: [
        {
          title: "Teams",
          url: "teams",
        },
        {
          title: "Projects",
          url: "projects",
        },
      ],
    },
    {
      title: "Data Management",
      url: "#",
      icon: Database,
      isActive: false,
      items: [
        {
          title: "Roles",
          url: "roles",
        },
        {
          title: "Skills",
          url: "skills",
        },
        {
          title: "Cities",
          url: "cities",
        },
        {
          title: "Degrees",
          url: "degrees",
        },
        {
          title: "Countries",
          url: "countries",
        },
        {
          title: "Languages",
          url: "languages",
        },
        {
          title: "Universities",
          url: "universities",
        },
        {
          title: "Time Zones",
          url: "timeZones",
        },
        {
          title: "Designations",
          url: "designation",
        },
        {
          title: "Specializations",
          url: "specialization",
        },
      ],
    },
    {
      title: "Blogs Management",
      url: "#",
      icon: Newspaper,
      isActive: false,
      items: [
        {
          title: "Blogs",
          url: "blogs",
        },
        {
          title: "Categories",
          url: "blogCategories",
        },
      ],
    },
    {
      title: "Grievance Management",
      url: "#",
      icon: Tickets,
      isActive: false,
      items: [
        {
          title: "Tickets",
          url: "tickets",
        },
      ],
    },
    {
      title: "Finance Management",
      url: "#",
      icon: Receipt,
      isActive: false,
      items: [
        {
          title: "Payment Requests",
          url: "paymentRequests",
        },
        {
          title: "All Transactions",
          url: "allTransactions",
        },
        {
          title: "PayIn Transactions",
          url: "payInTransactions",
        },
        {
          title: "PayOut Transactions",
          url: "payOutTransactions",
        },
      ],
    },
    {
      title: "Lead Management",
      url: "#",
      icon: Notebook,
      isActive: false,
      items: [
        {
          title: "Generic Forms",
          url: "genericForms",
        },
        {
          title: "Hire Talents Forms",
          url: "hireTalentForms",
        },
      ],
    },
    {
      title: "Assessment Management",
      url: "#",
      icon: FileText,
      isActive: false,
      items: [
        {
          title: "Assessments List",
          url: "assessments",
        },
      ],
    },
  ],
};

// Role-based route permissions
const roleBasedRoutes: Record<string, string[]> = {
  "super admin": [
    "dashboard",
    "salesDashboard",
    "financeDashboard",
    "grievanceDashboard",
    "operationsDashboard",
    "admin",
    "talent",
    "onboardIncompleteTalents",
    "onboardCompleteTalents",
    "company",
    "onboardCompleteCompany",
    "onboardIncompleteCompany",
    "teams",
    "projects",
    "roles",
    "skills",
    "cities",
    "degrees",
    "countries",
    "languages",
    "universities",
    "timeZones",
    "designation",
    "specialization",
    "blogs",
    "blogCategories",
    "tickets",
    "paymentRequests",
    "allTransactions",
    "payInTransactions",
    "payOutTransactions",
    "genericForms",
    "hireTalentForms",
    "assessments",
  ],
  admin: [
    "dashboard",
    "salesDashboard",
    "financeDashboard",
    "grievanceDashboard",
    "operationsDashboard",
    "admin",
    "talent",
    "onboardIncompleteTalents",
    "onboardCompleteTalents",
    "company",
    "onboardCompleteCompany",
    "onboardIncompleteCompany",
    "teams",
    "projects",
    "roles",
    "skills",
    "cities",
    "degrees",
    "countries",
    "languages",
    "universities",
    "timeZones",
    "designation",
    "specialization",
    "blogs",
    "blogCategories",
    "tickets",
    "paymentRequests",
    "allTransactions",
    "payInTransactions",
    "payOutTransactions",
    "genericForms",
    "hireTalentForms",
    "assessments",
  ],
  "data manager": [
    "dashboard",
    "roles",
    "skills",
    "cities",
    "degrees",
    "countries",
    "languages",
    "universities",
    "timeZones",
    "designation",
    "specialization",
    "assessments",
  ],
  operations: [
    "dashboard",
    "operationsDashboard",
    "talent",
    "onboardIncompleteTalents",
    "onboardCompleteTalents",
    "company",
    "onboardCompleteCompany",
    "onboardIncompleteCompany",
    "teams",
    "projects",
    "tickets",
    "genericForms",
    "hireTalentForms",
  ],
  sales: [
    "dashboard",
    "salesDashboard",
    "talent",
    "onboardIncompleteTalents",
    "onboardCompleteTalents",
    "company",
    "onboardCompleteCompany",
    "onboardIncompleteCompany",
    "genericForms",
    "hireTalentForms",
  ],
  finance: [
    "dashboard",
    "financeDashboard",
    "allTransactions",
    "paymentRequests",
    "payInTransactions",
    "payOutTransactions",
  ],
  grievance: ["dashboard", "grievanceDashboard", "tickets"],
};

export function AppSidebar({ role }: { role: string }) {
  const allowedSections: Record<
    | "admin"
    | "super admin"
    | "data manager"
    | "finance"
    | "sales"
    | "operations"
    | "grievance",
    string[]
  > = {
    "super admin": [
      "Executive Management",
      "Talent Management",
      "Company Management",
      "Project Management",
      "Data Management",
      "Blogs Management",
      "Grievance Management",
      "Finance Management",
      "Lead Management",
      "Assessment Management",
    ],
    admin: [
      "Executive Management",
      "Talent Management",
      "Company Management",
      "Project Management",
      "Data Management",
      "Blogs Management",
      "Grievance Management",
      "Finance Management",
      "Lead Management",
      "Assessment Management",
    ],
    "data manager": ["Data Management", "Assessment Management"],
    operations: [
      "Executive Management",
      "Talent Management",
      "Company Management",
      "Project Management",
      "Grievance Management",
      "Lead Management",
    ],
    sales: ["Talent Management", "Company Management", "Lead Management"],
    finance: ["Finance Management"],
    grievance: ["Grievance Management"],
  };

  // Get allowed sections and routes for the role
  const allowed = allowedSections[role as keyof typeof allowedSections] || [];
  const allowedRoutes = roleBasedRoutes[role] || [];

  // Filter navigation sections and their items
  const filteredNavMain = data.navMain
    .filter((item) => allowed.includes(item.title))
    .map((item, index) => ({
      ...item,
      items: item.items.filter((subItem) =>
        allowedRoutes.includes(subItem.url)
      ),
      // Set isActive based on role
      isActive:
        role === "admin" || role === "super admin"
          ? index === 0 // Only first item active for admin/super admin
          : true, // All items active for other roles
    }))
    .filter((item) => item.items.length > 0); // Remove sections with no accessible items

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <TeamSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={filteredNavMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
