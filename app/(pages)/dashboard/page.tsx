"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { dashboardApi } from "@/lib/services/dashboardApi";
import {
  Users,
  Building2,
  UserPlus,
  Calendar,
  Activity,
  CheckCircle,
  Clock,
  Target,
  Briefcase,
  PlayCircle,
  FolderOpen,
  DollarSign,
  TrendingUp,
  RefreshCw,
  HeadphonesIcon,
  Zap,
  ArrowUpRight,
  ChartColumnBig,
  FileText,
} from "lucide-react";
import DashboardHeader from "@/components/main/dashboardHeader";
import { talentApi } from "@/lib/services/talentApi";

interface DashboardData {
  totalTalentRegistrationComplete: number;
  todayTalentRegistrationComplete: number;
  todayTalentPartialRegistrations: number;
  totalCompanyRegistrationComplete: number;
  todayCompanyRegistrationComplete: number;
  todayCompanyPartialRegistrations: number;
  talentPartialRegistrations: number;
  companyPartialRegistrations: number;
  totalTalentRegistration: number;
  todayTalentRegistration: number;
  totalCompanyRegistration: number;
  todayCompanyRegistration: number;
  totalVerifiedTalent: number;
  totalVerifiedCompany: number;
  totalTalentOnboarding: number;
  totalCompanyOnboarding: number;
  todayTalentOnboarding: number;
  todayCompanyOnboarding: number;
  totalScreeningInterview: number;
  todayScreeningInterview: number;
  totalCompanyVerificationPending: number;
  totalTalentVerificationPending: number;
  todayCompanyVerificationPending: number;
  todayTalentVerificationPending: number;
  totalActiveTalent: number;
  totalActiveCompany: number;
  totalCompletedMockTest: number;
  todayCompletedMockTest: number;
  totalTalentMockTestCompleted: number;
  todayTalentMockTestCompleted: number;
  totalCompletedProject: number;
  totalLiveProject: number;
  totalTeams: number;
  todayTeams: number;
  totalEscalationTicketClosed: number;
  totalEscalationOpened: number;
  todayEscalationTicketClosed: number;
  todayEscalationTicketOpened: number;
  totalRefunded: number;
  totalPayIn: number;
  todayPayIn: number;
  totalPayOut: number;
  todayPayOut: number;
  totalLeads: number;
  totalConversion: number;
  todayConversion: number;
  totalPaymentRequest: number;
  todayPaymentRequest: number;
  totalPaymentRequestAmount: number;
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

      console.log("User API response:", response);

      const role = response?.userData?.userType;

      if (role) {
        setUserType(role);
      } else {
        console.error("userType not found in response:", response);
        setError("Unable to determine user role");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      setError("Failed to fetch user data");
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
    if (userType !== "admin" && userType !== "super admin") {
      setLoading(false);
      return;
    }
    const fetchDashboardData = async (): Promise<void> => {
      try {
        setLoading(true);
        const response = await dashboardApi.getAllDashboardData(token);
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

  const handleTotalTalentCardClick = (clickableValue: string) => {
    router.push(`/talent?clickable=${clickableValue}`);
  };

  const handleTalentCardClick = (clickableValue: string) => {
    router.push(`/onboardCompleteTalents?clickable=${clickableValue}`);
  };

  const handleIncompleteTalentCardClick = (clickableValue: string) => {
    router.push(`/onboardIncompleteTalents?clickable=${clickableValue}`);
  };

  const handleTotalCompanyCardClick = (clickableValue: string) => {
    router.push(`/company?clickable=${clickableValue}`);
  };

  const handleCompanyCardClick = (clickableValue: string) => {
    router.push(`/onboardCompleteCompany?clickable=${clickableValue}`);
  };

  const handleIncompleteCompanyCardClick = (clickableValue: string) => {
    router.push(`/onboardIncompleteCompany?clickable=${clickableValue}`);
  };

  const handleProjectsCardClick = (clickableValue: string) => {
    router.push(`/projects?clickable=${clickableValue}`);
  };

  const handleTeamsCardClick = (clickableValue: string) => {
    router.push(`/teams?clickable=${clickableValue}`);
  };

  const handleTicketCardClick = (clickableValue: string) => {
    router.push(`/tickets?clickable=${clickableValue}`);
  };

  const handlePaymentRequestCardClick = (clickableValue: string) => {
    router.push(`/paymentRequests?clickable=${clickableValue}`);
  };

  const handlePayInTransactionCardClick = (clickableValue: string) => {
    router.push(`/payInTransactions?clickable=${clickableValue}`);
  };

  const handlePayOutTransactionCardClick = (clickableValue: string) => {
    router.push(`/payOutTransactions?clickable=${clickableValue}`);
  };

  if (loading) {
    return (
      <>
        <DashboardHeader
          breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }]}
        />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        </div>
      </>
    );
  }

