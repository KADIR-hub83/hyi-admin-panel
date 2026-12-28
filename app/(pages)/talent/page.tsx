// "use client";

// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   Card,
//   CardHeader,
//   CardTitle,
//   CardDescription,
//   CardContent,
// } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import Crumbs from "@/components/crumbs";
// import {
//   Eye,
//   MessageCircle,
//   Trash2,
//   Logs,
//   Columns3,
//   Check,
//   X,
//   Phone,
//   Pencil,
//   User,
//   Share2,
//   Download,
// } from "lucide-react";
// import { JSX, useEffect, useRef, useState } from "react";
// import { useRouter } from "next/navigation";
// import FeedBackDialog from "@/components/talent/FeedBackDialog";
// import ViewProfileDialog from "@/components/talent/ViewProfileDialog";
// import DeleteTalentDialog from "@/components/talent/DeleteTalentDialog";
// import FeedBackListDialog from "@/components/talent/FeedBackListDialog";
// import WalletHistoryDialog from "@/components/talent/WalletHistoryDialog";
// import TaskHistoryDialog from "@/components/talent/TaskHistoryDialog";
// import ProjectHistoryDialog from "@/components/talent/ProjectHistoryDialog";
// import AssessmentHistoryDialog from "@/components/talent/AssessmentHistoryDialog";
// import TeamHistoryDialog from "@/components/talent/TeamHistoryDialog";
// import { getCookie } from "@/lib/cookies";
// import {
//   DropdownMenu,
//   DropdownMenuCheckboxItem,
//   DropdownMenuContent,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { format } from "date-fns";
// import { cn } from "@/lib/utils";
// import { talentApi } from "@/lib/services/talentApi";
// import {
//   formatDate,
//   truncateText,
//   extractBrowserInfo,
//   formatDateWithTime,
//   getStatusStyles,
//   TOTAL_TALENT_DEFAULT_COLUMNS,
//   opStatus,
// } from "@/lib/config/helperFunctions";
// import InternationalDetailsDialog from "@/components/talent/InternationalDetailsDialog";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { Badge } from "@/components/ui/badge";
// import FilterTotalTalentsCard, {
//   FilterParams,
// } from "@/components/talent/FilterTotalTalentsCard";
// import PaginationComponent from "@/components/ui/pagination-component";
// import {
//   SalaryInfo,
//   Experience,
//   Preference,
// } from "@/components/talent/types/talent.types";
// import { Checkbox } from "@/components/ui/checkbox";

// interface TechnicalSkill {
//   skill?: string;
//   experience?: string | number;
//   exp?: string | number;
//   _id?: string;
// }

// interface TotalTalent {
//   _id: string;
//   user: string;
//   firstName: string;
//   lastName: string;
//   fullName?: string;
//   phoneNumber?: string;
//   email: string;
//   hyiId?: string;
//   walletBalance: number;
//   followupDate: string;
//   country?: string;
//   registedAt?: string;
//   createdAt: string;
//   updatedAt?: string;
//   city?: string;
//   talentOpStatus: string;
//   preference?: Preference;
// technicalSkills?: Array<string | TechnicalSkill>;
//   latestDesignation?: string;
//   overAllExperience?: number;
//   experience?: Experience[];
//   dateOfBirth?: string;
//   gender?: string;
//   talentScreeningInterview?: boolean;
//   deviceInfo?: string;
//   aadharCardNumberVerified?: boolean;
//   panCardVerified?: boolean;
//   phoneNumberVerify?: boolean;
//   internationalIdVerified?: boolean;
//   assessmentTaken?: boolean;
//   talentRating?: number;
//   profilePicture?: string | null;
//   isDelete?: boolean;
//   taskCount?: number;
//   projectCount?: number;
//   teamCount?: number;
//   isOtpVerified: string | boolean;
//   talentFormIndex: number;
//   resume?: string;
// }

// interface DateRange {
//   from: Date | undefined;
//   to: Date | undefined;
// }

// interface Column {
//   id: string;
//   title: string;
//   visible: boolean;
//   width: string;
// }

// const DEFAULT_COLUMNS: Column[] = TOTAL_TALENT_DEFAULT_COLUMNS;

// const COLUMNS_STORAGE_KEY = "total_talent_column_preferences";

// const isLocalStorageAvailable = () => {
//   try {
//     return typeof window !== "undefined" && window.localStorage;
//   } catch (error) {
//     console.log(error);
//     return false;
//   }
// };

// const saveColumnsToStorage = (columns: Column[]) => {
//   if (!isLocalStorageAvailable()) return;
//   try {
//     const columnVisibility = columns.reduce((acc, column) => {
//       acc[column.id] = column.visible;
//       return acc;
//     }, {} as Record<string, boolean>);
//     localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(columnVisibility));
//   } catch (error) {
//     console.error("Error saving columns to localStorage:", error);
//   }
// };

// const loadColumnsFromStorage = (): Column[] => {
//   if (!isLocalStorageAvailable()) {
//     return DEFAULT_COLUMNS;
//   }
//   try {
//     const stored = localStorage.getItem(COLUMNS_STORAGE_KEY);
//     if (stored) {
//       const columnVisibility = JSON.parse(stored) as Record<string, boolean>;
//       return DEFAULT_COLUMNS.map((column) => ({
//         ...column,
//         visible:
//           columnVisibility[column.id] !== undefined
//             ? columnVisibility[column.id]
//             : column.visible,
//       }));
//     }
//   } catch (error) {
//     console.error("Error loading columns from localStorage:", error);
//   }
//   return DEFAULT_COLUMNS;
// };

// export default function TotalTalents() {
//   const router = useRouter();
//   const token = getCookie("token") || "";
//   const [open, setOpen] = useState(false);
//   const [selectedCandidateId, setSelectedCandidateId] = useState<string>("");
//   const [selectedTalents, setSelectedTalents] = useState<string[]>([]);
//   const [openViewProfileDialog, setOpenViewProfileDialog] = useState(false);
//   const [openDeleteTalentDialog, setOpenDeleteTalentDialog] = useState(false);
//   const [openFeedbackListDialog, setOpenFeedbackListDialog] = useState(false);
//   const [openWalletHistoryDialog, setOpenWalletHistoryDialog] = useState(false);
//   const [walletHistoryData, setWalletHistoryData] = useState([]);
//   const [loadingWalletHistory, setLoadingWalletHistory] = useState(false);
//   const [loadingTaskHistory, setLoadingTaskHistory] = useState(false);
//   const [openTaskHistoryDialog, setOpenTaskHistoryDialog] = useState(false);
//   const [taskHistoryData, setTaskHistoryData] = useState([]);
//   const [loadingProjectHistory, setLoadingProjectHistory] = useState(false);
//   const [openProjectHistoryDialog, setOpenProjectHistoryDialog] =
//     useState(false);
//   const [projectHistoryData, setProjectHistoryData] = useState([]);
//   const [loadingAssessmentHistory, setLoadingAssessmentHistory] =
//     useState(false);
//   const [openAssessmentHistoryDialog, setOpenAssessmentHistoryDialog] =
//     useState(false);
//   const [assessmentHistoryData, setAssessmentHistoryData] = useState([]);
//   const [loadingTeamHistory, setLoadingTeamHistory] = useState(false);
//   const [openTeamHistoryDialog, setOpenTeamHistoryDialog] = useState(false);
//   const [teamHistoryData, setTeamHistoryData] = useState([]);
//   const [loadingInternationalDetails, setLoadingInternationalDetails] =
//     useState(false);
//   const [openInternationalDetails, setOpenInternationalDetails] =
//     useState(false);
//   const [internationalDetails, setInternationalDetails] = useState([]);
//   const [talents, setTalents] = useState<TotalTalent[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);
//   const [currentPage, setCurrentPage] = useState<number>(1);
//   const [totalPages, setTotalPages] = useState<number>(1);
//   const [totalCount, setTotalCount] = useState<number>(0);
//   const [filters, setFilters] = useState<FilterParams>({
//     hyiId: "",
//     name: "",
//     email: "",
//     talentOpStatus: "",
//     clickable: "",
//     phoneNumber: "",
//     country: "",
//     experienceFrom: undefined,
//     experienceTo: undefined,
//     designation: "",
//     gender: "",
//     technicalSkills: [],
//     employmentPreference: "",
//     timeZone: "",
//     salaryFrom: "",
//     salaryTo: "",
//     salaryPerMonthFrom: "",
//     salaryPerMonthTo: "",
//     registedAtFrom: "",
//     registedAtTo: "",
//     isOtpVerified: "",
//     talentFormIndex: undefined,
//     followupDateFrom: "",
//     followupDateTo: "",
//   });
//   const [dateRange, setDateRange] = useState<DateRange>({
//     from: undefined,
//     to: undefined,
//   });
//   const [followUpDateRange, setFollowUpDateRange] = useState<DateRange>({
//     from: undefined,
//     to: undefined,
//   });
//   const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
//   const [columns, setColumns] = useState<Column[]>(DEFAULT_COLUMNS);
//   const [isClient, setIsClient] = useState(false);
//   const isResettingRef = useRef(false);

//   const talentBreadcrumbs = {
//     parents: [
//       {
//         id: 1,
//         name: "Dashboard",
//         isDashboard: true,
//       },
//     ],
//     title: "All Talents",
//   };

//   useEffect(() => {
//     setIsClient(true);
//     const savedColumns = loadColumnsFromStorage();
//     setColumns(savedColumns);
//   }, []);

//   useEffect(() => {
//     const urlParams = new URLSearchParams(window.location.search);
//     const clickableParam = urlParams.get("clickable");
//     if (clickableParam) {
//       setFilters((prevFilters) => ({
//         ...prevFilters,
//         clickable: clickableParam,
//       }));
//       setCurrentPage(1);
//       fetchTalents(1, { ...filters, clickable: clickableParam });
//     } else {
//       fetchTalents(1);
//     }
//   }, []);

//   useEffect(() => {
//     if (
//       currentPage > 1 ||
//       !new URLSearchParams(window.location.search).get("clickable")
//     ) {
//       fetchTalents(currentPage);
//     }
//   }, [currentPage]);

//   useEffect(() => {
//     if (isResettingRef.current) {
//       fetchTalents(1);
//       isResettingRef.current = false;
//     }
//   }, [filters]);

//   const fetchWalletHistory = async (userId: string) => {
//     setLoadingWalletHistory(true);
//     try {
//       const history = await talentApi.getTalentWalletHistory({ userId });
//       setWalletHistoryData(history.data || []);
//       setOpenWalletHistoryDialog(true);
//     } catch (error) {
//       console.error("Failed to fetch wallet history:", error);
//       setError("Failed to fetch wallet history");
//     } finally {
//       setLoadingWalletHistory(false);
//     }
//   };

//   const getSkillName = (
//   skill: string | TechnicalSkill
// ): string => {
//   if (typeof skill === "string") {
//     return skill;
//   }

//   return skill?.skill || "N/A";
// };

