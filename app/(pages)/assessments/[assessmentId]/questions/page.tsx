"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, BookOpen, Pencil } from "lucide-react";
import Crumbs from "@/components/crumbs";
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
import { EditQuestionDialog } from "@/components/assessments/EditQuestionDialog";
import PaginationComponent from "@/components/ui/pagination-component";
import { assessmentManagementApi } from "@/lib/services/assessmentsManagementApi";

interface Question {
  _id: string;
  questionText: string | object | null;
  options: (string | object | null)[];
  correctAnswer: string | object | null;
  difficultyLevel: string;
  skillsRequired: (string | object)[];
  createdAt?: string;
  updatedAt?: string;
}
interface FilterParams {
  skills?: string[];
}

const safeRenderText = (
  value: string | number | boolean | null | undefined | object
): string => {
  if (value === null || value === undefined) return "-";
  if (typeof value === "object") return JSON.stringify(value);
  if (typeof value === "boolean") return value.toString();
  if (typeof value === "number") return value.toString();
  return String(value);
};

export default function Questions() {
  const router = useRouter();
  const params = useParams();
  const assessmentId = params.assessmentId as string;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    skills: [],
  });
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const breadcrumbs = {
    parents: [
      { id: 1, name: "Dashboard", link: "/dashboard" },
      { id: 2, name: "Assessments", link: "/assessments" },
    ],
    title: "Questions List",
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const skillsFromUrl = urlParams.get("skills");
    if (skillsFromUrl) {
      const skillsArray = skillsFromUrl
        .split(",")
        .filter((skill) => skill.trim())
        .map((skill) => skill.trim());
      const initialFilters = { skills: skillsArray };
      setFilters(initialFilters);
      fetchQuestions(1, initialFilters);
    } else {
      fetchQuestions(1, filters);
    }
  }, []);

  useEffect(() => {
    if (currentPage > 1) {
      fetchQuestions(currentPage, filters);
    }
  }, [currentPage]);

  const fetchQuestions = async (
    page: number = currentPage,
    customFilters?: FilterParams
  ): Promise<void> => {
    const activeFilters = customFilters ?? filters;
    setLoading(true);
    setError(null);
    try {
      const skillsToUse = Array.isArray(activeFilters.skills)
        ? activeFilters.skills.join(",")
        : "";
      const response = await assessmentManagementApi.getAllQuestions(
        skillsToUse,
        page
      );
      if (response.success && response.data) {
        setQuestions(response.data);
        setTotalPages(response.pagination?.totalPages || 1);
        setCurrentPage(response.pagination?.page || 1);
        setTotalCount(response.pagination?.total || 0);
      } else {
        setQuestions([]);
        setTotalPages(1);
        setCurrentPage(1);
        setTotalCount(0);
        setError("No questions found or an error occurred.");
      }
    } catch (error) {
      console.error("Error fetching questions", error);
      toast.error("Failed to fetch questions");
      setError("Failed to fetch questions");
      setQuestions([]);
      setTotalPages(1);
      setCurrentPage(1);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = () => {
    const currentUrl = new URL(window.location.href);
    const skillsParam = currentUrl.searchParams.get("skills");
    const addQuestionsUrl = `/assessments/${assessmentId}/addQuestions`;

    if (skillsParam) {
      router.push(`${addQuestionsUrl}?skills=${skillsParam}`);
    } else {
      router.push(addQuestionsUrl);
    }
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setIsEditDialogOpen(true);
  };

  const handleDelete = async (questionId: string) => {
    try {
      await assessmentManagementApi.deleteQuestion(questionId);
      toast.success("Question deleted successfully!");
      if (questions.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchQuestions(currentPage, filters);
      }
    } catch (error) {
      console.error("Error deleting question:", error);
      toast.error("Failed to delete question. Please try again.");
    }
  };

  const handleDialogSuccess = () => {
    fetchQuestions(currentPage, filters);
  };

  const handleCloseEditDialog = () => {
    setIsEditDialogOpen(false);
    setEditingQuestion(null);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
        return "bg-green-100 text-green-600";
      case "medium":
        return "bg-yellow-100 text-yellow-600";
      case "hard":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 pb-0 gap-4">
        <div className="flex items-center gap-4">
          <div>
            <CardTitle className="text-brand-600">Questions Overview</CardTitle>
            <CardDescription className="mt-2">
              Manage and review questions for assessments. Add, edit, or remove
              questions to customize your assessment content.
            </CardDescription>
          </div>
        </div>
        <Button
          className="rounded-xl sm:ml-6 mt-2 sm:mt-0"
          size="sm"
          onClick={handleAddQuestion}
        >
          <Plus />
          Add Questions
        </Button>
      </div>
      <Card className="m-4 mt-6">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">Questions List</CardTitle>
            <CardDescription className="mt-2">
              Showing {questions.length} questions of {totalCount} total entries
              | Page {currentPage} of {totalPages}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <BookOpen className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading Questions...
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              {error}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="w-full">
                      <TableHead className="w-[3%] text-gray-500 font-semibold bg-gray-100">
                        S.No
                      </TableHead>
                      <TableHead className="w-[15%] text-gray-500 font-semibold bg-gray-100">
                        Skills Required
                      </TableHead>
                      <TableHead className="w-[8%] text-gray-500 font-semibold bg-gray-100">
                        Difficulty
                      </TableHead>
                      <TableHead className="w-[20%] text-gray-500 font-semibold bg-gray-100">
                        Question Text
                      </TableHead>
                      <TableHead className="w-[12%] text-gray-500 font-semibold bg-gray-100">
                        Option 1
                      </TableHead>
                      <TableHead className="w-[12%] text-gray-500 font-semibold bg-gray-100">
                        Option 2
                      </TableHead>
                      <TableHead className="w-[12%] text-gray-500 font-semibold bg-gray-100">
                        Option 3
                      </TableHead>
                      <TableHead className="w-[12%] text-gray-500 font-semibold bg-gray-100">
                        Option 4
                      </TableHead>
                      <TableHead className="w-[12%] text-gray-500 font-semibold bg-gray-100">
                        Correct Answer
                      </TableHead>
                      <TableHead className="w-[6%] text-gray-500 font-semibold bg-gray-100">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {questions.length > 0 ? (
                      questions.map((question, index) => (
                        <TableRow key={question._id}>
                          <TableCell className="font-medium px-3 py-2">
                            {(currentPage - 1) * 50 + index + 1}
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <div className="flex flex-wrap gap-1">
                              {Array.isArray(question.skillsRequired) ? (
                                <>
                                  {question.skillsRequired
                                    .slice(0, 2)
                                    .map(
                                      (
                                        skill: string | object,
                                        skillIndex: number
                                      ) => (
                                        <Badge
                                          key={skillIndex}
                                          variant="secondary"
                                          className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
                                        >
                                          {safeRenderText(skill)}
                                        </Badge>
                                      )
                                    )}
                                  {question.skillsRequired.length > 2 && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      +{question.skillsRequired.length - 2}
                                    </Badge>
                                  )}
                                </>
                              ) : (
                                <span className="text-sm text-gray-500">-</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <Badge
                              variant="secondary"
                              className={`capitalize text-xs font-semibold ${getDifficultyColor(
                                question.difficultyLevel
                              )}`}
                            >
                              {question.difficultyLevel}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <div
                              className="max-w-xs truncate text-sm"
                              title={safeRenderText(question.questionText)}
                            >
                              {safeRenderText(question.questionText)}
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <div
                              className="max-w-xs truncate text-sm"
                              title={safeRenderText(question.options?.[0])}
                            >
                              {safeRenderText(question.options?.[0])}
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <div
                              className="max-w-xs truncate text-sm"
                              title={safeRenderText(question.options?.[1])}
                            >
                              {safeRenderText(question.options?.[1])}
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <div
                              className="max-w-xs truncate text-sm"
                              title={safeRenderText(question.options?.[2])}
                            >
                              {safeRenderText(question.options?.[2])}
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <div
                              className="max-w-xs truncate text-sm"
                              title={safeRenderText(question.options?.[3])}
                            >
                              {safeRenderText(question.options?.[3])}
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <div
                              className="max-w-xs truncate text-sm"
                              title={safeRenderText(question.correctAnswer)}
                            >
                              {safeRenderText(question.correctAnswer)}
                            </div>
                          </TableCell>
                          <TableCell className="text-right px-3 py-2">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                onClick={() => handleEdit(question)}
                                size="icon"
                                className="mx-1 rounded-xl px-2 py-2"
                                variant="ghost"
                                title="Edit Question"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    className="mx-1 rounded-xl px-2 py-2"
                                    size="icon"
                                    variant="ghost"
                                    title="Delete Question"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Delete Question
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete this
                                      question? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-destructive text-white hover:bg-destructive/90"
                                      onClick={() => handleDelete(question._id)}
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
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
                              <span>No questions found</span>
                            </div>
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
                totalItems={totalCount}
                itemsPerPage={50}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
      <EditQuestionDialog
        isOpen={isEditDialogOpen}
        onClose={handleCloseEditDialog}
        onSuccess={handleDialogSuccess}
        question={editingQuestion}
      />
    </>
  );
}
