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
import { Label } from "@radix-ui/react-dropdown-menu";
import Crumbs from "@/components/crumbs";
import {
  Trash2,
  Columns3,
  FolderOpen,
  Users,
  UserCheck,
  UserX,
  UsersRound,
  History,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getCookie } from "@/lib/cookies";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { teamsApi } from "@/lib/services/teamsApi";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import {
  formatDateWithTime,
  truncateText,
  TEAMS_DEFAULT_COLUMNS,
} from "@/lib/config/helperFunctions";
import { Badge } from "@/components/ui/badge";
import AssignRmDialog from "@/components/teams/AssignRmDialog";
import PaginationComponent from "@/components/ui/pagination-component";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import RMHistoryDialog from "@/components/teams/RMHistoryDialog";
import FilterTeamsCard, {
  FilterParams,
} from "@/components/teams/FilterTeamsCard";

interface RelationshipManager {
  _id: string;
  name: string;
}
interface Teams {
  _id?: string;
  teamId?: string;
  teamName?: string;
  companyName?: string;
  relationshipManagerAssigned?: boolean;
  relationshipManagers?: RelationshipManager[];
  teamMembers?: string[];
  createdAt: string;
}
interface Column {
  id: string;
  title: string;
  visible: boolean;
  width: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}
interface RMHistoryItem {
  _id: string;
  team: {
    _id: string;
    name: string;
  };
  rm: {
    _id: string;
    firstName: string;
    lastName: string;
    hyiId: string;
    email: string;
  };
  reason: string;
  status: "assigned" | "unassigned";
  createdAt: string;
}