//   const fetchTaskHistory = async (userId: string) => {
//     setLoadingTaskHistory(true);
//     try {
//       const history = await talentApi.getTalentTaskHistory({ userId });
//       setTaskHistoryData(history.data || []);
//       setOpenTaskHistoryDialog(true);
//     } catch (error) {
//       console.error("Failed to fetch task history:", error);
//       setError("Failed to fetch task history");
//     } finally {
//       setLoadingTaskHistory(false);
//     }
//   };

//   const fetchTeamHistory = async (userId: string) => {
//     setLoadingTeamHistory(true);
//     try {
//       const history = await talentApi.getTalentTeamHistory({ userId });
//       setTeamHistoryData(history.data || []);
//       setOpenTeamHistoryDialog(true);
//     } catch (error) {
//       console.error("Failed to fetch team history:", error);
//       setError("Failed to fetch team history");
//     } finally {
//       setLoadingTeamHistory(false);
//     }
//   };

//   const fetchProjectHistory = async (userId: string) => {
//     setLoadingProjectHistory(true);
//     try {
//       const history = await talentApi.getTalentProjectHistory({ userId });
//       setProjectHistoryData(history.data || []);
//       setOpenProjectHistoryDialog(true);
//     } catch (error) {
//       console.error("Failed to fetch project history:", error);
//       setError("Failed to fetch project history");
//     } finally {
//       setLoadingProjectHistory(false);
//     }
//   };

//   const fetchAssessmentHistory = async (userId: string) => {
//     setLoadingAssessmentHistory(true);
//     try {
//       const history = await talentApi.getTalentAssessmentHistory({ userId });
//       setAssessmentHistoryData(history.data || []);
//       setOpenAssessmentHistoryDialog(true);
//     } catch (error) {
//       console.error("Failed to fetch assessment history:", error);
//       setError("Failed to fetch assessment history");
//     } finally {
//       setLoadingAssessmentHistory(false);
//     }
//   };

//   const fetchInternationalDetails = async (userId: string) => {
//     setLoadingInternationalDetails(true);
//     try {
//       const response = await talentApi.getTalentInternationalDetails({
//         userId,
//       });
//       setInternationalDetails(response.data || []);
//       setOpenInternationalDetails(true);
//     } catch (error) {
//       console.error("Failed to fetch international details:", error);
//       setError("Failed to fetch international details");
//     } finally {
//       setLoadingInternationalDetails(false);
//     }
//   };

//   const handleFilterChange = (
//     key: keyof FilterParams,
//     value: string | number | string[]
//   ) => {
//     setFilters((prev) => ({
//       ...prev,
//       [key]: value,
//     }));
//   };

//   const handleDateFilterChange = (range: DateRange) => {
//     setDateRange(range);
//     const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";
//     const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";
//     setFilters((prev) => ({
//       ...prev,
//       registedAtFrom: fromDate,
//       registedAtTo: fromDate === toDate ? "" : toDate,
//     }));
//   };

//   const handleFollowUpDateFilterChange = (range: DateRange) => {
//     setFollowUpDateRange(range);
//     const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";
//     const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";
//     setFilters((prev) => ({
//       ...prev,
//       followupDateFrom: fromDate,
//       followupDateTo: fromDate === toDate ? "" : toDate,
//     }));
//   };

//   const applyFilters = () => {
//     setCurrentPage(1);
//     fetchTalents(1);
//   };

//   const resetFilters = () => {
//     const urlParams = new URLSearchParams(window.location.search);
//     const originalClickable = urlParams.get("clickable") || "";
//     isResettingRef.current = true;
//     setFilters({
//       hyiId: "",
//       name: "",
//       email: "",
//       talentOpStatus: "",
//       registedAtFrom: "",
//       registedAtTo: "",
//       phoneNumber: "",
//       country: "",
//       experienceFrom: undefined,
//       experienceTo: undefined,
//       designation: "",
//       gender: "",
//       employmentPreference: "",
//       technicalSkills: [],
//       timeZone: "",
//       salaryFrom: "",
//       salaryTo: "",
//       salaryPerMonthFrom: "",
//       salaryPerMonthTo: "",
//       clickable: originalClickable,
//       isOtpVerified: "",
//       talentFormIndex: undefined,
//       followupDateFrom: "",
//       followupDateTo: "",
//     });
//     setDateRange({ from: undefined, to: undefined });
//     setFollowUpDateRange({ from: undefined, to: undefined });
//     setCurrentPage(1);
//   };

//   const toggleColumnVisibility = (columnId: string) => {
//     setColumns((prevColumns) => {
//       const newColumns = prevColumns.map((column) =>
//         column.id === columnId
//           ? { ...column, visible: !column.visible }
//           : column
//       );
//       if (isClient) {
//         saveColumnsToStorage(newColumns);
//       }
//       return newColumns;
//     });
//   };

//   const toggleSelectAll = () => {
//     const allVisible = columns.every((col) => col.visible);
//     setColumns((prevColumns) => {
//       const newColumns = prevColumns.map((column) => ({
//         ...column,
//         visible: !allVisible,
//       }));
//       if (isClient) {
//         saveColumnsToStorage(newColumns);
//       }
//       return newColumns;
//     });
//   };

//   const resetColumnVisibility = () => {
//     setColumns((prevColumns) => {
//       const newColumns = prevColumns.map((column) => ({
//         ...column,
//         visible: true,
//       }));
//       if (isClient) {
//         saveColumnsToStorage(newColumns);
//       }
//       return newColumns;
//     });
//   };

//  const fetchTalents = async (
//   page: number,
//   customFilters?: FilterParams
// ): Promise<void> => {
//   setLoading(true);
//   setError(null);

//   try {
//     const filtersToUse = customFilters || filters;

//     const response = await talentApi.getTotalTalents(
//       token,
//       page,
//       filtersToUse
//     );

//     console.log("TOTAL TALENTS RESPONSE:", response);

//     /*
//      * Current backend response:
//      *
//      * {
//      *   success: true,
//      *   data: [...],
//      *   total: 1,
//      *   count: 1,
//      *   currentPage: 1,
//      *   page: 1,
//      *   limit: 10,
//      *   totalPages: 1
//      * }
//      */

//     const talentList = Array.isArray(response?.data)
//       ? response.data
//       : Array.isArray(response?.talentList)
//         ? response.talentList
//         : [];

//     const total =
//       response?.total ??
//       response?.totalCount ??
//       response?.count ??
//       talentList.length;

//     const pages =
//       response?.totalPages ?? 1;

//     const activePage =
//       response?.currentPage ??
//       response?.page ??
//       page;

//     setTalents(talentList);
//     setTotalCount(total);
//     setTotalPages(pages);
//     setCurrentPage(activePage);

//     if (talentList.length === 0) {
//       setError("No talent data found");
//     }
//   } catch (error) {
//     console.error(
//       "Error fetching talents:",
//       error
//     );

//     setTalents([]);
//     setTotalCount(0);
//     setTotalPages(1);
//     setError("Failed to fetch talents");
//   } finally {
//     setLoading(false);
//   }
// };

//   const handleExport = async () => {
//     setLoading(true);
//     try {
//       // Ensure export flag is always present and true
//       const exportFilters = {
//         ...filters,
//         export: true, // Always pass export: true
//       };
//       const blob = await talentApi.getTotalTalents(token, 1, exportFilters);
//       // Download the file
//       const url = window.URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `talents_export_${
//         new Date().toISOString().split("T")[0]
//       }.csv`;
//       document.body.appendChild(link);
//       link.click();
//       link.remove();
//       window.URL.revokeObjectURL(url);
//     } catch (error) {
//       console.error("Export failed:", error);
//       setError("Failed to export talent data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDownloadResumes = async (talentIds?: string[]) => {
//     const idsToDownload = (
//       talentIds && talentIds.length > 0 ? talentIds : selectedTalents
//     ).filter((id) => {
//       const talent = talents.find((t) => t._id === id);
//       return talent && talent.resume;
//     });
//     if (idsToDownload.length === 0) {
//       alert("Please select at least one talent with resume to download.");
//       return;
//     }
//     setLoading(true);
//     try {
//       await talentApi.downloadResumes(idsToDownload);
//     } catch (error) {
//       console.error("Failed to download resumes:", error);
//       setError("Failed to download resumes");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handlePageChange = (page: number) => {
//     setCurrentPage(page);
//   };

//   const formatSalary = (preference?: Preference): string => {
//     if (!preference) return "N/A";
//     const { desiredSalary, desiredSalaryPerMonth, employmentPreference } =
//       preference;
//     const formatAmount = (salary: SalaryInfo | undefined, unit: string) => {
//       if (!salary) return null;
//       const { currency = "", price } = salary;
//       const numericPrice = Number(price);
//       if (!price || isNaN(numericPrice) || numericPrice === 0) return null;
//       const currencySymbol = currency.includes("₹")
//         ? "₹"
//         : currency.includes("$")
//         ? "$"
//         : currency || "$"; // Default to $
//       return `${currencySymbol} ${numericPrice}/${unit}`;
//     };
//     const hourly = formatAmount(desiredSalary, "hour");
//     const monthly = formatAmount(desiredSalaryPerMonth, "month");
//     if (employmentPreference?.toLowerCase().includes("full") && monthly) {
//       return monthly;
//     }
//     if (employmentPreference?.toLowerCase().includes("part") && hourly) {
//       return hourly;
//     }
//     if (employmentPreference?.toLowerCase().includes("both")) {
//       const parts = [];
//       if (hourly) parts.push(hourly);
//       if (monthly) parts.push(monthly);
//       return parts.length ? parts.join(", ") : "N/A";
//     }
//     return hourly || monthly || "N/A";
//   };

//   const getLocation = (talent: TotalTalent): string => {
//     const parts: string[] = [];
//     if (talent.city) parts.push(talent.city);
//     if (talent.country) parts.push(talent.country);
//     return parts.length ? parts.join(", ") : "N/A";
//   };

//   const formatBoolean = (value?: boolean): JSX.Element => {
//     if (value === undefined || value === null) {
//       return <span>N/A</span>;
//     }
//     return value ? (
//       <Check className="h-6 w-6 text-green-500" />
//     ) : (
//       <X className="h-5 w-5 text-red-500" />
//     );
//   };

//   const formatWorkHours = (preference?: Preference): string => {
//     const { from, to } = preference?.availableHours || {};
//     if (!from || !to) return "N/A";
//     return `${from} - ${to}`;
//   };

//   const handleViewProfile = (candidateId?: string) => {
//     if (!candidateId) return;
//     setSelectedCandidateId(candidateId);
//     setOpenViewProfileDialog(true);
//   };

//   const handleEditProfile = (candidateId?: string) => {
//     router.push(`/talent/${candidateId}/editTalent`);
//   };

//   const handleDelete = (candidateId?: string) => {
//     if (!candidateId) return;
//     setSelectedCandidateId(candidateId);
//     setOpenDeleteTalentDialog(true);
//   };

//   const handleFeedback = (candidateId?: string) => {
//     if (!candidateId) return;
//     setSelectedCandidateId(candidateId);
//     setOpen(true);
//   };