  if (userType && userType !== "admin" && userType !== "super admin") {
    return (
      <>
        <DashboardHeader
          breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }]}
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
          breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }]}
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
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }]}
      />

      {/* Talent Registration Section */}
      <div className="px-4 mb-4 mt-6">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <ChartColumnBig className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">
            Talent Registration Analytics
          </h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Total Talent Registrations Card */}
          <Card className="dashboard-card-main hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-center">
                <CardTitle className="card-header-text">
                  Total Talent Registrations
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div
                className="card-count-text text-center rounded-lg p-3 cursor-pointer"
                onClick={() =>
                  handleTotalTalentCardClick("totalTalentRegistration")
                }
              >
                {formatNumber(getValue("totalTalentRegistration"))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                {/* Completed Card */}
                <div
                  className="p-4 text-center cursor-pointer"
                  onClick={() => router.push("/onboardCompleteTalents")}
                >
                  <div className="text-lg font-semibold text-gray-700 mb-2">
                    Completed
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {formatNumber(getValue("totalTalentRegistrationComplete"))}
                  </div>
                  <div className="card-footer-text flex items-center justify-center gap-1">
                    Completed registrations
                  </div>
                </div>
                {/* Partial Card */}
                <div
                  className="p-4 text-center cursor-pointer"
                  onClick={() => router.push("/onboardIncompleteTalents")}
                >
                  <div className="text-lg font-semibold text-gray-700 mb-2">
                    Incomplete
                  </div>
                  <div className="text-2xl font-bold text-yellow-600 mb-2">
                    {formatNumber(getValue("talentPartialRegistrations"))}
                  </div>
                  <div className="card-footer-text flex items-center justify-center gap-1">
                    Partial registrations
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Today Talent Registrations Card */}
          <Card className="dashboard-card-main hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-center">
                <CardTitle className="card-header-text">
                  Today Talent Registrations
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div
                className="card-count-text text-center rounded-lg p-3 cursor-pointer"
                onClick={() =>
                  handleTotalTalentCardClick("todayTalentRegistrations")
                }
              >
                {formatNumber(getValue("todayTalentRegistration"))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                {/* Today Completed Card */}
                <div
                  className="p-4 text-center cursor-pointer"
                  onClick={() =>
                    handleTalentCardClick("todayTalentRegistrationComplete")
                  }
                >
                  <div className="text-lg font-semibold text-gray-700 mb-2">
                    Completed
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {formatNumber(getValue("todayTalentRegistrationComplete"))}
                  </div>
                  <div className="card-footer-text flex items-center justify-center gap-1">
                    Today completed
                  </div>
                </div>
                {/* Today Partial Card */}
                <div
                  className="p-4 text-center cursor-pointer"
                  onClick={() =>
                    handleIncompleteTalentCardClick("todayPartialRegistration")
                  }
                >
                  <div className="text-lg font-semibold text-gray-700 mb-2">
                    Incomplete
                  </div>
                  <div className="text-2xl font-bold text-yellow-600 mb-2">
                    {formatNumber(getValue("todayTalentPartialRegistrations"))}
                  </div>
                  <div className="card-footer-text flex items-center justify-center gap-1">
                    Today partial
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      {/* Company Registration Section */}
      <div className="px-4 mb-10 mt-6">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <ChartColumnBig className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">
            Company Registration Analytics
          </h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Total Company Registrations Card */}
          <Card className="dashboard-card-main hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="double-card-title">
                <CardTitle className="card-header-text text-center">
                  Total Company Registrations
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {/* Main Total Count - Clickable */}
              <div
                className="card-count-text text-center p-3 cursor-pointer"
                onClick={() =>
                  handleTotalCompanyCardClick("totalCompanyRegistration")
                }
              >
                {formatNumber(getValue("totalCompanyRegistration"))}
              </div>
              {/* Completed and Partial sections as cards */}
              <div className="grid grid-cols-2 gap-4">
                {/* Completed Card */}
                <div
                  className="p-4 text-center cursor-pointer"
                  onClick={() => router.push("/onboardCompleteCompany")}
                >
                  <div className="text-lg font-semibold text-gray-700 mb-2">
                    Completed
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {formatNumber(getValue("totalCompanyRegistrationComplete"))}
                  </div>
                  <div className="card-footer-text justify-center">
                    Completed registrations
                  </div>
                </div>
                {/* Partial Card */}
                <div
                  className="p-4 text-center cursor-pointer"
                  onClick={() => router.push("/onboardIncompleteCompany")}
                >
                  <div className="text-lg font-semibold text-gray-700 mb-2">
                    Incomplete
                  </div>
                  <div className="text-2xl font-bold text-yellow-600 mb-2">
                    {formatNumber(getValue("companyPartialRegistrations"))}
                  </div>
                  <div className="card-footer-text justify-center">
                    Partial registrations
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Today Company Registrations Card */}
          <Card className="dashboard-card-main hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="double-card-title">
                <CardTitle className="card-header-text text-center">
                  Today Company Registrations
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {/* Main Today Total Count - Clickable */}
              <div
                className="card-count-text text-center p-3 cursor-pointer"
                onClick={() =>
                  handleTotalCompanyCardClick("todayCompanyRegistration")
                }
              >
                {formatNumber(getValue("todayCompanyRegistration"))}
              </div>
              {/* Today Completed and Partial sections as cards */}
              <div className="grid grid-cols-2 gap-4">
                {/* Today Completed Card */}
                <div
                  className="p-4 text-center cursor-pointer"
                  onClick={() =>
                    handleCompanyCardClick("todayCompanyRegistrationComplete")
                  }
                >
                  <div className="text-lg font-semibold text-gray-700 mb-2">
                    Completed
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {formatNumber(getValue("todayCompanyRegistrationComplete"))}
                  </div>
                  <div className="card-footer-text justify-center">
                    Today completed
                  </div>
                </div>
                {/* Today Partial Card */}
                <div
                  className="p-4 text-center cursor-pointer"
                  onClick={() =>
                    handleIncompleteCompanyCardClick(
                      "todayCompanyPartialRegistrations"
                    )
                  }
                >
                  <div className="text-lg font-semibold text-gray-700 mb-2">
                    Incomplete
                  </div>
                  <div className="text-2xl font-bold text-yellow-600 mb-2">
                    {formatNumber(getValue("todayCompanyPartialRegistrations"))}
                  </div>
                  <div className="card-footer-text justify-center">
                    Today partial
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Onboarding Section */}
      <div className="px-4 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <UserPlus className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Onboarding Metrics</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 text-center md:text-left">
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTalentCardClick("totalTalentOnboarding")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Talent Onboarding
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalTalentOnboarding"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Users className="h-3 w-3" />
                Total talent onboarded
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTalentCardClick("todayTalentOnboarding")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today&apos;s Talent Onboarding
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayTalentOnboarding"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Zap className="h-3 w-3" />
                Today&apos;s talent joins
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleCompanyCardClick("totalCompanyOnboarding")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Company Onboarding
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalCompanyOnboarding"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Building2 className="h-3 w-3" />
                Total Companies onboarded
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleCompanyCardClick("todayCompanyOnboarding")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today&apos;s Company Onboarding
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayCompanyOnboarding"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Zap className="h-3 w-3" />
                Today&apos;s company joins
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      {/* Verification Section */}
      <div className="px-4 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <CheckCircle className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Verification Status</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 text-center md:text-left">
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() =>
              handleTalentCardClick("totalTalentVerificationPending")
            }
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Talent Verification Pending
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalTalentVerificationPending"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <RefreshCw className="h-3 w-3" />
                Awaiting verification
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTalentCardClick("totalVerifiedTalent")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Verified Talents
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalVerifiedTalent"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Users className="h-3 w-3" />
                Completed verifications
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() =>
              handleCompanyCardClick("totalCompanyVerificationPending")
            }
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Company Verification Pending
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalCompanyVerificationPending"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Clock className="h-3 w-3" />
                In review process
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleCompanyCardClick("totalVerifiedCompany")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Verified Companies
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalVerifiedCompany"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Briefcase className="h-3 w-3" />
                Verified businesses
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Project Section */}
      <div className="px-4 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <FolderOpen className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Project Management</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 text-center md:text-left">
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleProjectsCardClick("totalCompletedProject")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Completed Projects
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalCompletedProject"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Target className="h-3 w-3" />
                Successfully delivered
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleProjectsCardClick("totalLiveProject")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Live Projects
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalLiveProject"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Activity className="h-3 w-3" />
                Currently active
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTeamsCardClick("totalTeams")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">Total Teams</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalTeams"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Briefcase className="h-3 w-3" />
                All teams
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTeamsCardClick("todayTeams")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today&apos;s Teams
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayTeams"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Zap className="h-3 w-3" />
                New teams created today
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Activity Section */}
      <div className="px-4 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Activity Metrics</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 text-center md:text-left">
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTalentCardClick("totalActiveTalent")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Active Talents
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalActiveTalent"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <CheckCircle className="h-3 w-3" />
                Currently active
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleCompanyCardClick("totalActiveCompany")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Active Companies
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalActiveCompany"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Briefcase className="h-3 w-3" />
                Actively hiring
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTalentCardClick("totalScreeningInterview")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Screening Interviews
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalScreeningInterview"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <PlayCircle className="h-3 w-3" />
                Interview sessions
              </div>
            </CardContent>
          </Card>
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTalentCardClick("todayScreeningInterview")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today&apos;s Screening Interviews
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayScreeningInterview"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <CheckCircle className="h-3 w-3" />
                Today scheduled interviews
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Assessment Section */}
      <div className="px-4 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Assessment History</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 text-center md:text-left">
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTalentCardClick("totalTalentMockTestCompleted")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Assessments
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalCompletedMockTest"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <CheckCircle className="h-3 w-3" />
                Total assessments completed
              </div>
            </CardContent>
          </Card>
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleTalentCardClick("todayTalentMockTestCompleted")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today&apos;s Assessments
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayCompletedMockTest"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Zap className="h-3 w-3" />
                Assessments completed today
              </div>
            </CardContent>
          </Card>
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() =>
              handleTalentCardClick("totalTalentMockTestCompleted")
            }
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Participants
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalTalentMockTestCompleted"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <CheckCircle className="h-3 w-3" />
                No of Talents who completed assessments
              </div>
            </CardContent>
          </Card>
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() =>
              handleTalentCardClick("todayTalentMockTestCompleted")
            }
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today&apos;s Participants
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayTalentMockTestCompleted"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Zap className="h-3 w-3" />
                No of Talents who completed assessments today
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Support & Leads Section */}
      <div className="px-4 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <HeadphonesIcon className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Support & Leads</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 text-center md:text-left">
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
                  Escalation Tickets Opened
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

          <Card className="dashboard-card-main">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">Total Leads</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalLeads"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <TrendingUp className="h-3 w-3" />
                Registrations completed
              </div>
            </CardContent>
          </Card>

          <Card className="dashboard-card-main">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Conversions
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalConversion"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <CheckCircle className="h-3 w-3" />
                Profile setup completed
              </div>
            </CardContent>
          </Card>

          <Card className="dashboard-card-main">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Today&apos;s Conversions
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("todayConversion"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <TrendingUp className="h-3 w-3" />
                Converted today
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Financial Section */}
      <div className="px-4 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <DollarSign className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Financial Overview</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 text-center md:text-left">
          <Card
            className="dashboard-card-main cursor-pointer"
            onClick={() => router.push("/payInTransactions")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">Total Pay In</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                ₹{formatNumber(getValue("totalPayIn"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <DollarSign className="h-3 w-3" />
                Total revenue
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer"
            onClick={() => router.push("/payOutTransactions")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Pay Out
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                ₹{formatNumber(getValue("totalPayOut"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <DollarSign className="h-3 w-3" />
                Total payouts
              </div>
            </CardContent>
          </Card>

          <Card className="dashboard-card-main">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Payment Request Amount
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                ₹{formatNumber(getValue("totalPaymentRequestAmount"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <ArrowUpRight className="h-3 w-3" />
                Total requested amount
              </div>
            </CardContent>
          </Card>

          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handlePaymentRequestCardClick("totalPaymentRequest")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Payment Requests
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalPaymentRequest"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Clock className="h-3 w-3" />
                Pending requests
              </div>
            </CardContent>
          </Card>

          <Card className="dashboard-card-main">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Refunded
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                ₹{formatNumber(getValue("totalRefunded"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <DollarSign className="h-3 w-3" />
                Refunded amount
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Today&apos;s Financial Activity */}
        <div className="mt-8">
          <div className="flex items-center mb-6">
            <div className="dashboard-header-icon">
              <Calendar className="h-4 w-4 text-white" />
            </div>
            <h4 className="text-lg font-semibold bg-gradient-to-r from-brand-600 to-brand-600 bg-clip-text text-transparent">
              Today&apos;s Financial Activity
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 text-center md:text-left">
            <Card
              className="dashboard-card-main cursor-pointer"
              onClick={() => handlePayInTransactionCardClick("todayTotalPayIn")}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center justify-center md:justify-start">
                  <CardTitle className="card-header-text">
                    Today&apos;s Pay In
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="card-count-text">
                  ₹{formatNumber(getValue("todayPayIn"))}
                </div>
                <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                  <Zap className="h-3 w-3" />
                  Revenue today
                </div>
              </CardContent>
            </Card>

            <Card
              className="dashboard-card-main cursor-pointer"
              onClick={() => handlePayOutTransactionCardClick("todayPayOut")}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center justify-center md:justify-start">
                  <CardTitle className="card-header-text">
                    Today&apos;s Pay Out
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="card-count-text">
                  ₹{formatNumber(getValue("todayPayOut"))}
                </div>
                <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                  <Zap className="h-3 w-3" />
                  Payouts today
                </div>
              </CardContent>
            </Card>

            <Card
              className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() =>
                handlePaymentRequestCardClick("todayPaymentRequest")
              }
            >
              <CardHeader className="pb-4">
                <div className="flex items-center justify-center md:justify-start">
                  <CardTitle className="card-header-text">
                    Today&apos;s Payment Requests
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="card-count-text">
                  {formatNumber(getValue("todayPaymentRequest"))}
                </div>
                <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                  <Zap className="h-3 w-3" />
                  Payment requests today
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
