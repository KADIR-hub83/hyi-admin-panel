import { Experience } from "@/components/talent/types/talent.types";

//OP status
export const opStatus = [
  "registered",
  "completed",
  "verified",
  "active",
  "blocked",
];

// Helper function to get op status colors
export const getStatusStyles = (status: string) => {
  const normalizedStatus = status?.trim().toLowerCase();
  switch (normalizedStatus) {
    case "registered":
      return "bg-blue-100 text-blue-800";
    case "completed":
      return "bg-lime-100 text-lime-800";
    case "verified":
      return "bg-green-100 text-green-800";
    case "active":
      return "bg-orange-100 text-orange-800";
    case "blocked":
      return "bg-black text-white";
    default:
      return "bg-gray-200 text-gray-900";
  }
};

// Helper function to format date
export const formatDate = (dateString?: string): string => {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "N/A";
  }
};

export const formatDateWithTime = (
  dateString?: string
): { date: string; time: string } => {
  if (!dateString) return { date: "N/A", time: "" };
  try {
    const date = new Date(dateString);
    const datePart = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const timePart = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return { date: datePart, time: timePart };
  } catch {
    return { date: "N/A", time: "" };
  }
};

//Helper function to format date for input

export const formatDateForInput = (dateString: string): string => {
  if (!dateString) return "";
  // Keep "present" as is for display purposes
  if (dateString === "present") return "";
  // If it's already in YYYY-MM-DD format, return as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString;
  }
  // Handle ISO date format (2025-06-12T00:00:00.000Z)
  if (dateString.includes("T")) {
    return new Date(dateString).toISOString().split("T")[0];
  }
  // Handle "Mar-2023" format - convert to first day of month
  if (/^[A-Za-z]{3}-\d{4}$/.test(dateString)) {
    const [month, year] = dateString.split("-");
    const monthMap: { [key: string]: string } = {
      Jan: "01",
      Feb: "02",
      Mar: "03",
      Apr: "04",
      May: "05",
      Jun: "06",
      Jul: "07",
      Aug: "08",
      Sep: "09",
      Oct: "10",
      Nov: "11",
      Dec: "12",
    };
    return `${year}-${monthMap[month]}-01`;
  }
  return "";
};

//Helper function to get only year from date string
export const getYearFromDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.getFullYear().toString();
};

