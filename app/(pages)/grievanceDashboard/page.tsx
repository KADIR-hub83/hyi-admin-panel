"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { dashboardApi } from "@/lib/services/dashboardApi";
import { Clock, Target, HeadphonesIcon } from "lucide-react";
import DashboardHeader from "@/components/main/dashboardHeader";
import { talentApi } from "@/lib/services/talentApi";

interface DashboardData {
  totalEscalationTicketClosed: number;
  totalEscalationOpened: number;
  todayEscalationTicketClosed: number;
  todayEscalationTicketOpened: number;
}

export default function Page() {
  const router = useRouter();
  const token = getCookie("token") || "";
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [userType, setUserType] = useState("");

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await talentApi.getUserData(token);
        if (response?.data?.userType) {
          setUserType(response.data.userType);
        }
      } catch (error) {
        console.error("Error fetching user data", error);
        setLoading(false);
      }
    };
    fetchAdminData();
  }, [token]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    if (!userType) {
      return;
    }
    if (
      userType !== "grievance" &&
      userType !== "admin" &&
      userType !== "super admin"
    ) {
      setLoading(false);
      return;
    }
    const fetchDashboardData = async (): Promise<void> => {
      try {
        setLoading(true);
        const response = await dashboardApi.getAllGrievanceDashboardData(token);
        setDashboardData(response.data);
        setError(null);
      } catch (error) {
        console.log("Error fetching dashboard data", error);
        setError("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [token, userType]);

  // Helper function to format numbers
  const formatNumber = (num: number | null | undefined): string => {
    if (num === null || num === undefined) return "0";
    return num.toLocaleString();
  };

  // Helper function to get value from API or fallback to 0
  const getValue = (field: keyof DashboardData): number => {
    return dashboardData?.[field] ?? 0;
  };

  const handleTicketCardClick = (clickableValue: string) => {
    router.push(`/tickets?clickable=${clickableValue}`);
  };

  if (loading) {
    return (
      <>
        <DashboardHeader
          breadcrumbs={[{ label: "Dashboard", href: "/grievanceDashboard" }]}
        />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        </div>
      </>
    );
  }

  if (
    userType &&
    userType !== "grievance" &&
    userType !== "admin" &&
    userType !== "super admin"
  ) {
    return (
      <>
        <DashboardHeader
          breadcrumbs={[{ label: "Dashboard", href: "/grievanceDashboard" }]}
        />
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="text-gray-600">Dashboard content goes here...</div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <DashboardHeader
          breadcrumbs={[{ label: "Dashboard", href: "/grievanceDashboard" }]}
        />
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="text-base font-semibold text-red-600 mb-2">
              Error Loading Data
            </div>
            <div className="text-gray-600">{error}</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <DashboardHeader
        breadcrumbs={[{ label: "Dashboard", href: "/grievanceDashboard" }]}
      />

      <div className="px-4 mt-6 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <HeadphonesIcon className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Esacalation Tickets</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-center md:text-left">
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTicketCardClick("totalEscalationTicketClosed")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Escalation Tickets Closed
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalEscalationTicketClosed"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Target className="h-3 w-3" />
                Resolved issues
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTicketCardClick("todayEscalationTicketClosed")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today Escalation Tickets Closed
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayEscalationTicketClosed"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Target className="h-3 w-3" />
                Issues resolved today
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTicketCardClick("totalEscalationOpened")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Escalations Opened
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalEscalationOpened"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Clock className="h-3 w-3" />
                Active issues
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTicketCardClick("todayEscalationOpened")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today Escalation Tickets Opened
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayEscalationTicketOpened"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Clock className="h-3 w-3" />
                Today active issues
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
