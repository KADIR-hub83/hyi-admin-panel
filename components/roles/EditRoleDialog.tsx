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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Role {
  _id: string;
  name: string;
  createdAt: string;
  updatedAt?: string;
}

interface EditRoleDialogProps {
  open: boolean;
  onClose: () => void;
  selectedRoleId: string;
  onSuccess: () => void;
}

export default function EditRoleDialog({
  open,
  onClose,
  selectedRoleId,
  onSuccess,
}: EditRoleDialogProps) {
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState("");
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
        setName(response.name);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Role name is required");
      return;
    }

    setLoading(true);
    try {
      await dataManagementApi.editRole({ name: name.trim() }, selectedRoleId);
      toast.success("Role updated successfully");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error updating role:", error);
      toast.error("Failed to update role");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setRole(null);
    setName("");
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Role</DialogTitle>
          <DialogDescription>
            Update the role information. Make changes and save when you are
            done.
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
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="name" className="sm:text-right">
                  Role Name
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="sm:col-span-3 w-full"
                  placeholder="Enter role name"
                  disabled={loading}
                />
              </div>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-2 sm:gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || !name.trim()}
                className="gap-2 w-full sm:w-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Role"
                )}
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
