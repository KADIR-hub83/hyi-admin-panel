"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/services/adminApi";
import { toast } from "sonner";

interface DeleteAdminDialogProps {
  open: boolean;
  onClose: () => void;
  selectedAdminId: string;
  fetchAdmins: (page: number) => Promise<void>;
  currentPage: number;
}

export default function DeleteAdminDialog({
  open,
  onClose,
  selectedAdminId,
  fetchAdmins,
  currentPage,
}: DeleteAdminDialogProps) {
  const handleDelete = async () => {
    try {
      const response = await adminApi.deleteAdmin({ userId: selectedAdminId });
      if (response.success) {
        toast.success("Account deleted successfully.");
      }
      onClose();
      fetchAdmins(currentPage);
    } catch (error) {
      toast.error("Failed to delete user");
      console.error("Failed to delete user:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-sm md:max-w-md lg:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Delete User</DialogTitle>
        </DialogHeader>

        <div className="text-sm sm:text-base text-muted-foreground mt-2">
          Are you sure you want to delete this user? This action cannot be
          undone.
        </div>

        <DialogFooter className="w-full mt-4 flex flex-col sm:flex-row gap-3">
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
