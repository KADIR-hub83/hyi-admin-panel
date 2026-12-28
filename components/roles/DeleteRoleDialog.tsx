"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Role {
  _id: string;
  name: string;
  createdAt: string;
  updatedAt?: string;
}

interface DeleteRoleDialogProps {
  open: boolean;
  onClose: () => void;
  selectedRoleId: string;
  onSuccess: () => void;
}

export default function DeleteRoleDialog({
  open,
  onClose,
  selectedRoleId,
  onSuccess,
}: DeleteRoleDialogProps) {
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && selectedRoleId) {
      fetchRole();
    }
  }, [open, selectedRoleId]);

  const fetchRole = async () => {
    setFetching(true);
    setError(null);
    try {
      const response = await dataManagementApi.getRoleById({
        userId: selectedRoleId,
      });
      if (response) {
        setRole(response);
      } else {
        setError("Role not found");
      }
    } catch (error) {
      console.error("Error fetching role:", error);
      setError("Failed to fetch role details");
    } finally {
      setFetching(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await dataManagementApi.deleteRole({ userId: selectedRoleId });
      toast.success("Role deleted successfully");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error deleting role:", error);
      toast.error("Failed to delete role");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setRole(null);
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Delete Role
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete the following role? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {fetching ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading role details...</span>
          </div>
        ) : error ? (
          <div className="flex justify-center items-center py-8 text-red-500">
            {error}
          </div>
        ) : role ? (
          <div className="py-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="font-medium text-gray-900">
                <strong>Role Name:</strong> {role.name}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                <strong>Role ID:</strong> {role._id}
              </div>
            </div>
          </div>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={loading || fetching || !!error}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Deleting...
              </>
            ) : (
              "Delete Role"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