export default function Teams() {
  const token = getCookie("token") || "";
  const [teams, setTeams] = useState<Teams[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    teamName: "",
    teamId: "",
    companyName: "",
    createdFrom: "",
    createdTo: "",
    clickable: "",
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [openAssignRmDialog, setOpenAssignRmDialog] = useState(false);
  const [openUnassignDialog, setOpenUnassignDialog] = useState(false);
  const [columns, setColumns] = useState<Column[]>(TEAMS_DEFAULT_COLUMNS);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [reason, setReason] = useState("");
  const [openHistoryDialog, setOpenHistoryDialog] = useState(false);
  const [historyData, setHistoryData] = useState<RMHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedTeamName, setSelectedTeamName] = useState("");
  const isResettingRef = useRef(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "Teams List",
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const clickableParam = urlParams.get("clickable");

    if (clickableParam) {
      setFilters((prev) => ({ ...prev, clickable: clickableParam }));
      setCurrentPage(1);
      fetchTeams(1, { ...filters, clickable: clickableParam });
    } else {
      fetchTeams(1);
    }
  }, []);

  useEffect(() => {
    if (
      currentPage > 1 ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      fetchTeams(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (isResettingRef.current) {
      fetchTeams(1);
      isResettingRef.current = false;
    }
  }, [filters]);

  const handleFilterChange = (field: keyof FilterParams, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateFilterChange = (range: DateRange) => {
    setDateRange(range);
    const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";
    const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";
    setFilters((prev) => ({
      ...prev,
      createdFrom: fromDate,
      createdTo: fromDate === toDate ? "" : toDate,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchTeams(1);
  };

  const resetFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const originalClickable = urlParams.get("clickable") || "";
    isResettingRef.current = true;
    setFilters({
      teamName: "",
      teamId: "",
      companyName: "",
      createdFrom: "",
      createdTo: "",
      clickable: originalClickable,
    });
    setDateRange({ from: undefined, to: undefined });
    setCurrentPage(1);
    fetchTeams(1);
  };

  const toggleColumnVisibility = (columnId: string) => {
    setColumns((prevColumns) =>
      prevColumns.map((column) =>
        column.id === columnId
          ? { ...column, visible: !column.visible }
          : column
      )
    );
  };

  const toggleSelectAll = () => {
    const allVisible = columns.every((col) => col.visible);
    setColumns((prevColumns) =>
      prevColumns.map((column) => ({ ...column, visible: !allVisible }))
    );
  };

  const resetColumnVisibility = () => {
    setColumns((prevColumns) =>
      prevColumns.map((column) => ({ ...column, visible: true }))
    );
  };

  const fetchTeams = async (
    page: number,
    customFilters?: FilterParams
  ): Promise<void> => {
    setLoading(true);
    try {
      const filtersToUse = customFilters || filters;
      const response = await teamsApi.getAllTeams(token, page, filtersToUse);
      if (response && response.data) {
        setTeams(response.data);
        setTotalPages(response.pagination.totalPages || 1);
        setCurrentPage(response.pagination.page || 1);
        setTotal(response.pagination.total || 0);
      } else {
        setError("No teams data found");
      }
    } catch (error) {
      console.error("Error fetching teams", error);
      setError("Failed to fetch teams");
    } finally {
      setLoading(false);
    }
  };

  const fetchRMHistory = async (teamId: string) => {
    setHistoryLoading(true);
    try {
      const response = await teamsApi.getTeamRMAssignHiostory(teamId);
      if (response && response.data) {
        setHistoryData(response.data);
      } else {
        setHistoryData([]);
      }
    } catch (error) {
      console.error("Error fetching RM history:", error);
      setHistoryData([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleAssignRM = (teamId?: string) => {
    if (!teamId) return;
    setSelectedTeamId(teamId);
    setOpenAssignRmDialog(true);
  };

  const handleUnassignRM = async (teamId?: string) => {
    if (!teamId) return;
    try {
      const team = teams.find((t) => t._id === teamId);
      if (team?.relationshipManagers && team.relationshipManagers.length > 0) {
        const relationshipManagerIds = team.relationshipManagers.map(
          (rm) => rm._id
        );
        await teamsApi.unassignRM({
          teamId,
          relationshipManagerIds,
          reason: reason.trim(),
        });
        fetchTeams(currentPage);
        setOpenUnassignDialog(false);
        setSelectedTeamId("");
        setReason("");
      }
    } catch (error) {
      console.error("Error unassigning RM:", error);
    }
  };

  const handleViewHistory = async (teamId: string, teamName: string) => {
    setSelectedTeamId(teamId);
    setSelectedTeamName(teamName);
    setOpenHistoryDialog(true);
    await fetchRMHistory(teamId);
  };

  const renderColumnHeaders = () => {
    return (
      <TableRow className="w-full">
        {columns.map(
          (column) =>
            column.visible && (
              <TableHead
                key={column.id}
                className={`${column.width} text-gray-500 bg-gray-100 font-semibold`}
              >
                {column.title}
              </TableHead>
            )
        )}
      </TableRow>
    );
  };

  const renderTableRow = (team: Teams, index: number) => {
    const sno = (currentPage - 1) * 20 + index + 1;

    return (
      <TableRow className="items-center" key={team._id || index}>
        {columns.find((col) => col.id === "sno")?.visible && (
          <TableCell className="font-medium text-center">{sno}</TableCell>
        )}
        {columns.find((col) => col.id === "teamId")?.visible && (
          <TableCell className="font-medium">{team.teamId || "N/A"}</TableCell>
        )}
        {columns.find((col) => col.id === "teamName")?.visible && (
          <TableCell>
            <div className="font-medium text-sm capitalize">
              {truncateText(team.teamName, 20) || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "companyName")?.visible && (
          <TableCell>
            <div className="font-medium text-sm capitalize">
              {truncateText(team.companyName, 20) || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "memberCount")?.visible && (
          <TableCell>
            <div className="flex justify-center items-center gap-1 text-sm">
              <Users className="h-4 w-4" />
              {team.teamMembers?.length || 0}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "teamMembers")?.visible && (
          <TableCell>
            <div className="font-medium text-sm">
              {team.teamMembers && team.teamMembers.length > 0 ? (
                <div className="flex flex-wrap gap-1 max-w-[250px]">
                  {team.teamMembers.slice(0, 2).map((member, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
                    >
                      {member}
                    </Badge>
                  ))}
                  {team.teamMembers.length > 2 && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="link"
                          className="text-xs text-gray-500 hover:text-blue-600 p-0 h-auto hover:underline"
                        >
                          +{team.teamMembers.length - 2} more
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-2">
                        <div className="flex flex-wrap gap-1 max-w-[250px]">
                          {team.teamMembers.map((member, idx) => (
                            <Badge
                              key={idx}
                              variant="secondary"
                              className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
                            >
                              {member}
                            </Badge>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              ) : (
                "No members"
              )}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "manager")?.visible && (
          <TableCell>
            <div className="flex flex-col items-start gap-1">
              <div className="flex items-center gap-1">
                {team.relationshipManagerAssigned ? (
                  <UserCheck className="h-4 w-4 text-green-600" />
                ) : (
                  <UserX className="h-4 w-4 text-red-400" />
                )}
                <span className="text-sm">
                  {team.relationshipManagers?.length
                    ? team.relationshipManagers.map((rm) => rm.name).join(", ")
                    : "Not Assigned"}
                </span>
              </div>
              <button
                onClick={() =>
                  handleViewHistory(team._id || "", team.teamName || "")
                }
                className={cn(
                  "flex items-center gap-1 px-0 underline-offset-2",
                  !team._id
                    ? "text-gray-400 cursor-not-allowed"
                    : "hover:text-blue-600 hover:underline text-gray-600"
                )}
                title="View RM Assignment History"
                disabled={!team._id}
              >
                <History className="h-3 w-3 text-brand-600" />
                View History
              </button>
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "created")?.visible && (
          <TableCell>
            <div>{formatDateWithTime(team.createdAt).date}</div>
            <div className="text-xs text-gray-500">
              {formatDateWithTime(team.createdAt).time}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "action")?.visible && (
          <TableCell>
            <div className="flex gap-1">
              <Button
                onClick={() => {
                  if (team.relationshipManagerAssigned) {
                    setSelectedTeamId(team._id || "");
                    setOpenUnassignDialog(true);
                  } else {
                    handleAssignRM(team._id);
                  }
                }}
                className={`mx-1 rounded-xl px-2 py-2 ${
                  !team.relationshipManagerAssigned
                    ? ""
                    : "bg-red-600 hover:bg-red-700"
                }`}
                size="icon"
                variant="ghost"
              >
                {team.relationshipManagerAssigned ? (
                  <UserX className="h-4 w-4 text-white" />
                ) : (
                  <UserCheck className="h-4 w-4 text-white" />
                )}
              </Button>
              <Button
                //onClick={() => handleDelete(team._id)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
                disabled
              >
                <Trash2 className="h-4 w-4 text-white" />
              </Button>
            </div>
          </TableCell>
        )}
      </TableRow>
    );
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex justify-between p-4 pb-0">
        <div className="">
          <CardTitle className="text-brand-600">Teams Overview</CardTitle>
          <CardDescription className="mt-2">
            Gain insights into team structures, roles, and performance to
            enhance collaboration and drive project success.
          </CardDescription>
        </div>
      </div>
      <FilterTeamsCard
        filters={filters}
        dateRange={dateRange}
        onFilterChange={handleFilterChange}
        onDateFilterChange={handleDateFilterChange}
        onFilterCollapsedChange={setFilterCollapsed}
        onResetFilters={resetFilters}
        onApplyFilters={applyFilters}
        filterCollapsed={filterCollapsed}
      />
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="w-full">
            <CardTitle className="text-brand-600">Teams List</CardTitle>
            <CardDescription className="mt-2">
              Showing {teams.length} teams of {total} total entries | Page{" "}
              {currentPage} of {totalPages}
            </CardDescription>
          </div>
          <div className="w-full sm:w-auto flex justify-start sm:justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-xl w-full sm:w-auto sm:ml-auto"
                >
                  <Columns3 className="h-4 w-4" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                  checked={columns.every((col) => col.visible)}
                  onCheckedChange={() => toggleSelectAll()}
                  onSelect={(e) => e.preventDefault()}
                >
                  {columns.every((col) => col.visible)
                    ? "Deselect All"
                    : "Select All"}
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                {columns.map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.visible}
                    onCheckedChange={() => toggleColumnVisibility(column.id)}
                    onSelect={(e) => e.preventDefault()}
                  >
                    {column.title}
                  </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuSeparator />
                <div className="flex justify-center p-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetColumnVisibility}
                    className="w-full"
                  >
                    Reset
                  </Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <UsersRound className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading teams...
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              {error}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table className="p-4">
                  <TableHeader>{renderColumnHeaders()}</TableHeader>
                  <TableBody>
                    {teams.length > 0 ? (
                      teams.map((team, index) => renderTableRow(team, index))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={columns.filter((col) => col.visible).length}
                          className="text-center py-10"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <FolderOpen className="h-8 w-8 text-gray-400" />
                            <span>No team records found</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <PaginationComponent
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                totalItems={total}
                itemsPerPage={20}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
      {/* RM History Dialog */}
      <RMHistoryDialog
        open={openHistoryDialog}
        onClose={() => setOpenHistoryDialog(false)}
        selectedTeamName={selectedTeamName}
        historyData={historyData}
        historyLoading={historyLoading}
      />
      <AssignRmDialog
        open={openAssignRmDialog}
        onClose={() => setOpenAssignRmDialog(false)}
        fetchTeams={fetchTeams}
        selectedTeamId={selectedTeamId}
        setSelectedTeamId={setSelectedTeamId}
        currentPage={currentPage}
      />
      {/*Un Assign RM dialog */}
      <AlertDialog
        open={openUnassignDialog}
        onOpenChange={setOpenUnassignDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unassign Relationship Manager</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unassign the relationship manager from
              this team? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="mt-2">
            <Label className="text-sm font-medium mb-1">
              Reason for unassigning
            </Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full border rounded-md px-3 py-2 text-sm"
              placeholder="Enter reason..."
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleUnassignRM(selectedTeamId)}
              className="gap-1 text-white bg-red-600 hover:bg-red-600"
            >
              Yes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
