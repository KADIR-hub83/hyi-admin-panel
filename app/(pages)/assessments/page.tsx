"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Label } from "@radix-ui/react-dropdown-menu";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Trash2,
  Clock,
  BookOpen,
  Target,
  Pencil,
  Eye,
} from "lucide-react";
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { assessmentManagementApi } from "@/lib/services/assessmentsManagementApi";
import { MultiSelectWithBadges } from "@/components/ui/multi-select";
import { useSkills } from "@/components/talent/hooks/useSkills";
import { AddAssessmentDialog } from "@/components/assessments/AddAssessmentDialog";
import { EditAssessmentDialog } from "@/components/assessments/EditAssessmentDialog";
import { UploadQuestionsDialog } from "@/components/assessments/UploadQuestionsDialog";
import PaginationComponent from "@/components/ui/pagination-component";
import { truncateText } from "@/lib/config/helperFunctions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Assessment {
  _id: string;
  testName: string;
  testDescription: string;
  totalQuestions: number;
  totalMarks: number;
  timeAllotted: number;
  skillsRequired: string[];
  numberOfAttempts: number;
  numberOfTalents: number;
  createdAt?: string;
  updatedAt?: string;
  logo?: string;
}

interface FilterParams {
  skills?: string[];
}

export default function Assessments() {
  const router = useRouter();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    skills: [],
  });
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState<Assessment | null>(
    null
  );
  const { skills, skillSearchQuery, setSkillSearchQuery } = useSkills();

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Assessments List",
  };

  useEffect(() => {
    fetchAssessments(1, filters);
  }, []);

  useEffect(() => {
    if (
      currentPage > 1 ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      fetchAssessments(currentPage, filters);
    }
  }, [currentPage]);

  const applyFilters = () => {
    const newFilters = {
      skills: selectedSkills,
    };
    setFilters(newFilters);
    setCurrentPage(1);
    fetchAssessments(1, newFilters);
  };

  const resetFilters = () => {
    const clearedFilters = {
      skills: [],
    };
    setSelectedSkills([]);
    setFilters(clearedFilters);
    setCurrentPage(1);
    fetchAssessments(1, clearedFilters);
  };

  const fetchAssessments = async (
    page: number = currentPage,
    customFilters?: FilterParams
  ): Promise<void> => {
    const activeFilters = customFilters ?? filters;
    setLoading(true);
    setError(null);
    try {
      const skillsToUse = activeFilters.skills || [];

      const response = await assessmentManagementApi.getAllAssessments(
        skillsToUse,
        page
      );
      if (response.success && response.data) {
        setAssessments(response.data);
        setTotalPages(response.pagination.totalPages || 1);
        setCurrentPage(response.pagination.page || 1);
        setTotalCount(response.pagination.total || 0);
      } else {
        setAssessments([]);
        setTotalPages(1);
        setCurrentPage(1);
        setTotalCount(0);
        setError("No assessments found or an error occurred.");
      }
    } catch (error) {
      console.error("Error fetching assessments", error);
      toast.error("Failed to fetch assessments");
      setError("Failed to fetch assessments");
      setAssessments([]);
      setTotalPages(1);
      setCurrentPage(1);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  const skillOptions = skills.map((skill) => ({
    value: skill.name,
    label: skill.name,
  }));

  const handleSkillsChange = (skills: string[]) => {
    setSelectedSkills(skills);
  };

  const handleUploadQuestions = () => {
    setIsUploadDialogOpen(true);
  };

  const handleCloseUploadDialog = () => {
    setIsUploadDialogOpen(false);
  };

  const handleAddAssessment = () => {
    setIsAddDialogOpen(true);
  };

  const handleEdit = (assessment: Assessment) => {
    setEditingAssessment(assessment);
    setIsEditDialogOpen(true);
  };

  const handleViewQuestions = (assessmentId: string) => {
    const assessment = assessments.find((a) => a._id === assessmentId);
    const skills = assessment?.skillsRequired?.join(",") || "";
    router.push(
      `/assessments/${assessmentId}/questions?skills=${encodeURIComponent(
        skills
      )}`
    );
  };

  const handleDelete = async (assessmentId: string) => {
    try {
      await assessmentManagementApi.deleteAssessment(assessmentId);
      toast.success("Assessment deleted successfully!");

      // If this was the last item on the current page and we're not on page 1
      if (assessments.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchAssessments(currentPage, filters);
      }
    } catch (error) {
      console.error("Error deleting assessment:", error);
      toast.error("Failed to delete assessment. Please try again.");
    }
  };

  const handleDialogSuccess = () => {
    fetchAssessments(currentPage, filters);
  };

  const handleCloseAddDialog = () => {
    setIsAddDialogOpen(false);
  };

  const handleCloseEditDialog = () => {
    setIsEditDialogOpen(false);
    setEditingAssessment(null);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 pb-0 gap-4">
        <div className="flex-1">
          <CardTitle className="text-brand-600">Assessments Overview</CardTitle>
          <CardDescription className="mt-2">
            Review and analyze assessment data to gain insights into
            performance, skill gaps, and progress across designations.
          </CardDescription>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            className="rounded-xl w-full sm:w-auto"
            size="sm"
            onClick={handleUploadQuestions}
          >
            <Plus />
            Upload Questions
          </Button>
          <Button
            className="rounded-xl w-full sm:w-auto"
            size="sm"
            onClick={handleAddAssessment}
          >
            <Plus />
            Add Assessment
          </Button>
        </div>
      </div>
      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Advanced Filters</CardTitle>
              <CardDescription className="mt-2">
                Filter assessments by skills to find exactly what you are
                looking for.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-2 pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Skills</Label>
                    <MultiSelectWithBadges
                      options={skillOptions}
                      selected={selectedSkills}
                      onSelectionChange={handleSkillsChange}
                      placeholder="Select skills..."
                      searchPlaceholder="Search skills..."
                      emptyMessage="No skills found."
                      searchQuery={skillSearchQuery}
                      onSearchChange={setSkillSearchQuery}
                      className="text-muted-foreground hover:text-muted-foreground rounded-md"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 self-end">
                  <Button size="sm" variant="outline" onClick={resetFilters}>
                    Reset
                  </Button>
                  <Button size="sm" onClick={applyFilters}>
                    Apply
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">Assessment List</CardTitle>
            <CardDescription className="mt-2">
              Showing {assessments.length} assessments of {totalCount} total
              entries | Page {currentPage} of {totalPages}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <BookOpen className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading Assessments...
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              {error}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="w-full">
                    <TableHead className="w-[5%] text-gray-500 font-semibold bg-gray-100">
                      S.No
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500 font-semibold bg-gray-100">
                      Assessment Name
                    </TableHead>
                    <TableHead className="w-[20%] text-gray-500 font-semibold bg-gray-100">
                      Description
                    </TableHead>
                    <TableHead className="w-[15%] text-gray-500 font-semibold bg-gray-100">
                      No. of Attempts
                    </TableHead>
                    <TableHead className="w-[15%] text-gray-500 font-semibold bg-gray-100">
                      No. of Talents
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500 font-semibold bg-gray-100">
                      Questions
                    </TableHead>
                    <TableHead className="w-[8%] text-gray-500 font-semibold bg-gray-100">
                      Marks
                    </TableHead>
                    <TableHead className="w-[8%] text-gray-500 font-semibold bg-gray-100">
                      Time
                    </TableHead>
                    <TableHead className="w-[15%] text-gray-500 font-semibold bg-gray-100">
                      Skills
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500 font-semibold bg-gray-100">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assessments.length > 0 ? (
                    assessments.map((assessment, index) => (
                      <TableRow key={assessment._id}>
                        <TableCell className="font-medium px-3 py-2">
                          {(currentPage - 1) * 50 + index + 1}
                        </TableCell>
                        <TableCell
                          title={assessment?.testName}
                          className="font-medium px-3 py-2 capitalize"
                        >
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarImage
                                src={assessment.logo || ""}
                                alt={assessment.testName || ""}
                              />
                              <AvatarFallback className="bg-lime-200 text-xs text-lime-800">
                                {assessment.testName
                                  ? assessment.testName.charAt(0).toUpperCase()
                                  : ""}
                              </AvatarFallback>
                            </Avatar>
                            {truncateText(assessment?.testName, 30)}
                          </div>
                        </TableCell>
                        <TableCell
                          className="px-3 py-2"
                          title={assessment.testDescription}
                        >
                          <div className="max-w-xs truncate text-sm text-muted-foreground">
                            {assessment.testDescription}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          {assessment.numberOfAttempts}
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          {assessment.numberOfTalents}
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="flex items-center gap-1">
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                            {assessment.totalQuestions}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="flex items-center gap-1">
                            <Target className="h-4 w-4 text-muted-foreground" />
                            {assessment.totalMarks}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            {assessment.timeAllotted}m
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="flex flex-wrap gap-1">
                            {assessment.skillsRequired
                              .slice(0, 2)
                              .map((skill, skillIndex) => (
                                <Badge
                                  key={skillIndex}
                                  variant="secondary"
                                  className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
                                >
                                  {skill}
                                </Badge>
                              ))}
                            {assessment.skillsRequired.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{assessment.skillsRequired.length - 2}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right px-3 py-2">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              onClick={() => handleEdit(assessment)}
                              size="icon"
                              className="mx-1 rounded-xl px-2 py-2"
                              variant="ghost"
                              title="Edit Assessment"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  className="mx-1 rounded-xl px-2 py-2"
                                  size="icon"
                                  variant="ghost"
                                  title="Delete Assessment"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete Assessment
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this
                                    assessment? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-white hover:bg-destructive/90"
                                    onClick={() => handleDelete(assessment._id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                            <Button
                              onClick={() =>
                                handleViewQuestions(assessment?._id)
                              }
                              size="icon"
                              className="mx-1 rounded-xl px-2 py-2"
                              variant="ghost"
                              title="View Questions"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-10">
                        <div className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <BookOpen className="h-8 w-8 text-gray-400" />
                            <span>No assessments found</span>
                          </div>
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
                itemsPerPage={50}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
      <UploadQuestionsDialog
        isOpen={isUploadDialogOpen}
        onClose={handleCloseUploadDialog}
      />
      <AddAssessmentDialog
        isOpen={isAddDialogOpen}
        onClose={handleCloseAddDialog}
        onSuccess={handleDialogSuccess}
      />
      <EditAssessmentDialog
        isOpen={isEditDialogOpen}
        onClose={handleCloseEditDialog}
        onSuccess={handleDialogSuccess}
        assessment={editingAssessment}
      />
    </>
  );
}
