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
import { truncateText } from "@/lib/config/helperFunctions";

interface ProjectData {
  projectId: string;
  projectName: string;
  teamName: string;
  projectStatus: string;
  companyName: string;
  numberOfTalents: number;
  projectTalents: string[];
}

interface ProjectHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  loadingProjectHistory: boolean;
  ProjectHistoryData: ProjectData[];
}

export default function ProjectHistoryDialog({
  open,
  onClose,
  loadingProjectHistory,
  ProjectHistoryData,
}: ProjectHistoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-6xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Project History</DialogTitle>
          <DialogDescription>
            View all project history for this talent
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-100 overflow-y-auto mt-4">
          {loadingProjectHistory ? (
            <div className="flex justify-center items-center h-20">
              Loading...
            </div>
          ) : ProjectHistoryData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No projects found
            </div>
          ) : (
            <>
              {/* Table for Medium and Larger Screens */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">S.No</TableHead>
                      <TableHead>Project ID</TableHead>
                      <TableHead>Project Name</TableHead>
                      <TableHead>Team Name</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>No. of Talents</TableHead>
                      <TableHead>Talents</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ProjectHistoryData.map((project, index) => (
                      <TableRow key={project.projectId}>
                        <TableCell className="font-medium">
                          {index + 1}
                        </TableCell>
                        <TableCell>{project.projectId}</TableCell>
                        <TableCell className="capitalize">
                          {truncateText(project.projectName, 30)}
                        </TableCell>
                        <TableCell className="capitalize">
                          {truncateText(project.teamName, 30)}
                        </TableCell>
                        <TableCell className="capitalize">
                          {truncateText(project.companyName, 25)}
                        </TableCell>
                        <TableCell>{project.numberOfTalents}</TableCell>
                        <TableCell className="flex flex-wrap gap-1">
                          {project?.projectTalents &&
                          project?.projectTalents?.length > 0 ? (
                            project?.projectTalents.map((talent, idx) => (
                              <Badge
                                key={idx}
                                variant="secondary"
                                className="capitalize bg-brand-100 text-brand-600 font-semibold"
                              >
                                {talent}
                              </Badge>
                            ))
                          ) : (
                            <span>N/A</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs capitalize font-semibold ${
                              project.projectStatus === "Accepted"
                                ? "bg-green-100 text-green-800"
                                : project.projectStatus === "Rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {project.projectStatus}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Card Layout for Small Screens */}
              <div className="space-y-4 md:hidden">
                {ProjectHistoryData.map((project, index) => (
                  <div
                    key={project.projectId}
                    className="border rounded-lg p-4 bg-white shadow-sm"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">#{index + 1}</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs capitalize font-semibold ${
                          project.projectStatus === "Accepted"
                            ? "bg-green-100 text-green-800"
                            : project.projectStatus === "Rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {project.projectStatus}
                      </span>
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Project ID:</strong> {project.projectId}
                    </div>
                    <div className="text-sm mb-1 capitalize">
                      <strong>Project Name:</strong>{" "}
                      {truncateText(project.projectName, 30)}
                    </div>
                    <div className="text-sm mb-1 capitalize">
                      <strong>Team Name:</strong>{" "}
                      {truncateText(project.teamName, 30)}
                    </div>
                    <div className="text-sm mb-1 capitalize">
                      <strong>Company:</strong>{" "}
                      {truncateText(project.companyName, 25)}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>No. of Talents:</strong> {project.numberOfTalents}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Talents:</strong>{" "}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {project.projectTalents.map((talent, idx) => (
                          <Badge
                            key={idx}
                            variant="secondary"
                            className="capitalize bg-brand-100 text-brand-600 font-semibold"
                          >
                            {talent}
                          </Badge>
                        ))}
                      </div>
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
