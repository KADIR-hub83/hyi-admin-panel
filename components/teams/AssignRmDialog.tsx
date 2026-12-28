// Add these imports at the top with other imports
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { teamsApi } from "@/lib/services/teamsApi";
import { getCookie } from "@/lib/cookies";
import { Label } from "@/components/ui/label";

// Add this interface with other interfaces
interface RelationshipManager {
  _id: string;
  fullName: string;
  profilePicture: string | null;
}

interface AssignRmDialogProps {
  open: boolean;
  onClose: () => void;
  selectedTeamId: string;
  setSelectedTeamId: React.Dispatch<React.SetStateAction<string>>;
  fetchTeams: (page: number) => Promise<void>;
  currentPage: number;
}

export default function AssignRmDialog({
  open,
  onClose,
  selectedTeamId,
  setSelectedTeamId,
  fetchTeams,
  currentPage,
}: AssignRmDialogProps) {
  const token = getCookie("token") || "";
  const [relationshipManagers, setRelationshipManagers] = useState<
    RelationshipManager[]
  >([]);
  const [selectedRMId, setSelectedRMId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState<boolean>(false);

  useEffect(() => {
    fetchRelationshipManagers();
  }, []);

  const fetchRelationshipManagers = async (): Promise<void> => {
    try {
      const response = await teamsApi.getRMList(token);
      if (response && response.data) {
        setRelationshipManagers(response.data);
      }
    } catch (error) {
      console.error("Error fetching relationship managers", error);
    }
  };

  const handleAssignRMSubmit = async (): Promise<void> => {
    if (!selectedRMId || !selectedTeamId) return;
    setIsAssigning(true);
    try {
      await teamsApi.assignRM({
        teamId: selectedTeamId,
        relationshipManagerIds: [selectedRMId],
      });
      await fetchTeams(currentPage);
      onClose();
      setSelectedRMId("");
      setSelectedTeamId("");
    } catch (error) {
      console.error("Error assigning relationship manager", error);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleCloseAssignRMDialog = (): void => {
    onClose();
    setSelectedRMId("");
    setSelectedTeamId("");
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Assign Relationship Manager</DialogTitle>
          <DialogDescription>
            Select a relationship manager to assign to this team.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="rm-select" className="text-sm font-medium">
              Relationship Manager
            </Label>
            <Select value={selectedRMId} onValueChange={setSelectedRMId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a relationship manager" />
              </SelectTrigger>
              <SelectContent className="max-h-56 overflow-auto">
                {relationshipManagers.map((rm) => (
                  <SelectItem key={rm._id} value={rm._id}>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage
                          src={rm.profilePicture || ""}
                          alt={rm.fullName || "RM"}
                        />
                        <AvatarFallback className="text-xs">
                          {rm.fullName
                            ? rm.fullName.charAt(0).toUpperCase()
                            : "RM"}
                        </AvatarFallback>
                      </Avatar>
                      <span>{rm.fullName || "Unnamed RM"}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleCloseAssignRMDialog}
            disabled={isAssigning}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAssignRMSubmit}
            disabled={!selectedRMId || isAssigning}
          >
            {isAssigning ? "Assigning..." : "Assign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