//   const handleFeedbackList = (candidateId?: string) => {
//     if (!candidateId) return;
//     setSelectedCandidateId(candidateId);
//     setOpenFeedbackListDialog(true);
//   };

//   const renderColumnHeaders = () => {
//     return (
//       <TableRow className="w-full">
//         <TableHead className="md:sticky md:left-0 md:z-20 bg-gray-100">
//           <div className="pt-3 pl-1 pr-3 pb-1">
//             <Checkbox
//               className="cursor-pointer"
//               onCheckedChange={(value) =>
//                 setSelectedTalents(
//                   value
//                     ? talents.filter((t) => t._id && t.resume).map((t) => t._id)
//                     : []
//                 )
//               }
//               checked={
//                 selectedTalents.length > 0 &&
//                 selectedTalents.length ===
//                   talents.filter((t) => t._id && t.resume).length
//               }
//               aria-label="Select all"
//             />
//           </div>
//         </TableHead>
//         {columns.map(
//           (column) =>
//             column.visible && (
//               <TableHead
//                 key={column.id}
//                 className={`${
//                   column.width
//                 } text-gray-500 bg-gray-100 font-semibold ${
//                   column.id === "sno"
//                     ? "md:sticky md:left-[40px] md:z-20 bg-gray-100"
//                     : column.id === "registedAt"
//                     ? "md:sticky md:left-[80px] md:z-20 bg-gray-100"
//                     : column.id === "id"
//                     ? "md:sticky md:left-[185px] md:z-20 bg-gray-100"
//                     :  column.id === "name"
//                     ? "md:sticky md:left-[265px] md:z-20 bg-gray-100"
//                     : ""
//                 }`}
//               >
//                 {column.title}
//               </TableHead>
//             )
//         )}
//       </TableRow>
//     );
//   };

//   const renderOtpStatus = (
//     isOtpVerified: string | boolean | undefined | null
//   ) => {
//     const isVerified = isOtpVerified === "true" || isOtpVerified === true;
//     const isFalse = isOtpVerified === "false" || isOtpVerified === false;
//     if (isVerified) {
//       return <Check className="h-6 w-6 text-green-500" />;
//     } else if (isFalse) {
//       return <X className="h-5 w-5 text-red-500" />;
//     } else {
//       return <span>N/A</span>;
//     }
//   };

