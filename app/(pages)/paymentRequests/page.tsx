"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import { CreditCard, Landmark, Reply } from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { financeManagementApi } from "@/lib/services/financeManagementApi";
import { formatDateWithTime } from "@/lib/config/helperFunctions";
import ViewBankDetailsDialog from "@/components/paymentRequests/ViewBankDetailsDialog";
import RespondRequestDialog from "@/components/paymentRequests/RespondRequestDialog";
import { format } from "date-fns";
import DateRangePicker from "@/components/ui/date-range-picker";
import PaginationComponent from "@/components/ui/pagination-component";

interface Details {
  _id: string;
  hyiId: string;
}
interface User {
  _id: string;
  fullName: string;
  user: Details;
}

interface PaymentRequest {
  _id: string;
  userId: User;
  paymentRequestId: string;
  requestedAmount: number;
  timeStamp: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  transactionId: string;
  __v: number;
}

interface PaymentRequestsResponse {
  success: boolean;
  totalPages: number;
  currentPage: number;
  totalCount: number;
  data: PaymentRequest[];
}
interface FilterParams {
  paymentRequestId?: string;
  name?: string;
  hyiId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  startUpdatedDate?: string;
  endUpdatedDate?: string;
  clickable?: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export default function PaymentRequests() {
  const token = getCookie("token") || "";
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    paymentRequestId: "",
    name: "",
    hyiId: "",
    status: "",
    startDate: "",
    endDate: "",
    startUpdatedDate: "",
    endUpdatedDate: "",
    clickable: "",
  });
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [updatedDateRange, setUpdatedDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [openViewBankDetailsDialog, setOpenViewBankDetailsDialog] =
    useState(false);
  const [selectedTalentId, setSelectedTalentId] = useState<string>("");
  const [openRequestRespondDialog, setOpenRequestRespondDialog] =
    useState(false);
  const [selectedRequested, setSelectedRequestedId] = useState<string>("");
  const [selectedRequestStatus, setSelectedRequestStatus] =
    useState<string>("");

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "Payment Requests",
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const clickableParam = urlParams.get("clickable");
    if (clickableParam) {
      setFilters((prevFilters) => ({
        ...prevFilters,
        clickable: clickableParam,
      }));
      setCurrentPage(1);
    } else {
      // If no clickable parameter, fetch requests immediately
      fetchPaymentRequests();
    }
  }, []);

  useEffect(() => {
    if (
      filters.clickable ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      fetchPaymentRequests();
    }
  }, [currentPage, filters.clickable]);

  const getDynamicTitle = (clickable?: string): string => {
    if (!clickable) return "Payment Requests Overview";
    const words = clickable.replace(/([a-z])([A-Z])/g, "$1 $2"); // insert space before capital letters
    const capitalized = words
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    return `${capitalized} Overview`;
  };

  const handleFilterChange = (field: keyof FilterParams, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchPaymentRequests(1, filters); // Use current filters explicitly
  };

  const resetFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const originalClickable = urlParams.get("clickable") || "";
    const clearedFilters: FilterParams = {
      paymentRequestId: "",
      name: "",
      hyiId: "",
      status: "",
      startDate: "",
      endDate: "",
      startUpdatedDate: "",
      endUpdatedDate: "",
      clickable: originalClickable,
    };
    setDateRange({ from: undefined, to: undefined });
    setUpdatedDateRange({ from: undefined, to: undefined });
    setFilters(clearedFilters);
    setCurrentPage(1);
    fetchPaymentRequests(1, clearedFilters); // Use cleared filters explicitly
  };

  const fetchPaymentRequests = async (
    page: number = currentPage,
    customFilters?: FilterParams
  ): Promise<void> => {
    const activeFilters = customFilters ?? filters; // ✅ Ensure fallback to current filters
    setLoading(true);
    setError(null);
    try {
      const response: PaymentRequestsResponse =
        await financeManagementApi.getAllPaymentRequests(
          token,
          page,
          activeFilters
        );
      if (response.success && response.data) {
        setPaymentRequests(response.data);
        setTotalPages(response.totalPages);
        setTotalCount(response.totalCount);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Error fetching Payment Requests", error);
      setError("Failed to fetch Payment Requests");
    } finally {
      setLoading(false);
    }
  };

  const handleDateFilterChange = (range: DateRange) => {
    setDateRange(range);
    const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";
    const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";
    setFilters((prev) => ({
      ...prev,
      startDate: fromDate,
      endDate: fromDate === toDate ? "" : toDate,
    }));
  };

  const handleUpdatedDateFilterChange = (range: DateRange) => {
    setUpdatedDateRange(range);
    const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";
    const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";
    setFilters((prev) => ({
      ...prev,
      startUpdatedDate: fromDate,
      endUpdatedDate: fromDate === toDate ? "" : toDate,
    }));
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleRespondPaymentRequest = (requestId: string) => {
    const selectedRequest = paymentRequests.find(
      (req) => req._id === requestId
    );
    setSelectedRequestedId(requestId);
    setSelectedRequestStatus(selectedRequest?.status || "pending");
    setOpenRequestRespondDialog(true);
  };

  const handleViewBankDetails = (userId: string) => {
    setSelectedTalentId(userId);
    setOpenViewBankDetailsDialog(true);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const normalizedStatus = status.replace(/-/g, ""); // removes hyphens like "on-hold" -> "onhold"
    const statusConfig = {
      pending: {
        variant: "secondary" as const,
        color: "bg-yellow-100 text-yellow-800",
      },
      payed: {
        variant: "default" as const,
        color: "bg-lime-100 text-lime-800",
      },
      approved: {
        variant: "default" as const,
        color: "bg-green-100 text-green-800",
      },
      denied: {
        variant: "destructive" as const,
        color: "bg-red-100 text-red-800",
      },
      onhold: {
        variant: "secondary" as const,
        color: "bg-purple-100 text-purple-800",
      },
    };
    const config =
      statusConfig[normalizedStatus as keyof typeof statusConfig] ||
      statusConfig.pending;
    return (
      <Badge variant={config.variant} className={`capitalize ${config.color}`}>
        {status === "payed" ? "paid" : status}
      </Badge>
    );
  };

  const renderColumnHeaders = () => {
    return (
      <TableRow className="w-full bg-gray-100 font-semibold">
        <TableHead className="w-[5%] text-gray-500">S.NO</TableHead>
        <TableHead className="w-[15%] text-gray-500">Request ID</TableHead>
        <TableHead className="w-[15%] text-gray-500">User</TableHead>
        <TableHead className="w-[12%] text-gray-500">Amount</TableHead>
        <TableHead className="w-[13%] text-gray-500">Created Date</TableHead>
        <TableHead className="w-[15%] text-gray-500">Updated Date</TableHead>
        <TableHead className="w-[10%] text-gray-500">Status</TableHead>
        <TableHead className="w-[15%] text-gray-500">Action</TableHead>
      </TableRow>
    );
  };

  const renderTableRow = (request: PaymentRequest, index: number) => {
    const globalIndex = (currentPage - 1) * 10 + index + 1; // Assuming 10 items per page

    return (
      <TableRow className="items-center" key={request?._id}>
        <TableCell className="font-medium">{globalIndex}</TableCell>
        <TableCell>
          <div className="font-medium text-sm">
            {request?.paymentRequestId || "N/A"}
          </div>
        </TableCell>
        <TableCell>
          <div className="space-y-1">
            <div className="font-medium text-sm capitalize">
              {request?.userId?.fullName}
            </div>
            <div className="text-xs text-gray-500">
              ID: {request?.userId?.user?.hyiId}
            </div>
          </div>
        </TableCell>
        <TableCell>
          <div className="font-semibold">
            {formatAmount(request?.requestedAmount)}
          </div>
        </TableCell>
        <TableCell>
          <div>{formatDateWithTime(request?.timeStamp).date}</div>
          <div className="text-xs text-gray-500">
            {formatDateWithTime(request?.timeStamp).time}
          </div>
        </TableCell>
        <TableCell>
          <div>{formatDateWithTime(request?.updatedAt).date}</div>
          <div className="text-xs text-gray-500">
            {formatDateWithTime(request?.updatedAt).time}
          </div>
        </TableCell>
        <TableCell>
          <div className="space-y-1">
            {getStatusBadge(request?.status)}
            {(request?.status === "payed" ||
              request?.status === "approved") && (
              <div className="text-xs text-gray-600">
                Txn ID: {request?.transactionId}
              </div>
            )}
          </div>
        </TableCell>
        <TableCell>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => handleRespondPaymentRequest(request?._id)}
              className="gap-2"
            >
              <Reply className="h-4 w-4" />
              Respond
            </Button>
            <Button
              size="sm"
              onClick={() => handleViewBankDetails(request?.userId?.user?._id)}
              className="gap-2 bg-brand-50 border-brand-600 text-brand-600 hover:bg-brand-100 hover:text-brand-700"
              variant="outline"
            >
              <Landmark className="h-4 w-4" />
              Bank Details
            </Button>
          </div>
        </TableCell>
      </TableRow>
    );
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex justify-between p-4 pb-0">
        <div className="">
          <CardTitle className="text-brand-600">
            {getDynamicTitle(filters.clickable)}
          </CardTitle>
          <CardDescription className="mt-2">
            Manage and monitor all payment requests from users across the
            platform, including pending approvals and transaction history.
          </CardDescription>
        </div>
      </div>
      {/* Filters */}
      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Advanced Filters</CardTitle>
              <CardDescription className="mt-2">
                Filter payment requests by various criteria to find exactly what
                you are looking for. Use filters to narrow down your search
                results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-4 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Request ID</Label>
                    <Input
                      placeholder="Enter request ID"
                      value={filters.paymentRequestId || ""}
                      onChange={(e) =>
                        handleFilterChange("paymentRequestId", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Talent ID</Label>
                    <Input
                      placeholder="Enter HYI ID"
                      value={filters.hyiId || ""}
                      onChange={(e) =>
                        handleFilterChange("hyiId", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">User Name</Label>
                    <Input
                      placeholder="Enter user name"
                      value={filters.name || ""}
                      onChange={(e) =>
                        handleFilterChange("name", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Status</Label>
                    <Select
                      value={filters.status || ""}
                      onValueChange={(value) =>
                        handleFilterChange("status", value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="payed">Paid</SelectItem>
                        <SelectItem value="on-hold">On Hold</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="denied">Denied</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col">
                    <DateRangePicker
                      value={dateRange}
                      onChange={handleDateFilterChange}
                      label="Created Date Range"
                      placeholder="Pick a date range"
                    />
                  </div>
                  <div className="flex flex-col">
                    <DateRangePicker
                      value={updatedDateRange}
                      onChange={handleUpdatedDateFilterChange}
                      label="Updated Date Range"
                      placeholder="Pick a date range"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 self-end">
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    Reset
                  </Button>
                  <Button onClick={applyFilters} size="sm">
                    Apply
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
      {/* Payment Requests Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">
              Payment Requests List
            </CardTitle>
            <CardDescription className="mt-2">
              Showing {paymentRequests.length} of {totalCount} payment requests
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <CreditCard className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading Payment Requests...
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              {error}
            </div>
          ) : (
            <>
              <Table className="p-4">
                <TableHeader>{renderColumnHeaders()}</TableHeader>
                <TableBody>
                  {paymentRequests.length > 0 ? (
                    paymentRequests.map((request, index) =>
                      renderTableRow(request, index)
                    )
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <CreditCard className="h-8 w-8 text-gray-400" />
                          <span>No payment requests found</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <PaginationComponent
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                totalItems={totalCount}
                itemsPerPage={10}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
      <ViewBankDetailsDialog
        open={openViewBankDetailsDialog}
        onClose={() => setOpenViewBankDetailsDialog(false)}
        selectedTalentId={selectedTalentId}
      />
      <RespondRequestDialog
        open={openRequestRespondDialog}
        onClose={() => setOpenRequestRespondDialog(false)}
        selectedRequested={selectedRequested}
        fetchPaymentRequests={fetchPaymentRequests}
        currentPage={currentPage}
        currentStatus={selectedRequestStatus}
      />
    </>
  );
}
