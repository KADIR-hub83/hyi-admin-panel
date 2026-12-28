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
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import { CreditCard, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { financeManagementApi } from "@/lib/services/financeManagementApi";
import { formatDateWithTime, truncateText } from "@/lib/config/helperFunctions";
import { format } from "date-fns";
import DateRangePicker from "@/components/ui/date-range-picker";
import PaginationComponent from "@/components/ui/pagination-component";

interface PayOutTransaction {
  fullName: string;
  hyiId: string;
  paymentRequestId: string;
  requestedAmount: number;
  status: string;
  transactionId: string;
  statusFeedback: string;
  createdAt: string;
}

interface PayOutTransactionsResponse {
  success: boolean;
  total: number;
  page: number;
  currentCount: number;
  totalPages: number;
  data: PayOutTransaction[];
}

interface PayOutFilters {
  fullName?: string;
  hyiId?: string;
  startDate?: string;
  endDate?: string;
  clickable?: string;
  paymentRequestId?: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export default function PayOutTransactions() {
  const token = getCookie("token") || "";
  const [payOutTransactions, setPayOutTransactions] = useState<
    PayOutTransaction[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentCount, setCurrentCount] = useState<number>(0);
  const [filters, setFilters] = useState<PayOutFilters>({
    fullName: "",
    hyiId: "",
    startDate: "",
    endDate: "",
    clickable: "",
    paymentRequestId: "",
  });
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "PayOut Transactions",
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const clickableParam = urlParams.get("clickable") || "";
    const initialFilters: PayOutFilters = {
      ...filters,
      clickable: clickableParam,
    };
    setFilters(initialFilters);
    setCurrentPage(1);
    fetchPayOutTransactions(1, initialFilters);
  }, []);

  useEffect(() => {
    if (
      currentPage > 1 ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      // Only fetch if not the initial page (to avoid duplicate call)
      fetchPayOutTransactions(currentPage, filters);
    }
  }, [currentPage]);

  const getDynamicTitle = (clickable?: string): string => {
    if (!clickable) return "PayOut Transactions Overview";
    const words = clickable.replace(/([a-z])([A-Z])/g, "$1 $2");
    const capitalized = words
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    return `${capitalized} Overview`;
  };

  const handleFilterChange = (field: keyof PayOutFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchPayOutTransactions(1, filters); // Pass filters directly
  };

  const resetFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const originalClickable = urlParams.get("clickable") || "";
    const clearedFilters: PayOutFilters = {
      fullName: "",
      hyiId: "",
      startDate: "",
      endDate: "",
      clickable: originalClickable,
      paymentRequestId: "",
    };
    setDateRange({ from: undefined, to: undefined });
    setFilters(clearedFilters);
    setCurrentPage(1);
    fetchPayOutTransactions(1, clearedFilters); // Pass cleared filters directly
  };

  const fetchPayOutTransactions = async (
    page: number = currentPage,
    customFilters?: PayOutFilters
  ): Promise<void> => {
    const activeFilters = customFilters ?? filters; // Use passed filters or fallback to current state
    setLoading(true);
    setError(null);
    try {
      const response: PayOutTransactionsResponse =
        await financeManagementApi.getAllPayOutTransactions(
          token,
          page,
          activeFilters
        );
      if (response.success && response.data) {
        setPayOutTransactions(response.data);
        setTotalPages(response.totalPages);
        setTotalCount(response.total);
        setCurrentCount(response.currentCount);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Error fetching PayOut Transactions", error);
      setError("Failed to fetch PayOut Transactions");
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

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const formatAmount = (amount?: number) => {
    if (!amount && amount !== 0) return "N/A"; // Handles null, undefined, or missing
    if (isNaN(amount)) return "N/A"; // Handles NaN
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: {
        variant: "secondary" as const,
        color: "bg-yellow-100 text-yellow-800",
      },
      payed: {
        variant: "default" as const,
        color: "bg-green-100 text-green-800",
      },
      rejected: {
        variant: "destructive" as const,
        color: "bg-red-100 text-red-800",
      },
      processing: {
        variant: "secondary" as const,
        color: "bg-blue-100 text-blue-800",
      },
    };
    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <Badge
        variant={config.variant}
        className={`capitalize ${config.color} w-20 justify-center`}
      >
        {status === "payed" ? "paid" : status}
      </Badge>
    );
  };

  const renderStatusFeedback = (feedback: string) => {
    if (!feedback || feedback.trim() === "") {
      return <span className="text-gray-800 font-medium">N/A</span>;
    }

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-2 cursor-pointer">
              <MessageSquare className="h-4 w-4" />
              <span className="text-sm">View Feedback</span>
            </div>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <p className="text-sm">{feedback}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  const renderColumnHeaders = () => {
    return (
      <TableRow className="w-full bg-gray-100 font-semibold">
        <TableHead className="w-[5%] text-gray-500">S.NO</TableHead>
        <TableHead className="w-[10%] text-gray-500">HYI ID</TableHead>
        <TableHead className="w-[15%] text-gray-500">Talent Name</TableHead>
        <TableHead className="w-[12%] text-gray-500">
          Payment Request ID
        </TableHead>
        <TableHead className="w-[10%] text-gray-500">Amount</TableHead>
        <TableHead className="w-[12%] text-gray-500">Transaction ID</TableHead>
        <TableHead className="w-[12%] text-gray-500">Created Date</TableHead>
        <TableHead className="w-[10%] text-gray-500">Status</TableHead>
        <TableHead className="w-[14%] text-gray-500">Status Feedback</TableHead>
      </TableRow>
    );
  };

  const renderTableRow = (transaction: PayOutTransaction, index: number) => {
    const globalIndex = (currentPage - 1) * currentCount + index + 1;

    return (
      <TableRow
        className="items-center"
        key={`${transaction.paymentRequestId}-${index}`}
      >
        <TableCell className="font-medium">{globalIndex}</TableCell>
        <TableCell>
          <div className="font-medium text-sm">
            {transaction.hyiId || "N/A"}
          </div>
        </TableCell>
        <TableCell>
          <div className="font-medium text-sm capitalize">
            {truncateText(transaction.fullName, 25) || "N/A"}
          </div>
        </TableCell>
        <TableCell>
          <div className="font-medium text-sm">
            {transaction.paymentRequestId || "N/A"}
          </div>
        </TableCell>
        <TableCell>
          <div className="font-semibold">
            {formatAmount(transaction.requestedAmount)}
          </div>
        </TableCell>
        <TableCell>
          <div className="font-medium text-sm">
            {transaction.transactionId || "N/A"}
          </div>
        </TableCell>
        <TableCell>
          <div>{formatDateWithTime(transaction.createdAt).date}</div>
          <div className="text-xs text-gray-500">
            {formatDateWithTime(transaction.createdAt).time}
          </div>
        </TableCell>
        <TableCell>{getStatusBadge(transaction.status)}</TableCell>
        <TableCell>
          {renderStatusFeedback(transaction.statusFeedback)}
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
            Manage and monitor all PayOut transactions across the platform,
            including payment statuses and talent payouts.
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
                Filter PayOut transactions by various criteria to find exactly
                what you are looking for. Use filters to narrow down your search
                results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-4 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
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
                    <Label className="text-sm mb-1">Talent Name</Label>
                    <Input
                      placeholder="Enter talent name"
                      value={filters.fullName || ""}
                      onChange={(e) =>
                        handleFilterChange("fullName", e.target.value)
                      }
                    />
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
                    <Label className="text-sm mb-1">Payment Request ID</Label>
                    <Input
                      placeholder="Enter payment request ID"
                      value={filters.paymentRequestId || ""}
                      onChange={(e) =>
                        handleFilterChange("paymentRequestId", e.target.value)
                      }
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 self-end">
                  <Button variant="outline" onClick={resetFilters}>
                    Reset
                  </Button>
                  <Button onClick={applyFilters}>Apply</Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      {/* PayOut Transactions Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">
              PayOut Transactions List
            </CardTitle>
            <CardDescription className="mt-2">
              Showing {payOutTransactions.length} of {totalCount} PayOut
              transactions
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <CreditCard className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading PayOut Transactions...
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
                  {payOutTransactions.length > 0 ? (
                    payOutTransactions.map((transaction, index) =>
                      renderTableRow(transaction, index)
                    )
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <CreditCard className="h-8 w-8 text-gray-400" />
                          <span>No PayOut transactions found</span>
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
                itemsPerPage={currentCount}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}