export const truncateText = (text?: string, maxLength: number = 50): string => {
  if (!text) return "N/A";
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

export const extractBrowserInfo = (deviceInfo?: string): string => {
  if (!deviceInfo) return "N/A";
  const browserMatch = deviceInfo.match(/(Chrome|Firefox|Safari|Edge)\/[\d.]+/);
  const osMatch = deviceInfo.match(/(Windows NT|Mac OS|Linux|Android|iOS)/);
  let result = "";
  if (browserMatch) result += browserMatch[0];
  if (osMatch && browserMatch) result += " on ";
  if (osMatch) result += osMatch[0];
  return result || truncateText(deviceInfo, 30);
};

// Company APIs
type CompanyType = { _id: string; company_type: string };
type BusinessType = { _id: string; business_model: string };
type IndustryType = { _id: string; specialization: string };

export type MetaItem = { _id: string; label: string };
export type QueryType = "companytype" | "businesstype" | "industrytype";

type RawMetaResponse = {
  companyTypes?: CompanyType[];
  businessTypes?: BusinessType[];
  industryTypes?: IndustryType[];
};

const config = {
  companytype: {
    key: "companyTypes",
    labelField: "company_type",
  },
  businesstype: {
    key: "businessTypes",
    labelField: "business_model",
  },
  industrytype: {
    key: "industryTypes",
    labelField: "specialization",
  },
} as const;

export const parseCompanyMetaResponse = <T extends QueryType>(
  queryType: T,
  data: RawMetaResponse
): MetaItem[] => {
  const key = config[queryType].key;
  const labelField = config[queryType].labelField;

  const items = data[key] as Array<
    T extends "companytype"
      ? CompanyType
      : T extends "businesstype"
      ? BusinessType
      : IndustryType
  >;

  return (items || []).map((item) => ({
    _id: item._id,
    label: item[labelField as keyof typeof item] as string, // ✅ the fix
  }));
};

// Talent Columns

export const TALENT_DEFAULT_COLUMNS = [
  { id: "sno", title: "S.No", visible: true, width: "w-[40px]" },
  {
    id: "registedAt",
    title: "Registered Date",
    visible: true,
    width: "w-[150px]",
  },
  { id: "id", title: "HYI ID", visible: true, width: "w-[100px]" },
  { id: "name", title: "Name", visible: true, width: "w-[180px]" },
  {
    id: "phone",
    title: "Phone Number",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "aadharVerified",
    title: "Aadhar Verified",
    visible: true,
    width: "w-[130px]",
  },
  {
    id: "panVerified",
    title: "PAN Verified",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "phoneVerified",
    title: "PhoneNo Verified",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "internationalIdVerified",
    title: "InternationalId Verified",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "assessmentHistory",
    title: "Assessment History",
    visible: true,
    width: "w-[170px]",
  },
  {
    id: "talentScreening",
    title: "Screening Interview",
    visible: true,
    width: "w-[140px]",
  },
  { id: "email", title: "Email", visible: true, width: "w-[150px]" },
  {
    id: "dateOfBirth",
    title: "Date of Birth",
    visible: true,
    width: "w-[130px]",
  },
  { id: "gender", title: "Gender", visible: true, width: "w-[100px]" },
  {
    id: "designation",
    title: "Designation",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "experience",
    title: "Experience",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "location",
    title: "Location",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "timeZone",
    title: "Time Zone",
    visible: true,
    width: "w-[150px]",
  },
  { id: "salary", title: "Salary", visible: true, width: "w-[120px]" },
  { id: "wallet", title: "Wallet", visible: true, width: "w-[100px]" },
  { id: "status", title: "Status", visible: true, width: "w-[100px]" },
  {
    id: "updatedAt",
    title: "Updated Date",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "followup",
    title: "Followup Date",
    visible: true,
    width: "w-[150px]",
  },
  { id: "rating", title: "Rating", visible: true, width: "w-[100px]" },
  {
    id: "deviceInfo",
    title: "Device Info",
    visible: true,
    width: "w-[250px]",
  },
  {
    id: "employmentPref",
    title: "Employment Preference",
    visible: true,
    width: "w-[180px]",
  },
  {
    id: "workHours",
    title: "Available Hours",
    visible: true,
    width: "w-[140px]",
  },
  {
    id: "preferredLanguage",
    title: "Preferred Language",
    visible: true,
    width: "w-[160px]",
  },
  {
    id: "workPreference",
    title: "Work Preference",
    visible: true,
    width: "w-[250px]",
  },
  {
    id: "technicalSkills",
    title: "Technical Skills",
    visible: true,
    width: "w-[250px]",
  },
  {
    id: "taskHistory",
    title: "Task History",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "teamHistory",
    title: "Team History",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "projectHistory",
    title: "Project History",
    visible: true,
    width: "w-[150px]",
  },
  { id: "action", title: "Action", visible: true, width: "w-[200px]" },
];

// Total Talent Coulmns
export const TOTAL_TALENT_DEFAULT_COLUMNS = [
  { id: "sno", title: "S.No", visible: true, width: "w-[40px]" },
  {
    id: "registedAt",
    title: "Registered Date",
    visible: true,
    width: "w-[150px]",
  },
  { id: "id", title: "HYI ID", visible: true, width: "w-[100px]" },
  { id: "name", title: "Name", visible: true, width: "w-[180px]" },
  {
    id: "phone",
    title: "Phone Number",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "aadharVerified",
    title: "Aadhar Verified",
    visible: true,
    width: "w-[130px]",
  },
  {
    id: "panVerified",
    title: "PAN Verified",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "phoneVerified",
    title: "PhoneNo Verified",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "internationalIdVerified",
    title: "InternationalId Verified",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "assessmentHistory",
    title: "Assessment History",
    visible: true,
    width: "w-[170px]",
  },
  {
    id: "talentScreening",
    title: "Screening Interview",
    visible: true,
    width: "w-[140px]",
  },
  {
    id: "otpVerified",
    title: "OTP Verified",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "formDropped",
    title: "Form Dropped",
    visible: true,
    width: "w-[150px]",
  },
  { id: "email", title: "Email", visible: true, width: "w-[150px]" },
  {
    id: "dateOfBirth",
    title: "Date of Birth",
    visible: true,
    width: "w-[130px]",
  },
  { id: "gender", title: "Gender", visible: true, width: "w-[100px]" },
  {
    id: "designation",
    title: "Designation",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "experience",
    title: "Experience",
    visible: true,
    width: "w-[120px]",
  },
  {
    id: "location",
    title: "Location",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "timeZone",
    title: "Time Zone",
    visible: true,
    width: "w-[150px]",
  },
  { id: "salary", title: "Salary", visible: true, width: "w-[120px]" },
  { id: "wallet", title: "Wallet", visible: true, width: "w-[100px]" },
  { id: "status", title: "Status", visible: true, width: "w-[100px]" },
  {
    id: "updatedAt",
    title: "Updated Date",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "followup",
    title: "Followup Date",
    visible: true,
    width: "w-[150px]",
  },
  { id: "rating", title: "Rating", visible: true, width: "w-[100px]" },
  {
    id: "deviceInfo",
    title: "Device Info",
    visible: true,
    width: "w-[250px]",
  },
  {
    id: "employmentPref",
    title: "Employment Preference",
    visible: true,
    width: "w-[180px]",
  },
  {
    id: "workHours",
    title: "Available Hours",
    visible: true,
    width: "w-[140px]",
  },
  {
    id: "preferredLanguage",
    title: "Preferred Language",
    visible: true,
    width: "w-[160px]",
  },
  {
    id: "workPreference",
    title: "Work Preference",
    visible: true,
    width: "w-[250px]",
  },
  {
    id: "technicalSkills",
    title: "Technical Skills",
    visible: true,
    width: "w-[250px]",
  },
  {
    id: "taskHistory",
    title: "Task History",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "teamHistory",
    title: "Team History",
    visible: true,
    width: "w-[150px]",
  },
  {
    id: "projectHistory",
    title: "Project History",
    visible: true,
    width: "w-[150px]",
  },
  { id: "action", title: "Action", visible: true, width: "w-[200px]" },
];

// Company Columns

export const COMPANY_DEFAULT_COLUMNS = [
  { id: "sno", title: "S.No", visible: true, width: "w-[40px]" },
  {
    id: "registered",
    title: "Registered Date",
    visible: true,
    width: "w-[150px]",
  },
  { id: "id", title: "HYI ID", visible: true, width: "w-[100px]" },
  {
    id: "name",
    title: "Company Name",
    visible: true,
    width: "w-[180px]",
  },
  {
    id: "fullName",
    title: "Signatory Name",
    visible: true,
    width: "w-[10%]",
  },
  {
    id: "userType",
    title: "User Type",
    visible: true,
    width: "w-[15%]",
  },
  {
    id: "email",
    title: "Email",
    visible: true,
    width: "w-[10%]",
  },
  {
    id: "contact",
    title: "Phone Number",
    visible: true,
    width: "w-[12%]",
  },
  {
    id: "country",
    title: "Country",
    visible: true,
    width: "w-[10%]",
  },
  {
    id: "designation",
    title: "Designation",
    visible: true,
    width: "w-[10%]",
  },
  { id: "type", title: "Company Type", visible: true, width: "w-[12%]" },
  { id: "status", title: "Status", visible: true, width: "w-[8%]" },
  {
    id: "tin",
    title: "TIN",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "panCard",
    title: "PAN Card",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "verified",
    title: "Verified",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "projects",
    title: "Project Count",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "teams",
    title: "Team Count",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "talents",
    title: "Talent Count",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "managers",
    title: "Relationship Manager",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "payments",
    title: "Payments",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "updatedAt",
    title: "Updated Date",
    visible: true,
    width: "w-[10%]",
  },
  { id: "address", title: "Address", visible: true, width: "w-[12%]" },
  {
    id: "deviceInfo",
    title: "Device Info",
    visible: true,
    width: "w-[15%]",
  },
  { id: "action", title: "Action", visible: true, width: "w-[12%]" },
];

// Total Company Columns
export const TOTAL_COMPANY_DEFAULT_COLUMNS = [
  { id: "sno", title: "S.No", visible: true, width: "w-[40px]" },
  {
    id: "registered",
    title: "Registered Date",
    visible: true,
    width: "w-[150px]",
  },
  { id: "id", title: "HYI ID", visible: true, width: "w-[100px]" },
  {
    id: "name",
    title: "Company Name",
    visible: true,
    width: "w-[180px]",
  },
  {
    id: "fullName",
    title: "Signatory Name",
    visible: true,
    width: "w-[10%]",
  },
  {
    id: "userType",
    title: "User Type",
    visible: true,
    width: "w-[15%]",
  },
  {
    id: "email",
    title: "Email",
    visible: true,
    width: "w-[10%]",
  },
  {
    id: "contact",
    title: "Phone Number",
    visible: true,
    width: "w-[12%]",
  },
  {
    id: "otpVerified",
    title: "OTP Verified",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "formDropped",
    title: "Form Dropped",
    visible: true,
    width: "w-[12%]",
  },
  {
    id: "country",
    title: "Country",
    visible: true,
    width: "w-[10%]",
  },
  {
    id: "designation",
    title: "Designation",
    visible: true,
    width: "w-[10%]",
  },
  { id: "type", title: "Company Type", visible: true, width: "w-[12%]" },
  { id: "status", title: "Status", visible: true, width: "w-[8%]" },
  {
    id: "tin",
    title: "TIN",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "panCard",
    title: "PAN Card",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "verified",
    title: "Verified",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "projects",
    title: "Project Count",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "teams",
    title: "Team Count",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "talents",
    title: "Talent Count",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "managers",
    title: "Relationship Manager",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "payments",
    title: "Payments",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "updatedAt",
    title: "Updated Date",
    visible: true,
    width: "w-[10%]",
  },
  { id: "address", title: "Address", visible: true, width: "w-[12%]" },
  {
    id: "deviceInfo",
    title: "Device Info",
    visible: true,
    width: "w-[15%]",
  },
  { id: "action", title: "Action", visible: true, width: "w-[12%]" },
];

// Team Columns

export const TEAMS_DEFAULT_COLUMNS = [
  { id: "sno", title: "S.No", visible: true, width: "w-[5%]" },
  { id: "teamId", title: "Team ID", visible: true, width: "w-[10%]" },
  {
    id: "teamName",
    title: "Team Name",
    visible: true,
    width: "w-[15%]",
  },
  {
    id: "companyName",
    title: "Company Name",
    visible: true,
    width: "w-[15%]",
  },
  {
    id: "memberCount",
    title: "Member Count",
    visible: true,
    width: "w-[8%]",
  },
  {
    id: "teamMembers",
    title: "Team Members",
    visible: true,
    width: "w-[20%]",
  },
  {
    id: "manager",
    title: "Relationship Manager",
    visible: true,
    width: "w-[15%]",
  },
  {
    id: "created",
    title: "Created Date",
    visible: true,
    width: "w-[10%]",
  },
  { id: "action", title: "Action", visible: true, width: "w-[5%]" },
];

// Project Columns

export const PROJECT_DEFAULT_COLUMNS = [
  { id: "sno", title: "S.No", visible: true, width: "w-[5%]" },
  { id: "id", title: "Project ID", visible: true, width: "w-[8%]" },
  {
    id: "info",
    title: "Project Name",
    visible: true,
    width: "w-[15%]",
  },
  {
    id: "companyId",
    title: "Company Id",
    visible: true,
    width: "w-[22%]",
  },
  {
    id: "companyName",
    title: "Company Name",
    visible: true,
    width: "w-[22%]",
  },
  {
    id: "signatoryName",
    title: "Signatory Name",
    visible: true,
    width: "w-[22%]",
  },
  {
    id: "emailId",
    title: "Email Id",
    visible: true,
    width: "w-[25%]",
  },
  {
    id: "phoneNumber",
    title: "Phone Number",
    visible: true,
    width: "w-[22%]",
  },
  {
    id: "teamName",
    title: "Team Name",
    visible: true,
    width: "w-[25%]",
  },
  {
    id: "assignedTalents",
    title: "No Of Talents",
    visible: true,
    width: "w-[20%]",
  },
  {
    id: "taskHistory",
    title: "Task History",
    visible: true,
    width: "w-[20%]",
  },
  {
    id: "manager",
    title: "Relationship Manager",
    visible: true,
    width: "w-[12%]",
  },
  {
    id: "created",
    title: "Created Date",
    visible: true,
    width: "w-[10%]",
  },
  {
    id: "status",
    title: "Project Status",
    visible: true,
    width: "w-[20%]",
  },
  { id: "action", title: "Action", visible: true, width: "w-[8%]" },
];

//calculate total years of experience for public profile

const parseCustomDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return null;

  const [rawMonth, yearStr] = dateStr.split("-");
  if (!rawMonth || !yearStr) return null;

  const monthStr = rawMonth
    .trim()
    .slice(0, 3)
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());

  const monthMap: Record<string, number> = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11,
  };

  const month = monthMap[monthStr];
  const year = parseInt(yearStr.trim(), 10);

  if (isNaN(month) || isNaN(year)) return null;

  return new Date(year, month);
};

export const calculateTotalExperience = (experience: Experience[] = []) => {
  if (!Array.isArray(experience)) return "0 months";

  let totalMonths = 0;

  experience.forEach((exp) => {
    const from = parseCustomDate(exp.workSince);
    const to = exp.currentlyWorking
      ? new Date()
      : parseCustomDate(exp.workTill);

    if (!from || !to) return;

    const yearDiff = to.getFullYear() - from.getFullYear();
    const monthDiff = to.getMonth() - from.getMonth();

    totalMonths += yearDiff * 12 + monthDiff + 1; // +1 to include current month
  });

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const yearStr = years > 0 ? `${years} year${years > 1 ? "s" : ""}` : "";
  const monthStr = months > 0 ? `${months} month${months > 1 ? "s" : ""}` : "";

  return [yearStr, monthStr].filter(Boolean).join(" ") || "0 months";
};
