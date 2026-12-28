"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { dashboardApi } from "@/lib/services/dashboardApi";
import { Clock, DollarSign, Zap, ArrowUpRight } from "lucide-react";
import DashboardHeader from "@/components/main/dashboardHeader";
import { talentApi } from "@/lib/services/talentApi";

interface DashboardData {
  totalRefunded: number;
  totalPayIn: number;
  todayPayIn: number;
  totalPayOut: number;
  todayPayOut: number;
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
      userType !== "finance" &&
      userType !== "admin" &&
      userType !== "super admin"
    ) {
      setLoading(false);
      return;
    }
    const fetchDashboardData = async (): Promise<void> => {
      try {
        setLoading(true);
        const response = await dashboardApi.getAllFinanceDashboardData(token);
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
          breadcrumbs={[{ label: "Dashboard", href: "/financeDashboard" }]}
        />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        </div>
      </>
    );
  }

  if (
    userType &&
    userType !== "finance" &&
    userType !== "admin" &&
    userType !== "super admin"
  ) {
    return (
      <>
        <DashboardHeader
          breadcrumbs={[{ label: "Dashboard", href: "/financeDashboard" }]}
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
          breadcrumbs={[{ label: "Dashboard", href: "/financeDashboard" }]}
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
        breadcrumbs={[{ label: "Dashboard", href: "/financeDashboard" }]}
      />

      {/* Financial Section */}
      <div className="px-4 mt-6 mb-10">
        <div className="flex items-center mb-8">
          <div className="dashboard-header-icon">
            <DollarSign className="h-5 w-5 text-white" />
          </div>
          <h3 className="dashboard-header-text">Financial Overview</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-center md:text-left">
          {/* Total Pay In */}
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

          {/* Today's Pay In */}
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

          {/* Total Pay Out */}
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

          {/* Today's Pay Out */}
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

          {/* Total Payment Requests */}
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handlePaymentRequestCardClick("totalPaymentRequest")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-center md:justify-start">
                <CardTitle className="card-header-text">
                  Total Payment Requests
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="card-count-text">
                {formatNumber(getValue("totalPaymentRequest"))}
              </div>
              <div className="card-footer-text flex items-center justify-center md:justify-start gap-1">
                <Clock className="h-3 w-3" />
                Pending payment requests
              </div>
            </CardContent>
          </Card>

          {/* Today's Payment Requests */}
          <Card
            className="dashboard-card-main cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handlePaymentRequestCardClick("todayPaymentRequest")}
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

          {/* Total Payment Request Amount */}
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

          {/* Total Refunded */}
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
      </div>
    </>
  );
}
