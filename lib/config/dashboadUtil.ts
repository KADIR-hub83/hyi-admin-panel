export function getDashboardRoute(role: string): string {
  const dashboardRoutes: Record<string, string> = {
    admin: "/dashboard",
    "super admin": "/dashboard",
    sales: "/salesDashboard",
    operations: "/operationsDashboard",
    finance: "/financeDashboard",
    grievance: "/grievanceDashboard",
    "data manager": "/dashboard", // Add data manager if needed
  };

  return dashboardRoutes[role] || "/dashboard"; // Default fallback
}

export function getUserRole(): string | null {
  if (typeof window === "undefined") return null;
  // Helper function to get cookie value
  const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
    return null;
  };

  return getCookie("user_role");
}

export function getCurrentUserDashboardRoute(): string {
  const role = getUserRole();
  return role ? getDashboardRoute(role) : "/dashboard";
}
