"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { companyApi } from "@/lib/services/companyApi";
import { toast } from "sonner";

interface DeleteCompanyDialogProps {
  open: boolean;
  onClose: () => void;
  selectedCompanyId: string;
  fetchCompanies: (page: number) => Promise<void>;
  currentPage: number;
}

export default function DeleteCompanyDialog({
  open,
  onClose,
  selectedCompanyId,
  fetchCompanies,
  currentPage,
}: DeleteCompanyDialogProps) {
  const handleDelete = async () => {
    try {
      await companyApi.deleteCompany({ userId: selectedCompanyId });
      onClose();
      fetchCompanies(currentPage);
    } catch (error) {
      console.error("Failed to delete company:", error);
      toast.error("Failed to delete company");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[95%] sm:max-w-md md:max-w-lg">
        <DialogHeader>
          <DialogTitle>Delete Company</DialogTitle>
        </DialogHeader>
        <div className="text-sm text-muted-foreground mt-2">
          Are you sure you want to delete the company? This action cannot be
          undone.
        </div>

        <DialogFooter className="mt-4 flex flex-col sm:flex-row sm:justify-end sm:items-center gap-2">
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
