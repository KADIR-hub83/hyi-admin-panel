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
import { Badge } from "@/components/ui/badge";
import { Edit, Loader2, Plus, Trash2, X } from "lucide-react";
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

interface Designation {
  _id: string;
  occupations: string[];
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: Designation[];
  pagination: {
    total: number;
    page: number;
    pages: number;
    limit: number;
  };
}

interface FilterParams {
  designation?: string;
}

interface DesignationFormData {
  occupations: string[];
  description: string;
}

export default function Designations() {
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    designation: "",
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingDesignation, setEditingDesignation] =
    useState<Designation | null>(null);
  const [formData, setFormData] = useState<DesignationFormData>({
    occupations: [],
    description: "Common software development designation",
  });
  const [currentOccupation, setCurrentOccupation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Designation List",
  };

  useEffect(() => {
    fetchDesignations(currentPage);
  }, [currentPage]);

  const handleFilterChange = (field: keyof FilterParams, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchDesignations(1);
  };

  const resetFilters = () => {
    const resetFilterValues = {
      designation: "",
    };
    setFilters(resetFilterValues);
    setCurrentPage(1);
    fetchDesignations(1, resetFilterValues);
  };

  const fetchDesignations = async (
    page: number,
    filterParams?: FilterParams
  ): Promise<void> => {
    setLoading(true);
    try {
      const filtersToUse = filterParams || filters;
      const response = (await dataManagementApi.getAllDesignations(
        page,
        filtersToUse
      )) as ApiResponse;
      if (response.success && response.data) {
        const designationRows = Array.isArray(response.data)
          ? response.data.map((item: Designation) => ({
              ...item,
              occupations: Array.isArray(item?.occupations)
                ? item.occupations
                : [],
            }))
          : [];

        setDesignations(designationRows);
        setTotalPages(response.pagination?.pages ?? 1);
        setCurrentPage(response.pagination?.page ?? page);
        setTotal(response.pagination?.total ?? designationRows.length);
      } else {
        setDesignations([]);
        setTotalPages(1);
        setTotal(0);
      }
    } catch (error) {
      console.error("Error fetching designations", error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      occupations: [],
      description: "Common software development designation",
    });
    setCurrentOccupation("");
    setEditingDesignation(null);
  };

  const handleAddOccupation = () => {
    if (
      currentOccupation.trim() &&
      !formData.occupations.includes(currentOccupation.trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        occupations: [...prev.occupations, currentOccupation.trim()],
      }));
      setCurrentOccupation("");
    }
  };

  const handleRemoveOccupation = (occupationToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      occupations: prev.occupations.filter((occ) => occ !== occupationToRemove),
    }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddOccupation();
    }
  };

  const handleAddDesignation = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleEdit = (designation: Designation) => {
    setEditingDesignation(designation);
    setFormData({
      occupations: [...designation.occupations],
      description:
        designation.description || "Common software development designation",
    });
    setCurrentOccupation(designation.occupations[0] || "");
    setIsEditDialogOpen(true);
  };

  const handleSubmitAdd = async () => {
    if (formData.occupations.length === 0) {
      toast.error("Please add at least one occupation");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await dataManagementApi.addDesignation({
        description: formData.description,
        occupations: formData.occupations,
      });
      if (response.success) {
        setIsAddDialogOpen(false);
        resetForm();
        fetchDesignations(currentPage);
        toast.success("Designation added successfully!");
      }
    } catch (error) {
      console.error("Error adding designation:", error);
      toast.error("Failed to add designation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEdit = async () => {
    if (!editingDesignation || !currentOccupation.trim()) {
      toast.error("Please enter a designation name");
      return;
    }
    setIsSubmitting(true);
    try {
      const updatedOccupations = [...formData.occupations];
      updatedOccupations[0] = currentOccupation.trim();
      const response = await dataManagementApi.editDesignation(
        editingDesignation._id,
        {
          description: formData.description,
          occupations: updatedOccupations,
        }
      );
      if (response.success) {
        setIsEditDialogOpen(false);
        resetForm();
        fetchDesignations(currentPage);
        toast.success("Designation updated successfully!");
      }
    } catch (error) {
      console.error("Error updating designation:", error);
      toast.error("Failed to update designation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (designationId: string) => {
    try {
      await dataManagementApi.deleteDesignation(designationId);
      setDesignations((prev) => prev.filter((d) => d._id !== designationId));
      if (designations.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchDesignations(currentPage);
      }
      toast.success("Designation deleted successfully!");
    } catch (error) {
      console.error("Error deleting designation:", error);
      toast.error("Failed to delete designation. Please try again.");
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 pb-0 gap-4">
        <div>
          <CardTitle className="text-brand-600">Designation Overview</CardTitle>
          <CardDescription className="mt-2">
            Get a thorough understanding of each designation for better
            organization, role management, and career tracking.
          </CardDescription>
        </div>
        <Button
          className="rounded-xl sm:ml-6 mt-2 sm:mt-0"
          size="sm"
          onClick={handleAddDesignation}
        >
          <Plus />
          Add Designation
        </Button>
      </div>

      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Advanced Filters</CardTitle>
              <CardDescription className="mt-2">
                Filter designations by various criteria to find exactly what you
                are looking for. Use multiple filters to narrow down your search
                results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-start gap-4 pt-6 flex-wrap">
                <div className="w-full sm:w-1/3 min-w-48">
                  <Label className="text-sm mb-1">Designation Name</Label>
                  <Input
                    placeholder="Enter designation name"
                    value={filters.designation || ""}
                    onChange={(e) =>
                      handleFilterChange("designation", e.target.value)
                    }
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={resetFilters}>
                    Reset
                  </Button>
                  <Button onClick={applyFilters}>Apply</Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">Designation List</CardTitle>
            <CardDescription className="mt-2">
              Showing {designations.length} designations of {total} total
              entries | Page {currentPage} of {totalPages}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {designations.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No designations found</p>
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
                      Designations
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {designations.map((designation, index) => (
                    <TableRow key={designation._id}>
                      <TableCell className="font-medium">
                        {(currentPage - 1) * 10 + index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-md text-sm">
                          {(Array.isArray(designation.occupations)
                            ? designation.occupations
                            : [])
                            .slice(0, 5)
                            .map((occupation, occupationIndex) => (
                              <span key={occupationIndex}>{occupation}</span>
                            ))}
                          {(Array.isArray(designation.occupations)
                            ? designation.occupations.length
                            : 0) > 5 && (
                            <span>
                              +{designation.occupations.length - 5} more
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(designation)}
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
                                  Delete Designation
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this
                                  designation? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-white hover:bg-destructive/90"
                                  onClick={() => handleDelete(designation._id)}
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

      {/* Add Designation Dialog */}
      <Dialog
        open={isAddDialogOpen}
        onOpenChange={() => handleDialogClose("add")}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Designation</DialogTitle>
            <DialogDescription>
              Add occupations to create a new designation group.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Designation Name</Label>
              <div className="flex gap-2">
                <Input
                  value={currentOccupation}
                  onChange={(e) => setCurrentOccupation(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter occupation and press Enter"
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={handleAddOccupation}
                  disabled={!currentOccupation.trim()}
                >
                  Add
                </Button>
              </div>
            </div>
            {formData.occupations.length > 0 && (
              <div className="grid gap-2">
                <Label className="text-sm font-medium">Added Occupations</Label>
                <div className="flex flex-wrap gap-2 p-3 border rounded-md min-h-[50px]">
                  {formData.occupations.map((occupation, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="text-xs flex items-center gap-1"
                    >
                      {occupation}
                      <X
                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                        onClick={() => handleRemoveOccupation(occupation)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            )}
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
              disabled={isSubmitting || formData.occupations.length === 0}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Designation"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Designation Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={() => handleDialogClose("edit")}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Designation</DialogTitle>
            <DialogDescription>
              Update the name of this designation.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Designation Name</Label>
              <Input
                id="designation"
                value={currentOccupation}
                onChange={(e) => setCurrentOccupation(e.target.value)}
                placeholder="Enter designation name"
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
              disabled={isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Designation"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
