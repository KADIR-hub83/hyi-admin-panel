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
import { formatDate, truncateText } from "@/lib/config/helperFunctions";

interface TeamHistoryData {
  teamId: string;
  teamName: string;
  companyName: string;
  createdAt: string;
  projectNames: string[];
  projectCount: number;
  teamMembers: string[];
}

interface TeamHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  loadingTeamHistory: boolean;
  teamHistoryData: TeamHistoryData[];
}

export default function TeamHistoryDialog({
  open,
  onClose,
  loadingTeamHistory,
  teamHistoryData,
}: TeamHistoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-3xl lg:max-w-6xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Team History</DialogTitle>
          <DialogDescription>
            View all team history for this talent
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-100 overflow-y-auto mt-4">
          {loadingTeamHistory ? (
            <div className="flex justify-center items-center h-20">
              Loading...
            </div>
          ) : teamHistoryData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No teams found</div>
          ) : (
            <>
              {/* Table for Medium and Larger Screens */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">S.No</TableHead>
                      <TableHead>Team ID</TableHead>
                      <TableHead>Team Name</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Created At</TableHead>
                      <TableHead>Projects</TableHead>
                      <TableHead>Project Count</TableHead>
                      <TableHead>Team Members</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teamHistoryData.map((team, index) => (
                      <TableRow key={team.teamId}>
                        <TableCell className="font-medium">
                          {index + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {team.teamId || "N/A"}
                        </TableCell>
                        <TableCell className="capitalize">
                          {truncateText(team.teamName, 35)}
                        </TableCell>
                        <TableCell className="capitalize font-medium">
                          {truncateText(team.companyName, 25)}
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {formatDate(team.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                            {team.projectNames.length > 0 ? (
                              team.projectNames.map((project, idx) => (
                                <Badge
                                  key={idx}
                                  variant="outline"
                                  className="capitalize text-xs bg-blue-50 text-blue-700 border-blue-200"
                                >
                                  {truncateText(project, 20)}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-gray-400 text-sm">
                                No projects
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {team.projectCount}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1 max-w-[250px]">
                            {team.teamMembers.map((member, idx) => (
                              <Badge
                                key={idx}
                                variant="secondary"
                                className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
                              >
                                {truncateText(member, 15)}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Card Layout for Small Screens */}
              <div className="space-y-4 md:hidden">
                {teamHistoryData.map((team, index) => (
                  <div
                    key={team.teamId}
                    className="border rounded-lg p-4 bg-white shadow-sm"
                  >
                    <div className="flex justify-between mb-2 items-center">
                      <span className="font-medium">#{index + 1}</span>
                      <span className="text-xs text-gray-600">
                        {formatDate(team.createdAt)}
                      </span>
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Team ID:</strong> {team.teamId || "N/A"}
                    </div>
                    <div className="text-sm mb-1 capitalize">
                      <strong>Team Name:</strong>{" "}
                      {truncateText(team.teamName, 35)}
                    </div>
                    <div className="text-sm mb-1 capitalize">
                      <strong>Company:</strong>{" "}
                      {truncateText(team.companyName, 25)}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Projects:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {team.projectNames.length > 0 ? (
                          team.projectNames.map((project, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="capitalize text-xs bg-blue-50 text-blue-700 border-blue-200"
                            >
                              {truncateText(project, 20)}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-gray-400 text-xs">
                            No projects
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Project Count:</strong> {team.projectCount}
                    </div>
                    <div className="text-sm">
                      <strong>Team Members:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {team.teamMembers.map((member, idx) => (
                          <Badge
                            key={idx}
                            variant="secondary"
                            className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
                          >
                            {truncateText(member, 15)}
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