//   const renderTableRow = (talent: TotalTalent) => {
//     const isSelected = selectedTalents.includes(talent._id);
//     return (
//       <TableRow className="items-center" key={talent?.user}>
//         <TableCell className="px-3 py-2 md:sticky md:left-0 md:z-10 md:bg-white">
//           <Checkbox
//             className="cursor-pointer"
//             checked={isSelected}
//             disabled={!talent._id || !talent.resume}
//             onCheckedChange={(value) => {
//               if (!talent._id || !talent.resume) return;
//               setSelectedTalents((prev) =>
//                 value
//                   ? [...prev, talent._id]
//                   : prev.filter((id) => id !== talent._id)
//               );
//             }}
//             aria-label="Select row"
//           />
//         </TableCell>
//         {columns.find((col) => col.id === "sno")?.visible && (
//           <TableCell className="px-3 py-2 md:sticky md:left-[40px] md:z-10 md:bg-white">
//             {(currentPage - 1) * 50 + talents.indexOf(talent) + 1}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "registedAt")?.visible && (
//           <TableCell className="px-3 py-2 md:sticky md:left-[80px] md:z-10 md:bg-white">
//             <div>{formatDateWithTime(talent.registedAt).date}</div>
//             <div className="text-xs text-gray-500">
//               {formatDateWithTime(talent.registedAt).time}
//             </div>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "id")?.visible && (
//           <TableCell className="px-3 py-2 md:sticky md:left-[185px] md:z-10 md:bg-white">
//             {talent.hyiId || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "name")?.visible && (
//           <TableCell
//             title={talent?.fullName}
//             className="px-3 py-2 capitalize md:sticky md:left-[265px] md:z-10 md:bg-white"
//           >
//             {truncateText(talent.fullName, 20) || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "phone")?.visible && (
//           <TableCell className="px-3 py-2">
//             <div className="flex items-center gap-1 text-sm">
//               <Phone className="h-3 w-3" />
//               {talent.phoneNumber || "N/A"}
//             </div>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "aadharVerified")?.visible && (
//           <TableCell className="px-3 py-2">
//             {formatBoolean(talent.aadharCardNumberVerified)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "panVerified")?.visible && (
//           <TableCell className="px-3 py-2">
//             {formatBoolean(talent.panCardVerified)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "phoneVerified")?.visible && (
//           <TableCell className="px-3 py-2">
//             {formatBoolean(talent.phoneNumberVerify)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "internationalIdVerified")
//           ?.visible && (
//           <TableCell className="px-3 py-2">
//             <button
//               onClick={() => fetchInternationalDetails(talent?.user)}
//               className="hover:text-blue-600 hover:underline cursor-pointer"
//               disabled={loadingInternationalDetails}
//             >
//               {formatBoolean(talent?.internationalIdVerified)}
//             </button>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "assessmentHistory")?.visible && (
//           <TableCell className="px-3 py-2">
//             <button
//               onClick={() => fetchAssessmentHistory(talent?._id)}
//               className="hover:text-blue-600 hover:underline cursor-pointer disabled:cursor-not-allowed"
//               disabled={loadingAssessmentHistory || !talent?._id}
//             >
//               {formatBoolean(talent?.assessmentTaken)}
//             </button>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "talentScreening")?.visible && (
//           <TableCell className="px-3 py-2">
//             {formatBoolean(talent.talentScreeningInterview)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "otpVerified")?.visible && (
//           <TableCell className="px-3 py-2">
//             {renderOtpStatus(talent?.isOtpVerified)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "formDropped")?.visible && (
//           <TableCell className="px-3 py-2">
//             {{
//               1: "Basic Details",
//               2: "Work Experience",
//               3: "Education Details",
//               4: "Additional Details",
//             }[talent?.talentFormIndex] || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "email")?.visible && (
//           <TableCell title={talent?.email} className="px-3 py-2">
//             {truncateText(talent.email, 20) || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "dateOfBirth")?.visible && (
//           <TableCell className="px-3 py-2">
//             {formatDate(talent.dateOfBirth)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "gender")?.visible && (
//           <TableCell className="px-3 py-2 capitalize">
//             {talent.gender || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "designation")?.visible && (
//           <TableCell className="px-3 py-2 capitalize">
//             {truncateText(talent?.latestDesignation, 25) || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "experience")?.visible && (
//           <TableCell className="px-3 py-2">
//             {talent?.overAllExperience !== undefined &&
//             talent?.overAllExperience !== null
//               ? Number.isInteger(Number(talent.overAllExperience))
//                 ? Number(talent.overAllExperience)
//                 : Number(talent.overAllExperience).toFixed(1)
//               : "0"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "location")?.visible && (
//           <TableCell className="px-3 py-2">
//             {truncateText(getLocation(talent), 30)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "timeZone")?.visible && (
//           <TableCell className="px-3 py-2">
//             {talent?.preference?.timeZone || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "salary")?.visible && (
//           <TableCell className="px-3 py-2">
//             {formatSalary(talent.preference)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "wallet")?.visible && (
//           <TableCell className="px-3 py-2">
//             <button
//               onClick={() => fetchWalletHistory(talent?._id)}
//               className={cn(
//                 "cursor-pointer px-0 underline-offset-2",
//                 loadingWalletHistory || !talent?._id
//                   ? "text-gray-400 cursor-not-allowed"
//                   : "hover:text-blue-600 hover:underline text-black"
//               )}
//               disabled={loadingWalletHistory || !talent?._id}
//             >
//               ${talent.walletBalance || 0}
//             </button>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "status")?.visible && (
//           <TableCell className="px-3 py-2">
//             <span
//               className={cn(
//                 "capitalize px-2 py-1 rounded-full text-xs flex justify-center items-center text-center font-semibold w-22",
//                 getStatusStyles(talent.talentOpStatus || "")
//               )}
//             >
//               {truncateText(talent.talentOpStatus, 15) || "N/A"}
//             </span>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "updatedAt")?.visible && (
//           <TableCell className="px-3 py-2">
//             <div>{formatDateWithTime(talent.updatedAt).date}</div>
//             <div className="text-xs text-gray-500">
//               {formatDateWithTime(talent.updatedAt).time}
//             </div>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "followup")?.visible && (
//           <TableCell className="px-3 py-2">
//             <div>{formatDateWithTime(talent.followupDate).date}</div>
//             <div className="text-xs text-gray-500">
//               {formatDateWithTime(talent.followupDate).time}
//             </div>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "rating")?.visible && (
//           <TableCell className="px-3 py-2">
//             {talent.talentRating ? `${talent.talentRating}/5` : "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "deviceInfo")?.visible && (
//           <TableCell className="px-3 py-2" title={talent.deviceInfo}>
//             {extractBrowserInfo(talent.deviceInfo)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "employmentPref")?.visible && (
//           <TableCell className="px-3 py-2">
//             {talent.preference?.employmentPreference || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "workHours")?.visible && (
//           <TableCell className="px-3 py-2">
//             {formatWorkHours(talent.preference)}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "preferredLanguage")?.visible && (
//           <TableCell className="px-3 py-2">
//             {talent.preference?.preferredLanguage || "N/A"}
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "workPreference")?.visible && (
//           <TableCell className="px-3 py-2">
//             <div className="text-sm">
//               {talent.preference?.workPreference &&
//               talent.preference.workPreference.length > 0 ? (
//                 <div className="flex flex-wrap gap-1 max-w-[250px]">
//                   {talent.preference.workPreference
//                     .slice(0, 2)
//                     .map((preference, idx) => (
//                       <Badge
//                         key={idx}
//                         variant="secondary"
//                         className="capitalize bg-gray-100 text-gray-700 font-medium text-xs"
//                       >
//                         {preference}
//                       </Badge>
//                     ))}
//                   {talent.preference.workPreference.length > 2 && (
//                     <Popover>
//                       <PopoverTrigger asChild>
//                         <Button
//                           variant="link"
//                           className="text-xs text-gray-500 hover:text-blue-600 p-0 h-auto hover:underline"
//                         >
//                           +{talent.preference.workPreference.length - 2} more
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-auto p-2">
//                         <div className="flex flex-wrap gap-1 max-w-[250px]">
//                           {talent.preference.workPreference.map(
//                             (preference, idx) => (
//                               <Badge
//                                 key={idx}
//                                 variant="secondary"
//                                 className="capitalize bg-gray-100 text-gray-700 font-medium text-xs"
//                               >
//                                 {preference}
//                               </Badge>
//                             )
//                           )}
//                         </div>
//                       </PopoverContent>
//                     </Popover>
//                   )}
//                 </div>
//               ) : (
//                 "N/A"
//               )}
//             </div>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "technicalSkills")?.visible && (
//           <TableCell className="px-3 py-2">
//             <div className="text-sm">
//               {talent?.technicalSkills && talent.technicalSkills.length > 0 ? (
//                 <div className="flex flex-wrap gap-1 max-w-[250px]">
//                   {talent.technicalSkills.slice(0, 2).map((skill, idx) => (
//                     <Badge
//                       key={idx}
//                       variant="secondary"
//                       className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
//                     >
//                       {truncateText(skill, 25)}
//                     </Badge>
//                   ))}
//                   {talent.technicalSkills.length > 2 && (
//                     <Popover>
//                       <PopoverTrigger asChild>
//                         <Button
//                           variant="link"
//                           className="text-xs text-gray-500 hover:text-blue-600 p-0 h-auto hover:underline"
//                         >
//                           +{talent.technicalSkills.length - 2} more
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-auto p-2">
//                         <div className="flex flex-wrap gap-1 max-w-[250px]">
//                           {talent.technicalSkills.map((skill, idx) => (
//                             <Badge
//                               key={idx}
//                               variant="secondary"
//                               className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
//                             >
//                               {skill}
//                             </Badge>
//                           ))}
//                         </div>
//                       </PopoverContent>
//                     </Popover>
//                   )}
//                 </div>
//               ) : (
//                 "N/A"
//               )}
//             </div>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "taskHistory")?.visible && (
//           <TableCell className="px-3 py-2">
//             <button
//               onClick={() => fetchTaskHistory(talent?._id)}
//               className={cn(
//                 "cursor-pointer px-0 underline-offset-2",
//                 loadingTaskHistory || !talent?._id
//                   ? "text-gray-400 cursor-not-allowed"
//                   : "hover:text-blue-600 hover:underline text-black"
//               )}
//               disabled={loadingTaskHistory || !talent?._id}
//             >
//               {talent?.taskCount || 0} Tasks
//             </button>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "teamHistory")?.visible && (
//           <TableCell className="px-3 py-2">
//             <button
//               onClick={() => fetchTeamHistory(talent?._id)}
//               className={cn(
//                 "cursor-pointer px-0 underline-offset-2",
//                 loadingTeamHistory || !talent?._id
//                   ? "text-gray-400 cursor-not-allowed"
//                   : "hover:text-blue-600 hover:underline text-black"
//               )}
//               disabled={loadingTeamHistory || !talent?._id}
//             >
//               {talent?.teamCount || 0} Teams
//             </button>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "projectHistory")?.visible && (
//           <TableCell className="px-3 py-2">
//             <button
//               onClick={() => fetchProjectHistory(talent?._id)}
//               className={cn(
//                 "cursor-pointer px-0 underline-offset-2",
//                 loadingProjectHistory || !talent?._id
//                   ? "text-gray-400 cursor-not-allowed"
//                   : "hover:text-blue-600 hover:underline text-black"
//               )}
//               disabled={loadingProjectHistory || !talent?._id}
//             >
//               {talent?.projectCount || 0} Projects
//             </button>
//           </TableCell>
//         )}
//         {columns.find((col) => col.id === "action")?.visible && (
//           <TableCell className="px-3 py-2">
//             <div className="flex gap-1">
//               <Button
//                 onClick={() => handleViewProfile(talent?._id)}
//                 size="icon"
//                 className="mx-1 rounded-xl px-2 py-2"
//                 variant="ghost"
//                 title="View Profile"
//                 disabled={!talent._id}
//               >
//                 <Eye className="h-4 w-4" />
//               </Button>
//               <Button
//                 onClick={() => handleEditProfile(talent?._id)}
//                 size="icon"
//                 className="mx-1 rounded-xl px-2 py-2"
//                 variant="ghost"
//                 title="Edit Profile"
//                 disabled={!talent._id}
//               >
//                 <Pencil className="h-4 w-4" />
//               </Button>
//               <Button
//                 onClick={() => handleFeedback(talent?._id)}
//                 className="mx-1 rounded-xl px-2 py-2"
//                 size="icon"
//                 variant="ghost"
//                 title="Add Follow Up"
//                 disabled={!talent._id}
//               >
//                 <MessageCircle className="h-4 w-4" />
//               </Button>
//               <Button
//                 onClick={() => handleFeedbackList(talent?._id)}
//                 className="mx-1 rounded-xl px-2 py-2"
//                 size="icon"
//                 variant="ghost"
//                 title="View Follow Up List"
//                 disabled={!talent._id}
//               >
//                 <Logs className="h-4 w-4" />
//               </Button>
//               <Button
//                 onClick={() => handleDownloadResumes([talent._id])}
//                 className="mx-1 rounded-xl px-2 py-2"
//                 size="icon"
//                 variant="ghost"
//                 title="Download Resume"
//                 disabled={!talent._id || !talent.resume}
//               >
//                 <Download className="h-4 w-4" />
//               </Button>
//               <Button
//                 onClick={() => router.push(`/public-profile/${talent?.user}`)}
//                 className="mx-1 rounded-xl px-2 py-2"
//                 size="icon"
//                 variant="ghost"
//                 title="View & Share Public Profile"
//                 disabled={!talent._id}
//               >
//                 <Share2 className="h-4 w-4" />
//               </Button>
//               <Button
//                 onClick={() => handleDelete(talent?.user || talent?._id)}
//                 className="mx-1 rounded-xl px-2 py-2"
//                 size="icon"
//                 variant="ghost"
//                 title="Delete"
//               >
//                 <Trash2 className="h-4 w-4" />
//               </Button>
//             </div>
//           </TableCell>
//         )}
//       </TableRow>
//     );
//   };

//   return (
//     <>
//       <Crumbs crumbs={talentBreadcrumbs} />
//       <div className="flex justify-between p-4 pb-0">
//         <div className="">
//           <CardTitle className="text-brand-600">Total Talents</CardTitle>
//           <CardDescription className="mt-2">
//             View talents who have started but not completed their onboarding
//             process. These users have registered but have not finished setting
//             up their profiles.
//           </CardDescription>
//         </div>
//       </div>

//       <FilterTotalTalentsCard
//         filters={filters}
//         dateRange={dateRange}
//         followUpDateRange={followUpDateRange}
//         filterCollapsed={filterCollapsed}
//         opStatus={opStatus}
//         onFilterChange={handleFilterChange}
//         onDateFilterChange={handleDateFilterChange}
//         onFollowUpDateFilterChange={handleFollowUpDateFilterChange}
//         onFilterCollapsedChange={setFilterCollapsed}
//         onApplyFilters={applyFilters}
//         onResetFilters={resetFilters}
//         onExport={handleExport}
//       />

//       <Card className="m-4 mt-0">
//         <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
//           <div className="flex-1 min-w-0">
//             <CardTitle className="text-brand-600">Total Talent List</CardTitle>
//             <CardDescription className="mt-2">
//               Showing {talents.length} talents of {totalCount} total entries |
//               Page {currentPage} of {totalPages}
//             </CardDescription>
//           </div>
//           <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
//             <Button
//               variant="ghost"
//               size="sm"
//               className="rounded-xl w-full sm:w-auto"
//               title={
//                 selectedTalents.length > 0
//                   ? `Download ${selectedTalents.length} selected resumes`
//                   : "Select talents to download"
//               }
//               onClick={() => handleDownloadResumes()}
//               disabled={
//                 loading ||
//                 selectedTalents
//                   .map((id) => talents.find((t) => t._id === id))
//                   .filter((t) => t && t.resume).length === 0
//               }
//             >
//               <Download className="h-4 w-4" />
//               Download
//               {selectedTalents.length > 0 && ` (${selectedTalents.length})`}
//             </Button>
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="rounded-xl w-full sm:w-auto sm:ml-auto"
//                 >
//                   <Columns3 className="h-4 w-4" />
//                   Columns
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent align="end" className="w-48">
//                 <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
//                 <DropdownMenuSeparator />
//                 <DropdownMenuCheckboxItem
//                   checked={columns.every((col) => col.visible)}
//                   onCheckedChange={() => toggleSelectAll()}
//                   onSelect={(e) => e.preventDefault()}
//                 >
//                   {columns.every((col) => col.visible)
//                     ? "Deselect All"
//                     : "Select All"}
//                 </DropdownMenuCheckboxItem>
//                 <DropdownMenuSeparator />
//                 {columns.map((column) => (
//                   <DropdownMenuCheckboxItem
//                     key={column.id}
//                     checked={column.visible}
//                     onCheckedChange={() => toggleColumnVisibility(column.id)}
//                     onSelect={(e) => e.preventDefault()}
//                   >
//                     {column.title}
//                   </DropdownMenuCheckboxItem>
//                 ))}
//                 <DropdownMenuSeparator />
//                 <div className="flex justify-center p-1">
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={resetColumnVisibility}
//                     className="w-full"
//                   >
//                     Reset
//                   </Button>
//                 </div>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </div>
//         </CardHeader>
//         <CardContent>
//           {loading ? (
//             <div className="flex justify-center items-center h-40">
//               <div className="text-center">
//                 <User className="h-8 w-8 animate-spin mx-auto mb-2" />
//                 Loading total talents...
//               </div>
//             </div>
//           ) : error ? (
//             <div className="flex justify-center items-center h-40 text-red-500">
//               {error}
//             </div>
//           ) : (
//             <>
//               <div className="overflow-x-auto max-w-full">
//                 <Table className="p-4 relative">
//                   <TableHeader>{renderColumnHeaders()}</TableHeader>
//                   <TableBody>
//                     {talents.length > 0 ? (
//                       talents.map((talent) => renderTableRow(talent))
//                     ) : (
//                       <TableRow>
//                         <TableCell colSpan={12} className="text-center py-10">
//                           No talent records found
//                         </TableCell>
//                       </TableRow>
//                     )}
//                   </TableBody>
//                 </Table>
//               </div>
//               <PaginationComponent
//                 currentPage={currentPage}
//                 totalPages={totalPages}
//                 onPageChange={handlePageChange}
//                 totalItems={totalCount}
//                 itemsPerPage={50}
//                 className="mt-4"
//               />
//             </>
//           )}
//         </CardContent>
//       </Card>
//       <FeedBackDialog
//         open={open}
//         onClose={() => setOpen(false)}
//         selectedCandidateId={selectedCandidateId}
//         fetchTalents={fetchTalents}
//         currentPage={currentPage}
//       />
//       <ViewProfileDialog
//         open={openViewProfileDialog}
//         onClose={() => setOpenViewProfileDialog(false)}
//         selectedCandidateId={selectedCandidateId}
//       />
//       <DeleteTalentDialog
//         open={openDeleteTalentDialog}
//         onClose={() => setOpenDeleteTalentDialog(false)}
//         selectedCandidateId={selectedCandidateId}
//         fetchTalents={fetchTalents}
//         currentPage={currentPage}
//       />
//       <FeedBackListDialog
//         open={openFeedbackListDialog}
//         onClose={() => setOpenFeedbackListDialog(false)}
//         selectedCandidateId={selectedCandidateId}
//       />
//       <WalletHistoryDialog
//         open={openWalletHistoryDialog}
//         onClose={() => setOpenWalletHistoryDialog(false)}
//         loadingWalletHistory={loadingWalletHistory}
//         walletHistoryData={walletHistoryData}
//       />
//       <TaskHistoryDialog
//         open={openTaskHistoryDialog}
//         onClose={() => setOpenTaskHistoryDialog(false)}
//         loadingTaskHistory={loadingTaskHistory}
//         taskHistoryData={taskHistoryData}
//       />
//       <ProjectHistoryDialog
//         open={openProjectHistoryDialog}
//         onClose={() => setOpenProjectHistoryDialog(false)}
//         loadingProjectHistory={loadingProjectHistory}
//         ProjectHistoryData={projectHistoryData}
//       />
//       <AssessmentHistoryDialog
//         open={openAssessmentHistoryDialog}
//         onClose={() => setOpenAssessmentHistoryDialog(false)}
//         loadingAssessmentHistory={loadingAssessmentHistory}
//         assessmentHistoryData={assessmentHistoryData}
//       />
//       <TeamHistoryDialog
//         open={openTeamHistoryDialog}
//         onClose={() => setOpenTeamHistoryDialog(false)}
//         loadingTeamHistory={loadingTeamHistory}
//         teamHistoryData={teamHistoryData}
//       />
//       <InternationalDetailsDialog
//         open={openInternationalDetails}
//         onClose={() => setOpenInternationalDetails(false)}
//         loadingInternationalDetails={loadingInternationalDetails}
//         internationalDetails={internationalDetails}
//       />
//     </>
//   );
// }






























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

import Crumbs from "@/components/crumbs";

import {

  Eye,

  MessageCircle,

  Trash2,

  Logs,

  Columns3,

  Check,

  X,

  Phone,

  Pencil,

  User,

  Share2,

  Download,

} from "lucide-react";

import { JSX, useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import FeedBackDialog from "@/components/talent/FeedBackDialog";

import ViewProfileDialog from "@/components/talent/ViewProfileDialog";

import DeleteTalentDialog from "@/components/talent/DeleteTalentDialog";

import FeedBackListDialog from "@/components/talent/FeedBackListDialog";

import WalletHistoryDialog from "@/components/talent/WalletHistoryDialog";

import TaskHistoryDialog from "@/components/talent/TaskHistoryDialog";

import ProjectHistoryDialog from "@/components/talent/ProjectHistoryDialog";

import AssessmentHistoryDialog from "@/components/talent/AssessmentHistoryDialog";

import TeamHistoryDialog from "@/components/talent/TeamHistoryDialog";

import { getCookie } from "@/lib/cookies";

import {

  DropdownMenu,

  DropdownMenuCheckboxItem,

  DropdownMenuContent,

  DropdownMenuLabel,

  DropdownMenuSeparator,

  DropdownMenuTrigger,

} from "@/components/ui/dropdown-menu";

import { format } from "date-fns";

import { cn } from "@/lib/utils";

import { talentApi } from "@/lib/services/talentApi";

import {

  formatDate,

  truncateText,

  extractBrowserInfo,

  formatDateWithTime,

  getStatusStyles,

  TOTAL_TALENT_DEFAULT_COLUMNS,

  opStatus,

} from "@/lib/config/helperFunctions";

import InternationalDetailsDialog from "@/components/talent/InternationalDetailsDialog";

import {

  Popover,

  PopoverContent,

  PopoverTrigger,

} from "@/components/ui/popover";

import { Badge } from "@/components/ui/badge";

import FilterTotalTalentsCard, {

  FilterParams,

} from "@/components/talent/FilterTotalTalentsCard";

import PaginationComponent from "@/components/ui/pagination-component";

import {

  SalaryInfo,

  Experience,

  Preference,

} from "@/components/talent/types/talent.types";

import { Checkbox } from "@/components/ui/checkbox";

interface TechnicalSkill {

  skill?: string;

  experience?: string | number;

  exp?: string | number;

  _id?: string;

}

interface TotalTalent {

  _id: string;

  user: string;

  firstName: string;

  lastName: string;

  fullName?: string;

  phoneNumber?: string;

  email: string;

  hyiId?: string;

  walletBalance: number;

  followupDate: string;

  country?: string;

  registedAt?: string;

  createdAt: string;

  updatedAt?: string;

  city?: string;

  talentOpStatus: string;

  preference?: Preference;

technicalSkills?: Array<string | TechnicalSkill>;

  latestDesignation?: string;

  overAllExperience?: number;

  experience?: Experience[];

  dateOfBirth?: string;

  gender?: string;

  talentScreeningInterview?: boolean;

  deviceInfo?: string;

  aadharCardNumberVerified?: boolean;

  panCardVerified?: boolean;

  phoneNumberVerify?: boolean;

  internationalIdVerified?: boolean;

  assessmentTaken?: boolean;

  talentRating?: number;

  profilePicture?: string | null;

  isDelete?: boolean;

  taskCount?: number;

  projectCount?: number;

  teamCount?: number;

  isOtpVerified: string | boolean;

  talentFormIndex: number;

  resume?: string;

}

interface DateRange {

  from: Date | undefined;

  to: Date | undefined;

}

interface Column {

  id: string;

  title: string;

  visible: boolean;

  width: string;

}

const DEFAULT_COLUMNS: Column[] = TOTAL_TALENT_DEFAULT_COLUMNS;

const COLUMNS_STORAGE_KEY = "total_talent_column_preferences";

const isLocalStorageAvailable = () => {

  try {

    return typeof window !== "undefined" && window.localStorage;

  } catch (error) {

    console.log(error);

    return false;

  }

};

const saveColumnsToStorage = (columns: Column[]) => {

  if (!isLocalStorageAvailable()) return;

  try {

    const columnVisibility = columns.reduce((acc, column) => {

      acc[column.id] = column.visible;

      return acc;

    }, {} as Record<string, boolean>);

    localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(columnVisibility));

  } catch (error) {

    console.error("Error saving columns to localStorage:", error);

  }

};

const loadColumnsFromStorage = (): Column[] => {

  if (!isLocalStorageAvailable()) {

    return DEFAULT_COLUMNS;

  }

  try {

    const stored = localStorage.getItem(COLUMNS_STORAGE_KEY);

    if (stored) {

      const columnVisibility = JSON.parse(stored) as Record<string, boolean>;

      return DEFAULT_COLUMNS.map((column) => ({

        ...column,

        visible:

          columnVisibility[column.id] !== undefined

            ? columnVisibility[column.id]

            : column.visible,

      }));

    }

  } catch (error) {

    console.error("Error loading columns from localStorage:", error);

  }

  return DEFAULT_COLUMNS;

};

export default function TotalTalents() {

  const router = useRouter();

  const token = getCookie("token") || "";

  const [open, setOpen] = useState(false);

  const [selectedCandidateId, setSelectedCandidateId] = useState<string>("");

  const [selectedTalents, setSelectedTalents] = useState<string[]>([]);

  const [openViewProfileDialog, setOpenViewProfileDialog] = useState(false);

  const [openDeleteTalentDialog, setOpenDeleteTalentDialog] = useState(false);

  const [openFeedbackListDialog, setOpenFeedbackListDialog] = useState(false);

  const [openWalletHistoryDialog, setOpenWalletHistoryDialog] = useState(false);

  const [walletHistoryData, setWalletHistoryData] = useState([]);

  const [loadingWalletHistory, setLoadingWalletHistory] = useState(false);

  const [loadingTaskHistory, setLoadingTaskHistory] = useState(false);

  const [openTaskHistoryDialog, setOpenTaskHistoryDialog] = useState(false);

  const [taskHistoryData, setTaskHistoryData] = useState([]);

  const [loadingProjectHistory, setLoadingProjectHistory] = useState(false);

  const [openProjectHistoryDialog, setOpenProjectHistoryDialog] =

    useState(false);

  const [projectHistoryData, setProjectHistoryData] = useState([]);

  const [loadingAssessmentHistory, setLoadingAssessmentHistory] =

    useState(false);

  const [openAssessmentHistoryDialog, setOpenAssessmentHistoryDialog] =

    useState(false);

  const [assessmentHistoryData, setAssessmentHistoryData] = useState([]);

  const [loadingTeamHistory, setLoadingTeamHistory] = useState(false);

  const [openTeamHistoryDialog, setOpenTeamHistoryDialog] = useState(false);

  const [teamHistoryData, setTeamHistoryData] = useState([]);

  const [loadingInternationalDetails, setLoadingInternationalDetails] =

    useState(false);

  const [openInternationalDetails, setOpenInternationalDetails] =

    useState(false);

  const [internationalDetails, setInternationalDetails] = useState([]);

  const [talents, setTalents] = useState<TotalTalent[]>([]);

  const [loading, setLoading] = useState<boolean>(true);

  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState<number>(1);

  const [totalPages, setTotalPages] = useState<number>(1);

  const [totalCount, setTotalCount] = useState<number>(0);

  const [filters, setFilters] = useState<FilterParams>({

    hyiId: "",

    name: "",

    email: "",

    talentOpStatus: "",

    clickable: "",

    phoneNumber: "",

    country: "",

    experienceFrom: undefined,

    experienceTo: undefined,

    designation: "",

    gender: "",

    technicalSkills: [],

    employmentPreference: "",

    timeZone: "",

    salaryFrom: "",

    salaryTo: "",

    salaryPerMonthFrom: "",

    salaryPerMonthTo: "",

    registedAtFrom: "",

    registedAtTo: "",

    isOtpVerified: "",

    talentFormIndex: undefined,

    followupDateFrom: "",

    followupDateTo: "",

  });

  const [dateRange, setDateRange] = useState<DateRange>({

    from: undefined,

    to: undefined,

  });

  const [followUpDateRange, setFollowUpDateRange] = useState<DateRange>({

    from: undefined,

    to: undefined,

  });

  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);

  const [columns, setColumns] = useState<Column[]>(DEFAULT_COLUMNS);

  const [isClient, setIsClient] = useState(false);

  const isResettingRef = useRef(false);

  const talentBreadcrumbs = {

    parents: [

      {

        id: 1,

        name: "Dashboard",

        isDashboard: true,

      },

    ],

    title: "All Talents",

  };

  useEffect(() => {

    setIsClient(true);

    const savedColumns = loadColumnsFromStorage();

    setColumns(savedColumns);

  }, []);

  useEffect(() => {

    const urlParams = new URLSearchParams(window.location.search);

    const clickableParam = urlParams.get("clickable");

    if (clickableParam) {

      setFilters((prevFilters) => ({

        ...prevFilters,

        clickable: clickableParam,

      }));

      setCurrentPage(1);

      fetchTalents(1, { ...filters, clickable: clickableParam });

    } else {

      fetchTalents(1);

    }

  }, []);

  useEffect(() => {

    if (

      currentPage > 1 ||

      !new URLSearchParams(window.location.search).get("clickable")

    ) {

      fetchTalents(currentPage);

    }

  }, [currentPage]);

  useEffect(() => {

    if (isResettingRef.current) {

      fetchTalents(1);

      isResettingRef.current = false;

    }

  }, [filters]);

  const fetchWalletHistory = async (userId: string) => {

    setLoadingWalletHistory(true);

    try {

      const history = await talentApi.getTalentWalletHistory({ userId });

      setWalletHistoryData(history.data || []);

      setOpenWalletHistoryDialog(true);

    } catch (error) {

      console.error("Failed to fetch wallet history:", error);

      setError("Failed to fetch wallet history");

    } finally {

      setLoadingWalletHistory(false);

    }

  };

  const getSkillName = (

  skill: string | TechnicalSkill

): string => {

  if (typeof skill === "string") {

    return skill;

  }

  return skill?.skill || "N/A";

};

  const getDisplayValue = (value: unknown): string => {
    if (value === null || value === undefined) return "N/A";

    if (typeof value === "string" || typeof value === "number") {
      return String(value);
    }

    if (typeof value === "object") {
      const obj = value as Record<string, unknown>;
      const displayValue =
        obj.name ?? obj.title ?? obj.label ?? obj.value ?? obj.skill;

      return displayValue !== null && displayValue !== undefined
        ? String(displayValue)
        : "N/A";
    }

    return String(value);
  };

  const fetchTaskHistory = async (userId: string) => {

    setLoadingTaskHistory(true);

    try {

      const history = await talentApi.getTalentTaskHistory({ userId });

      setTaskHistoryData(history.data || []);

      setOpenTaskHistoryDialog(true);

    } catch (error) {

      console.error("Failed to fetch task history:", error);

      setError("Failed to fetch task history");

    } finally {

      setLoadingTaskHistory(false);

    }

  };

  const fetchTeamHistory = async (userId: string) => {

    setLoadingTeamHistory(true);

    try {

      const history = await talentApi.getTalentTeamHistory({ userId });

      setTeamHistoryData(history.data || []);

      setOpenTeamHistoryDialog(true);

    } catch (error) {

      console.error("Failed to fetch team history:", error);

      setError("Failed to fetch team history");

    } finally {

      setLoadingTeamHistory(false);

    }

  };

  const fetchProjectHistory = async (userId: string) => {

    setLoadingProjectHistory(true);

    try {

      const history = await talentApi.getTalentProjectHistory({ userId });

      setProjectHistoryData(history.data || []);

      setOpenProjectHistoryDialog(true);

    } catch (error) {

      console.error("Failed to fetch project history:", error);

      setError("Failed to fetch project history");

    } finally {

      setLoadingProjectHistory(false);

    }

  };

  const fetchAssessmentHistory = async (userId: string) => {

    setLoadingAssessmentHistory(true);

    try {

      const history = await talentApi.getTalentAssessmentHistory({ userId });

      setAssessmentHistoryData(history.data || []);

      setOpenAssessmentHistoryDialog(true);

    } catch (error) {

      console.error("Failed to fetch assessment history:", error);

      setError("Failed to fetch assessment history");

    } finally {

      setLoadingAssessmentHistory(false);

    }

  };

  const fetchInternationalDetails = async (userId: string) => {

    setLoadingInternationalDetails(true);

    try {

      const response = await talentApi.getTalentInternationalDetails({

        userId,

      });

      setInternationalDetails(response.data || []);

      setOpenInternationalDetails(true);

    } catch (error) {

      console.error("Failed to fetch international details:", error);

      setError("Failed to fetch international details");

    } finally {

      setLoadingInternationalDetails(false);

    }

  };

  const handleFilterChange = (

    key: keyof FilterParams,

    value: string | number | string[]

  ) => {

    setFilters((prev) => ({

      ...prev,

      [key]: value,

    }));

  };

  const handleDateFilterChange = (range: DateRange) => {

    setDateRange(range);

    const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";

    const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";

    setFilters((prev) => ({

      ...prev,

      registedAtFrom: fromDate,

      registedAtTo: fromDate === toDate ? "" : toDate,

    }));

  };

  const handleFollowUpDateFilterChange = (range: DateRange) => {

    setFollowUpDateRange(range);

    const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";

    const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";

    setFilters((prev) => ({

      ...prev,

      followupDateFrom: fromDate,

      followupDateTo: fromDate === toDate ? "" : toDate,

    }));

  };

  const applyFilters = () => {

    setCurrentPage(1);

    fetchTalents(1);

  };

  const resetFilters = () => {

    const urlParams = new URLSearchParams(window.location.search);

    const originalClickable = urlParams.get("clickable") || "";

    isResettingRef.current = true;

    setFilters({

      hyiId: "",

      name: "",

      email: "",

      talentOpStatus: "",

      registedAtFrom: "",

      registedAtTo: "",

      phoneNumber: "",

      country: "",

      experienceFrom: undefined,

      experienceTo: undefined,

      designation: "",

      gender: "",

      employmentPreference: "",

      technicalSkills: [],

      timeZone: "",

      salaryFrom: "",

      salaryTo: "",

      salaryPerMonthFrom: "",

      salaryPerMonthTo: "",

      clickable: originalClickable,

      isOtpVerified: "",

      talentFormIndex: undefined,

      followupDateFrom: "",

      followupDateTo: "",

    });

    setDateRange({ from: undefined, to: undefined });

    setFollowUpDateRange({ from: undefined, to: undefined });

    setCurrentPage(1);

  };

  const toggleColumnVisibility = (columnId: string) => {

    setColumns((prevColumns) => {

      const newColumns = prevColumns.map((column) =>

        column.id === columnId

          ? { ...column, visible: !column.visible }

          : column

      );

      if (isClient) {

        saveColumnsToStorage(newColumns);

      }

      return newColumns;

    });

  };

  const toggleSelectAll = () => {

    const allVisible = columns.every((col) => col.visible);

    setColumns((prevColumns) => {

      const newColumns = prevColumns.map((column) => ({

        ...column,

        visible: !allVisible,

      }));

      if (isClient) {

        saveColumnsToStorage(newColumns);

      }

      return newColumns;

    });

  };

  const resetColumnVisibility = () => {

    setColumns((prevColumns) => {

      const newColumns = prevColumns.map((column) => ({

        ...column,

        visible: true,

      }));

      if (isClient) {

        saveColumnsToStorage(newColumns);

      }

      return newColumns;

    });

  };

 const fetchTalents = async (

  page: number,

  customFilters?: FilterParams

): Promise<void> => {

  setLoading(true);

  setError(null);

  try {

    const filtersToUse = customFilters || filters;

    const response = await talentApi.getTotalTalents(

      token,

      page,

      filtersToUse

    );

    console.log("TOTAL TALENTS RESPONSE:", response);

    /*

     * Current backend response:

     *

     * {

     *   success: true,

     *   data: [...],

     *   total: 1,

     *   count: 1,

     *   currentPage: 1,

     *   page: 1,

     *   limit: 10,

     *   totalPages: 1

     * }

     */

    const talentList = Array.isArray(response?.data)

      ? response.data

      : Array.isArray(response?.talentList)

        ? response.talentList

        : [];

    const total =

      response?.total ??

      response?.totalCount ??

      response?.count ??

      talentList.length;

    const pages =

      response?.totalPages ?? 1;

    const activePage =

      response?.currentPage ??

      response?.page ??

      page;

    setTalents(talentList);

    setTotalCount(total);

    setTotalPages(pages);

    setCurrentPage(activePage);

    if (talentList.length === 0) {

      setError("No talent data found");

    }

  } catch (error) {

    console.error(

      "Error fetching talents:",

      error

    );

    setTalents([]);

    setTotalCount(0);

    setTotalPages(1);

    setError("Failed to fetch talents");

  } finally {

    setLoading(false);

  }

};

  const handleExport = async () => {

    setLoading(true);

    try {

      // Ensure export flag is always present and true

      const exportFilters = {

        ...filters,

        export: true, // Always pass export: true

      };

      const blob = await talentApi.getTotalTalents(token, 1, exportFilters);

      // Download the file

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = `talents_export_${

        new Date().toISOString().split("T")[0]

      }.csv`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (error) {

      console.error("Export failed:", error);

      setError("Failed to export talent data");

    } finally {

      setLoading(false);

    }

  };

  const handleDownloadResumes = async (talentIds?: string[]) => {

    const idsToDownload = (

      talentIds && talentIds.length > 0 ? talentIds : selectedTalents

    ).filter((id) => {

      const talent = talents.find((t) => t._id === id);

      return talent && talent.resume;

    });

    if (idsToDownload.length === 0) {

      alert("Please select at least one talent with resume to download.");

      return;

    }

    setLoading(true);

    try {

      await talentApi.downloadResumes(idsToDownload);

    } catch (error) {

      console.error("Failed to download resumes:", error);

      setError("Failed to download resumes");

    } finally {

      setLoading(false);

    }

  };

  const handlePageChange = (page: number) => {

    setCurrentPage(page);

  };

  const formatSalary = (preference?: Preference): string => {

    if (!preference) return "N/A";

    const { desiredSalary, desiredSalaryPerMonth, employmentPreference } =

      preference;

    const formatAmount = (salary: SalaryInfo | undefined, unit: string) => {

      if (!salary) return null;

      const { currency = "", price } = salary;

      const numericPrice = Number(price);

      if (!price || isNaN(numericPrice) || numericPrice === 0) return null;

      const currencySymbol = currency.includes("₹")

        ? "₹"

        : currency.includes("$")

        ? "$"

        : currency || "$"; // Default to $

      return `${currencySymbol} ${numericPrice}/${unit}`;

    };

    const hourly = formatAmount(desiredSalary, "hour");

    const monthly = formatAmount(desiredSalaryPerMonth, "month");

    if (employmentPreference?.toLowerCase().includes("full") && monthly) {

      return monthly;

    }

    if (employmentPreference?.toLowerCase().includes("part") && hourly) {

      return hourly;

    }

    if (employmentPreference?.toLowerCase().includes("both")) {

      const parts = [];

      if (hourly) parts.push(hourly);

      if (monthly) parts.push(monthly);

      return parts.length ? parts.join(", ") : "N/A";

    }

    return hourly || monthly || "N/A";

  };

  const getLocation = (talent: TotalTalent): string => {

    const parts: string[] = [];

    if (talent.city) parts.push(talent.city);

    if (talent.country) parts.push(talent.country);

    return parts.length ? parts.join(", ") : "N/A";

  };

  const formatBoolean = (value?: boolean): JSX.Element => {

    if (value === undefined || value === null) {

      return <span>N/A</span>;

    }

    return value ? (

      <Check className="h-6 w-6 text-green-500" />

    ) : (

      <X className="h-5 w-5 text-red-500" />

    );

  };

  const formatWorkHours = (preference?: Preference): string => {

    const { from, to } = preference?.availableHours || {};

    if (!from || !to) return "N/A";

    return `${from} - ${to}`;

  };

  const handleViewProfile = (candidateId?: string) => {

    if (!candidateId) return;

    setSelectedCandidateId(candidateId);

    setOpenViewProfileDialog(true);

  };

  const handleEditProfile = (candidateId?: string) => {

    router.push(`/talent/${candidateId}/editTalent`);

  };

  const handleDelete = (candidateId?: string) => {

    if (!candidateId) return;

    setSelectedCandidateId(candidateId);

    setOpenDeleteTalentDialog(true);

  };

  const handleFeedback = (candidateId?: string) => {

    if (!candidateId) return;

    setSelectedCandidateId(candidateId);

    setOpen(true);

  };

  const handleFeedbackList = (candidateId?: string) => {

    if (!candidateId) return;

    setSelectedCandidateId(candidateId);

    setOpenFeedbackListDialog(true);

  };

  const renderColumnHeaders = () => {

    return (

      <TableRow className="w-full">

        <TableHead className="md:sticky md:left-0 md:z-20 bg-gray-100">

          <div className="pt-3 pl-1 pr-3 pb-1">

            <Checkbox

              className="cursor-pointer"

              onCheckedChange={(value) =>

                setSelectedTalents(

                  value

                    ? talents.filter((t) => t._id && t.resume).map((t) => t._id)

                    : []

                )

              }

              checked={

                selectedTalents.length > 0 &&

                selectedTalents.length ===

                  talents.filter((t) => t._id && t.resume).length

              }

              aria-label="Select all"

            />

          </div>

        </TableHead>

        {columns.map(

          (column) =>

            column.visible && (

              <TableHead

                key={column.id}

                className={`${

                  column.width

                } text-gray-500 bg-gray-100 font-semibold ${

                  column.id === "sno"

                    ? "md:sticky md:left-[40px] md:z-20 bg-gray-100"

                    : column.id === "registedAt"

                    ? "md:sticky md:left-[80px] md:z-20 bg-gray-100"

                    : column.id === "id"

                    ? "md:sticky md:left-[185px] md:z-20 bg-gray-100"

                    :  column.id === "name"

                    ? "md:sticky md:left-[265px] md:z-20 bg-gray-100"

                    : ""

                }`}

              >

                {column.title}

              </TableHead>

            )

        )}

      </TableRow>

    );

  };

  const renderOtpStatus = (

    isOtpVerified: string | boolean | undefined | null

  ) => {

    const isVerified = isOtpVerified === "true" || isOtpVerified === true;

    const isFalse = isOtpVerified === "false" || isOtpVerified === false;

    if (isVerified) {

      return <Check className="h-6 w-6 text-green-500" />;

    } else if (isFalse) {

      return <X className="h-5 w-5 text-red-500" />;

    } else {

      return <span>N/A</span>;

    }

  };

  const renderTableRow = (talent: TotalTalent) => {

    const isSelected = selectedTalents.includes(talent._id);

    return (

      <TableRow className="items-center" key={talent?.user}>

        <TableCell className="px-3 py-2 md:sticky md:left-0 md:z-10 md:bg-white">

          <Checkbox

            className="cursor-pointer"

            checked={isSelected}

            disabled={!talent._id || !talent.resume}

            onCheckedChange={(value) => {

              if (!talent._id || !talent.resume) return;

              setSelectedTalents((prev) =>

                value

                  ? [...prev, talent._id]

                  : prev.filter((id) => id !== talent._id)

              );

            }}

            aria-label="Select row"

          />

        </TableCell>

        {columns.find((col) => col.id === "sno")?.visible && (

          <TableCell className="px-3 py-2 md:sticky md:left-[40px] md:z-10 md:bg-white">

            {(currentPage - 1) * 50 + talents.indexOf(talent) + 1}

          </TableCell>

        )}

        {columns.find((col) => col.id === "registedAt")?.visible && (

          <TableCell className="px-3 py-2 md:sticky md:left-[80px] md:z-10 md:bg-white">

            <div>{formatDateWithTime(talent.registedAt).date}</div>

            <div className="text-xs text-gray-500">

              {formatDateWithTime(talent.registedAt).time}

            </div>

          </TableCell>

        )}

        {columns.find((col) => col.id === "id")?.visible && (

          <TableCell className="px-3 py-2 md:sticky md:left-[185px] md:z-10 md:bg-white">

            {talent.hyiId || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "name")?.visible && (

          <TableCell

            title={talent?.fullName}

            className="px-3 py-2 capitalize md:sticky md:left-[265px] md:z-10 md:bg-white"

          >

            {truncateText(talent.fullName, 20) || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "phone")?.visible && (

          <TableCell className="px-3 py-2">

            <div className="flex items-center gap-1 text-sm">

              <Phone className="h-3 w-3" />

              {talent.phoneNumber || "N/A"}

            </div>

          </TableCell>

        )}

        {columns.find((col) => col.id === "aadharVerified")?.visible && (

          <TableCell className="px-3 py-2">

            {formatBoolean(talent.aadharCardNumberVerified)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "panVerified")?.visible && (

          <TableCell className="px-3 py-2">

            {formatBoolean(talent.panCardVerified)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "phoneVerified")?.visible && (

          <TableCell className="px-3 py-2">

            {formatBoolean(talent.phoneNumberVerify)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "internationalIdVerified")

          ?.visible && (

          <TableCell className="px-3 py-2">

            <button

              onClick={() => fetchInternationalDetails(talent?.user)}

              className="hover:text-blue-600 hover:underline cursor-pointer"

              disabled={loadingInternationalDetails}

            >

              {formatBoolean(talent?.internationalIdVerified)}

            </button>

          </TableCell>

        )}

        {columns.find((col) => col.id === "assessmentHistory")?.visible && (

          <TableCell className="px-3 py-2">

            <button

              onClick={() => fetchAssessmentHistory(talent?._id)}

              className="hover:text-blue-600 hover:underline cursor-pointer disabled:cursor-not-allowed"

              disabled={loadingAssessmentHistory || !talent?._id}

            >

              {formatBoolean(talent?.assessmentTaken)}

            </button>

          </TableCell>

        )}

        {columns.find((col) => col.id === "talentScreening")?.visible && (

          <TableCell className="px-3 py-2">

            {formatBoolean(talent.talentScreeningInterview)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "otpVerified")?.visible && (

          <TableCell className="px-3 py-2">

            {renderOtpStatus(talent?.isOtpVerified)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "formDropped")?.visible && (

          <TableCell className="px-3 py-2">

            {{

              1: "Basic Details",

              2: "Work Experience",

              3: "Education Details",

              4: "Additional Details",

            }[talent?.talentFormIndex] || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "email")?.visible && (

          <TableCell title={talent?.email} className="px-3 py-2">

            {truncateText(talent.email, 20) || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "dateOfBirth")?.visible && (

          <TableCell className="px-3 py-2">

            {formatDate(talent.dateOfBirth)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "gender")?.visible && (

          <TableCell className="px-3 py-2 capitalize">

            {talent.gender || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "designation")?.visible && (

          <TableCell className="px-3 py-2 capitalize">

            {truncateText(talent?.latestDesignation, 25) || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "experience")?.visible && (

          <TableCell className="px-3 py-2">

            {talent?.overAllExperience !== undefined &&

            talent?.overAllExperience !== null

              ? Number.isInteger(Number(talent.overAllExperience))

                ? Number(talent.overAllExperience)

                : Number(talent.overAllExperience).toFixed(1)

              : "0"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "location")?.visible && (

          <TableCell className="px-3 py-2">

            {truncateText(getLocation(talent), 30)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "timeZone")?.visible && (

          <TableCell className="px-3 py-2">

            {talent?.preference?.timeZone || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "salary")?.visible && (

          <TableCell className="px-3 py-2">

            {formatSalary(talent.preference)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "wallet")?.visible && (

          <TableCell className="px-3 py-2">

            <button

              onClick={() => fetchWalletHistory(talent?._id)}

              className={cn(

                "cursor-pointer px-0 underline-offset-2",

                loadingWalletHistory || !talent?._id

                  ? "text-gray-400 cursor-not-allowed"

                  : "hover:text-blue-600 hover:underline text-black"

              )}

              disabled={loadingWalletHistory || !talent?._id}

            >

              ${talent.walletBalance || 0}

            </button>

          </TableCell>

        )}

        {columns.find((col) => col.id === "status")?.visible && (

          <TableCell className="px-3 py-2">

            <span

              className={cn(

                "capitalize px-2 py-1 rounded-full text-xs flex justify-center items-center text-center font-semibold w-22",

                getStatusStyles(talent.talentOpStatus || "")

              )}

            >

              {truncateText(talent.talentOpStatus, 15) || "N/A"}

            </span>

          </TableCell>

        )}

        {columns.find((col) => col.id === "updatedAt")?.visible && (

          <TableCell className="px-3 py-2">

            <div>{formatDateWithTime(talent.updatedAt).date}</div>

            <div className="text-xs text-gray-500">

              {formatDateWithTime(talent.updatedAt).time}

            </div>

          </TableCell>

        )}

        {columns.find((col) => col.id === "followup")?.visible && (

          <TableCell className="px-3 py-2">

            <div>{formatDateWithTime(talent.followupDate).date}</div>

            <div className="text-xs text-gray-500">

              {formatDateWithTime(talent.followupDate).time}

            </div>

          </TableCell>

        )}

        {columns.find((col) => col.id === "rating")?.visible && (

          <TableCell className="px-3 py-2">

            {talent.talentRating ? `${talent.talentRating}/5` : "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "deviceInfo")?.visible && (

          <TableCell className="px-3 py-2" title={talent.deviceInfo}>

            {extractBrowserInfo(talent.deviceInfo)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "employmentPref")?.visible && (

          <TableCell className="px-3 py-2">

            {talent.preference?.employmentPreference || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "workHours")?.visible && (

          <TableCell className="px-3 py-2">

            {formatWorkHours(talent.preference)}

          </TableCell>

        )}

        {columns.find((col) => col.id === "preferredLanguage")?.visible && (

          <TableCell className="px-3 py-2">

            {talent.preference?.preferredLanguage || "N/A"}

          </TableCell>

        )}

        {columns.find((col) => col.id === "workPreference")?.visible && (

          <TableCell className="px-3 py-2">

            <div className="text-sm">

              {talent.preference?.workPreference &&

              talent.preference.workPreference.length > 0 ? (

                <div className="flex flex-wrap gap-1 max-w-[250px]">

                  {talent.preference.workPreference

                    .slice(0, 2)

                    .map((preference, idx) => (

                      <Badge

                        key={idx}

                        variant="secondary"

                        className="capitalize bg-gray-100 text-gray-700 font-medium text-xs"

                      >

                        {getDisplayValue(preference)}

                      </Badge>

                    ))}

                  {talent.preference.workPreference.length > 2 && (

                    <Popover>

                      <PopoverTrigger asChild>

                        <Button

                          variant="link"

                          className="text-xs text-gray-500 hover:text-blue-600 p-0 h-auto hover:underline"

                        >

                          +{talent.preference.workPreference.length - 2} more

                        </Button>

                      </PopoverTrigger>

                      <PopoverContent className="w-auto p-2">

                        <div className="flex flex-wrap gap-1 max-w-[250px]">

                          {talent.preference.workPreference.map(

                            (preference, idx) => (

                              <Badge

                                key={idx}

                                variant="secondary"

                                className="capitalize bg-gray-100 text-gray-700 font-medium text-xs"

                              >

                                {getDisplayValue(preference)}

                              </Badge>

                            )

                          )}

                        </div>

                      </PopoverContent>

                    </Popover>

                  )}

                </div>

              ) : (

                "N/A"

              )}

            </div>

          </TableCell>

        )}

        {columns.find((col) => col.id === "technicalSkills")?.visible && (

          <TableCell className="px-3 py-2">

            <div className="text-sm">

              {talent?.technicalSkills && talent.technicalSkills.length > 0 ? (

                <div className="flex flex-wrap gap-1 max-w-[250px]">

                  {talent.technicalSkills.slice(0, 2).map((skill, idx) => (

                    <Badge

                      key={idx}

                      variant="secondary"

                      className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"

                    >

                      {truncateText(getSkillName(skill), 25)}

                    </Badge>

                  ))}

                  {talent.technicalSkills.length > 2 && (

                    <Popover>

                      <PopoverTrigger asChild>

                        <Button

                          variant="link"

                          className="text-xs text-gray-500 hover:text-blue-600 p-0 h-auto hover:underline"

                        >

                          +{talent.technicalSkills.length - 2} more

                        </Button>

                      </PopoverTrigger>

                      <PopoverContent className="w-auto p-2">

                        <div className="flex flex-wrap gap-1 max-w-[250px]">

                          {talent.technicalSkills.map((skill, idx) => (

                            <Badge

                              key={idx}

                              variant="secondary"

                              className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"

                            >

                              {getSkillName(skill)}

                            </Badge>

                          ))}

                        </div>

                      </PopoverContent>

                    </Popover>

                  )}

                </div>

              ) : (

                "N/A"

              )}

            </div>

          </TableCell>

        )}

        {columns.find((col) => col.id === "taskHistory")?.visible && (

          <TableCell className="px-3 py-2">

            <button

              onClick={() => fetchTaskHistory(talent?._id)}

              className={cn(

                "cursor-pointer px-0 underline-offset-2",

                loadingTaskHistory || !talent?._id

                  ? "text-gray-400 cursor-not-allowed"

                  : "hover:text-blue-600 hover:underline text-black"

              )}

              disabled={loadingTaskHistory || !talent?._id}

            >

              {talent?.taskCount || 0} Tasks

            </button>

          </TableCell>

        )}

        {columns.find((col) => col.id === "teamHistory")?.visible && (

          <TableCell className="px-3 py-2">

            <button

              onClick={() => fetchTeamHistory(talent?._id)}

              className={cn(

                "cursor-pointer px-0 underline-offset-2",

                loadingTeamHistory || !talent?._id

                  ? "text-gray-400 cursor-not-allowed"

                  : "hover:text-blue-600 hover:underline text-black"

              )}

              disabled={loadingTeamHistory || !talent?._id}

            >

              {talent?.teamCount || 0} Teams

            </button>

          </TableCell>

        )}

        {columns.find((col) => col.id === "projectHistory")?.visible && (

          <TableCell className="px-3 py-2">

            <button

              onClick={() => fetchProjectHistory(talent?._id)}

              className={cn(

                "cursor-pointer px-0 underline-offset-2",

                loadingProjectHistory || !talent?._id

                  ? "text-gray-400 cursor-not-allowed"

                  : "hover:text-blue-600 hover:underline text-black"

              )}

              disabled={loadingProjectHistory || !talent?._id}

            >

              {talent?.projectCount || 0} Projects

            </button>

          </TableCell>

        )}

        {columns.find((col) => col.id === "action")?.visible && (

          <TableCell className="px-3 py-2">

            <div className="flex gap-1">

              <Button

                onClick={() => handleViewProfile(talent?._id)}

                size="icon"

                className="mx-1 rounded-xl px-2 py-2"

                variant="ghost"

                title="View Profile"

                disabled={!talent._id}

              >

                <Eye className="h-4 w-4" />

              </Button>

              <Button

                onClick={() => handleEditProfile(talent?._id)}

                size="icon"

                className="mx-1 rounded-xl px-2 py-2"

                variant="ghost"

                title="Edit Profile"

                disabled={!talent._id}

              >

                <Pencil className="h-4 w-4" />

              </Button>

              <Button

                onClick={() => handleFeedback(talent?._id)}

                className="mx-1 rounded-xl px-2 py-2"

                size="icon"

                variant="ghost"

                title="Add Follow Up"

                disabled={!talent._id}

              >

                <MessageCircle className="h-4 w-4" />

              </Button>

              <Button

                onClick={() => handleFeedbackList(talent?._id)}

                className="mx-1 rounded-xl px-2 py-2"

                size="icon"

                variant="ghost"

                title="View Follow Up List"

                disabled={!talent._id}

              >

                <Logs className="h-4 w-4" />

              </Button>

              <Button

                onClick={() => handleDownloadResumes([talent._id])}

                className="mx-1 rounded-xl px-2 py-2"

                size="icon"

                variant="ghost"

                title="Download Resume"

                disabled={!talent._id || !talent.resume}

              >

                <Download className="h-4 w-4" />

              </Button>

              <Button

                onClick={() => router.push(`/public-profile/${talent?.user}`)}

                className="mx-1 rounded-xl px-2 py-2"

                size="icon"

                variant="ghost"

                title="View & Share Public Profile"

                disabled={!talent._id}

              >

                <Share2 className="h-4 w-4" />

              </Button>

              <Button

                onClick={() => handleDelete(talent?.user || talent?._id)}

                className="mx-1 rounded-xl px-2 py-2"

                size="icon"

                variant="ghost"

                title="Delete"

              >

                <Trash2 className="h-4 w-4" />

              </Button>

            </div>

          </TableCell>

        )}

      </TableRow>

    );

  };

  return (

    <>

      <Crumbs crumbs={talentBreadcrumbs} />

      <div className="flex justify-between p-4 pb-0">

        <div className="">

          <CardTitle className="text-brand-600">Total Talents</CardTitle>

          <CardDescription className="mt-2">

            View talents who have started but not completed their onboarding

            process. These users have registered but have not finished setting

            up their profiles.

          </CardDescription>

        </div>

      </div>

      <FilterTotalTalentsCard

        filters={filters}

        dateRange={dateRange}

        followUpDateRange={followUpDateRange}

        filterCollapsed={filterCollapsed}

        opStatus={opStatus}

        onFilterChange={handleFilterChange}

        onDateFilterChange={handleDateFilterChange}

        onFollowUpDateFilterChange={handleFollowUpDateFilterChange}

        onFilterCollapsedChange={setFilterCollapsed}

        onApplyFilters={applyFilters}

        onResetFilters={resetFilters}

        onExport={handleExport}

      />

      <Card className="m-4 mt-0">

        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">

          <div className="flex-1 min-w-0">

            <CardTitle className="text-brand-600">Total Talent List</CardTitle>

            <CardDescription className="mt-2">

              Showing {talents.length} talents of {totalCount} total entries |

              Page {currentPage} of {totalPages}

            </CardDescription>

          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">

            <Button

              variant="ghost"

              size="sm"

              className="rounded-xl w-full sm:w-auto"

              title={

                selectedTalents.length > 0

                  ? `Download ${selectedTalents.length} selected resumes`

                  : "Select talents to download"

              }

              onClick={() => handleDownloadResumes()}

              disabled={

                loading ||

                selectedTalents

                  .map((id) => talents.find((t) => t._id === id))

                  .filter((t) => t && t.resume).length === 0

              }

            >

              <Download className="h-4 w-4" />

              Download

              {selectedTalents.length > 0 && ` (${selectedTalents.length})`}

            </Button>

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

                <User className="h-8 w-8 animate-spin mx-auto mb-2" />

                Loading total talents...

              </div>

            </div>

          ) : error ? (

            <div className="flex justify-center items-center h-40 text-red-500">

              {error}

            </div>

          ) : (

            <>

              <div className="overflow-x-auto max-w-full">

                <Table className="p-4 relative">

                  <TableHeader>{renderColumnHeaders()}</TableHeader>

                  <TableBody>

                    {talents.length > 0 ? (

                      talents.map((talent) => renderTableRow(talent))

                    ) : (

                      <TableRow>

                        <TableCell colSpan={12} className="text-center py-10">

                          No talent records found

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

                totalItems={totalCount}

                itemsPerPage={50}

                className="mt-4"

              />

            </>

          )}

        </CardContent>

      </Card>

      <FeedBackDialog

        open={open}

        onClose={() => setOpen(false)}

        selectedCandidateId={selectedCandidateId}

        fetchTalents={fetchTalents}

        currentPage={currentPage}

      />

      <ViewProfileDialog

        open={openViewProfileDialog}

        onClose={() => setOpenViewProfileDialog(false)}

        selectedCandidateId={selectedCandidateId}

      />

      <DeleteTalentDialog

        open={openDeleteTalentDialog}

        onClose={() => setOpenDeleteTalentDialog(false)}

        selectedCandidateId={selectedCandidateId}

        fetchTalents={fetchTalents}

        currentPage={currentPage}

      />

      <FeedBackListDialog

        open={openFeedbackListDialog}

        onClose={() => setOpenFeedbackListDialog(false)}

        selectedCandidateId={selectedCandidateId}

      />

      <WalletHistoryDialog

        open={openWalletHistoryDialog}

        onClose={() => setOpenWalletHistoryDialog(false)}

        loadingWalletHistory={loadingWalletHistory}

        walletHistoryData={walletHistoryData}

      />

      <TaskHistoryDialog

        open={openTaskHistoryDialog}

        onClose={() => setOpenTaskHistoryDialog(false)}

        loadingTaskHistory={loadingTaskHistory}

        taskHistoryData={taskHistoryData}

      />

      <ProjectHistoryDialog

        open={openProjectHistoryDialog}

        onClose={() => setOpenProjectHistoryDialog(false)}

        loadingProjectHistory={loadingProjectHistory}

        ProjectHistoryData={projectHistoryData}

      />

      <AssessmentHistoryDialog

        open={openAssessmentHistoryDialog}

        onClose={() => setOpenAssessmentHistoryDialog(false)}

        loadingAssessmentHistory={loadingAssessmentHistory}

        assessmentHistoryData={assessmentHistoryData}

      />

      <TeamHistoryDialog

        open={openTeamHistoryDialog}

        onClose={() => setOpenTeamHistoryDialog(false)}

        loadingTeamHistory={loadingTeamHistory}

        teamHistoryData={teamHistoryData}

      />

      <InternationalDetailsDialog

        open={openInternationalDetails}

        onClose={() => setOpenInternationalDetails(false)}

        loadingInternationalDetails={loadingInternationalDetails}

        internationalDetails={internationalDetails}

      />

    </>

  );

}
