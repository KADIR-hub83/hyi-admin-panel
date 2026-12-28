"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { talentApi } from "@/lib/services/talentApi";
import { toast } from "sonner";

interface DeleteTalentDialogProps {
  open: boolean;
  onClose: () => void;
  selectedCandidateId: string;
  fetchTalents: (page: number) => Promise<void>;
  currentPage: number;
}

export default function DeleteTalentDialog({
  open,
  onClose,
  selectedCandidateId,
  fetchTalents,
  currentPage,
}: DeleteTalentDialogProps) {
  const handleDelete = async () => {
    try {
      await talentApi.deleteTalent({ userId: selectedCandidateId });
      onClose();
      fetchTalents(currentPage);
    } catch (error) {
      console.error("Failed to delete talent:", error);
      toast.error("Failed to delete talent");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:w-[90%] md:w-[60%] lg:w-[35%] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">
            Delete Talent
          </DialogTitle>
        </DialogHeader>
        <div className="text-sm sm:text-base text-muted-foreground mt-2">
          Are you sure you want to delete the talent? This action cannot be
          undone.
        </div>
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-2 mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            className="w-full sm:w-auto"
          >
            Yes, delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
