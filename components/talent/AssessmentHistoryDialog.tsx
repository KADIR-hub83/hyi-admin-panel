"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/config/helperFunctions";

interface AssessmentHistoryData {
  assessmentName: string;
  difficultyLevel: string;
  totalMarks: number;
  marksObtained: number;
  percentage: number;
  completedAt: string;
  submittedAt: string;
  timeTakenInMinutes: number;
}

interface AssessmentHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  loadingAssessmentHistory: boolean;
  assessmentHistoryData: AssessmentHistoryData[];
}

export default function AssessmentHistoryDialog({
  open,
  onClose,
  loadingAssessmentHistory,
  assessmentHistoryData,
}: AssessmentHistoryDialogProps) {
  const getPerformanceBadge = (percentage: number) => {
    if (percentage >= 80) {
      return "bg-green-100 text-green-800";
    } else if (percentage >= 60) {
      return "bg-yellow-100 text-yellow-800";
    } else {
      return "bg-red-100 text-red-800";
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "hard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatTime = (minutes: number) => {
    if (minutes === 0) return "< 1 min";
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0
      ? `${hours}h ${remainingMinutes}min`
      : `${hours}h`;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-6xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assessment History</DialogTitle>
          <DialogDescription>
            View all assessment history for this talent
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-100 overflow-y-auto mt-4">
          {loadingAssessmentHistory ? (
            <div className="flex justify-center items-center h-20">
              Loading...
            </div>
          ) : assessmentHistoryData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No assessments found
            </div>
          ) : (
            <>
              {/* Table for Medium and Larger Screens */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">S.No</TableHead>
                      <TableHead>Assessment Name</TableHead>
                      <TableHead>Time Taken</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Difficulty</TableHead>
                      <TableHead>Percentage</TableHead>
                      <TableHead>Completed At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assessmentHistoryData.map((assessment, index) => (
                      <TableRow
                        key={`${assessment.assessmentName}-${assessment.completedAt}`}
                      >
                        <TableCell className="font-medium">
                          {index + 1}
                        </TableCell>
                        <TableCell className="capitalize font-medium">
                          {assessment.assessmentName}
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatTime(assessment.timeTakenInMinutes)}
                        </TableCell>
                        <TableCell className="font-medium">
                          {assessment.marksObtained}/{assessment.totalMarks}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`capitalize w-20 font-semibold rounded-2xl ${getDifficultyBadge(
                              assessment.difficultyLevel
                            )}`}
                          >
                            {assessment.difficultyLevel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`w-20 text-xs font-semibold rounded-2xl ${getPerformanceBadge(
                              assessment.percentage
                            )}`}
                          >
                            {assessment.percentage}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {formatDate(assessment.completedAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Cards for Small Screens */}
              <div className="space-y-4 md:hidden">
                {assessmentHistoryData.map((assessment, index) => (
                  <div
                    key={`${assessment.assessmentName}-${assessment.completedAt}`}
                    className="border rounded-lg p-4 bg-white shadow-sm"
                  >
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">#{index + 1}</span>
                      <Badge
                        variant="secondary"
                        className={`capitalize font-semibold rounded-2xl ${getDifficultyBadge(
                          assessment.difficultyLevel
                        )}`}
                      >
                        {assessment.difficultyLevel}
                      </Badge>
                    </div>
                    <p className="capitalize font-medium text-gray-900 mb-1">
                      {assessment.assessmentName}
                    </p>
                    <div className="text-sm text-gray-600 mb-1">
                      <strong>Score:</strong> {assessment.marksObtained}/
                      {assessment.totalMarks}
                    </div>
                    <div className="text-sm text-gray-600 mb-1">
                      <strong>Percentage:</strong>{" "}
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${getPerformanceBadge(
                          assessment.percentage
                        )}`}
                      >
                        {assessment.percentage}%
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mb-1">
                      <strong>Time Taken:</strong>{" "}
                      {formatTime(assessment.timeTakenInMinutes)}
                    </div>
                    <div className="text-sm text-gray-600">
                      <strong>Completed At:</strong>{" "}
                      {formatDate(assessment.completedAt)}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}