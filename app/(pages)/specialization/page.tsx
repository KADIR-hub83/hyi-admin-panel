"use client";

import { dataManagementApi } from "@/lib/services/dataManagementApi";
import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Edit, Plus, Trash2, Search, Loader2 } from "lucide-react";
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface Specialization {
  _id: string;
  name: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: Specialization[];
}

interface SpecializationFormData {
  name: string;
}

export default function Specialization() {
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingSpecialization, setEditingSpecialization] =
    useState<Specialization | null>(null);
  const [formData, setFormData] = useState<SpecializationFormData>({
    name: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Specializations List",
  };

  useEffect(() => {
    fetchSpecializations();
  }, []);

  const fetchSpecializations = async (query: string = ""): Promise<void> => {
    setLoading(true);
    try {
      const response = (await dataManagementApi.getAllSpecializations(
        query
      )) as ApiResponse;
      if (response.success && response.data) {
        setSpecializations(response.data);
      }
    } catch (error) {
      console.error("Error fetching specializations", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchSpecializations(searchQuery);
  };

  const resetSearch = () => {
    setSearchQuery("");
    fetchSpecializations("");
  };

  const resetForm = () => {
    setFormData({
      name: "",
    });
    setEditingSpecialization(null);
  };

  const handleAddSpecialization = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleEdit = (specialization: Specialization) => {
    setEditingSpecialization(specialization);
    setFormData({
      name: specialization.name,
    });
    setIsEditDialogOpen(true);
  };

  const handleSubmitAdd = async () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a specialization name");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await dataManagementApi.addSpecialization([
        { name: formData.name.trim() },
      ]);
      if (response.success) {
        setIsAddDialogOpen(false);
        resetForm();
        fetchSpecializations(searchQuery);
        toast.success("Specialization added successfully!");
      }
    } catch (error) {
      console.error("Error adding specialization:", error);
      toast.error("Failed to add specialization. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEdit = async () => {
    if (!editingSpecialization || !formData.name.trim()) {
      toast.error("Please enter a specialization name");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await dataManagementApi.editSpecializatione(
        editingSpecialization._id,
        {
          name: formData.name.trim(),
        }
      );
      if (response.success) {
        setIsEditDialogOpen(false);
        resetForm();
        fetchSpecializations(searchQuery);
        toast.success("Specialization updated successfully!");
      }
    } catch (error) {
      console.error("Error updating specialization:", error);
      toast.error("Failed to update specialization. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (specializationId: string) => {
    try {
      await dataManagementApi.deleteSpecialization(specializationId);
      setSpecializations((prev) =>
        prev.filter((s) => s._id !== specializationId)
      );
      toast.success("Specialization deleted successfully!");
    } catch (error) {
      console.error("Error deleting specialization:", error);
      toast.error("Failed to delete specialization. Please try again.");
    }
  };

  const handleDialogClose = (dialogType: "add" | "edit") => {
    if (dialogType === "add") {
      setIsAddDialogOpen(false);
    } else {
      setIsEditDialogOpen(false);
    }
    resetForm();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 pb-0">
        <div>
          <CardTitle className="text-brand-600">
            Specializations Overview
          </CardTitle>
          <CardDescription className="mt-2">
            Manage and organize specializations for better categorization, role
            matching, and talent assessment across your organization.
          </CardDescription>
        </div>
        <Button
          className="rounded-xl sm:ml-6 mt-2 sm:mt-0"
          size="sm"
          onClick={handleAddSpecialization}
        >
          <Plus />
          Add Specialization
        </Button>
      </div>

      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">
                Search Specializations
              </CardTitle>
              <CardDescription className="mt-2">
                Search for specializations by name to find exactly what you are
                looking for. Use the search functionality to quickly locate
                specific specializations.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent className="">
              <div className="flex flex-wrap gap-4 justify-start items-end pt-6">
                <div className="w-full sm:w-1/3 min-w-48">
                  <Label className="text-sm mb-1">Specialization Name</Label>
                  <Input
                    placeholder="Enter specialization name to search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="w-full"
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button variant="outline" onClick={resetSearch}>
                    Reset
                  </Button>
                  <Button onClick={handleSearch}>
                    <Search className="h-4 w-4" />
                    Search
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">
              Specializations List
            </CardTitle>
            <CardDescription className="mt-2">
              Showing {specializations.length} specializations{" "}
              {searchQuery && `for "${searchQuery}"`}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {specializations.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {searchQuery
                  ? `No specializations found for "${searchQuery}"`
                  : "No specializations found"}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="w-full bg-gray-100 font-semibold">
                    <TableHead className="w-[10%] text-gray-500">
                      S.No
                    </TableHead>
                    <TableHead className="w-[80%] text-gray-500">
                      Specialization Name
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {specializations.map((specialization, index) => (
                    <TableRow key={specialization._id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>
                        <div className="font-medium">{specialization.name}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(specialization)}
                            className="gap-2"
                          >
                            <Edit className="h-4 w-4" />
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-2 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Specialization
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete{" "}
                                  {specialization.name}? This action cannot be
                                  undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-white hover:bg-destructive/90"
                                  onClick={() =>
                                    handleDelete(specialization._id)
                                  }
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </CardContent>
      </Card>

      {/* Add Specialization Dialog */}
      <Dialog
        open={isAddDialogOpen}
        onOpenChange={() => handleDialogClose("add")}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Specialization</DialogTitle>
            <DialogDescription>
              Enter the name of the new specialization you want to add.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Specialization Name</Label>
              <Input
                id="specializationName"
                value={formData.name}
                onChange={(e) => setFormData({ name: e.target.value })}
                placeholder="Enter specialization name"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmitAdd();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => handleDialogClose("add")}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitAdd}
              disabled={isSubmitting || !formData.name.trim()}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Specialization"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Specialization Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={() => handleDialogClose("edit")}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Specialization</DialogTitle>
            <DialogDescription>
              Update the name of this specialization.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Specialization Name</Label>
              <Input
                id="editSpecializationName"
                value={formData.name}
                onChange={(e) => setFormData({ name: e.target.value })}
                placeholder="Enter specialization name"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmitEdit();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => handleDialogClose("edit")}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitEdit}
              disabled={isSubmitting || !formData.name.trim()}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Specialization"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
