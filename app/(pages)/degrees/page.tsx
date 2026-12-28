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

interface Degree {
  _id: string;
  degree_title: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: Degree[];
}

interface DegreeFormData {
  name: string;
}

export default function Degrees() {
  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingDegree, setEditingDegree] = useState<Degree | null>(null);
  const [formData, setFormData] = useState<DegreeFormData>({
    name: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Degrees List",
  };

  useEffect(() => {
    fetchDegrees();
  }, []);

  const fetchDegrees = async (query: string = ""): Promise<void> => {
    setLoading(true);
    try {
      const response = (await dataManagementApi.getAllDegrees(
        query
      )) as ApiResponse;
      if (response.success && response.data) {
        setDegrees(response.data);
      }
    } catch (error) {
      console.error("Error fetching degrees", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchDegrees(searchQuery);
  };

  const resetSearch = () => {
    setSearchQuery("");
    fetchDegrees("");
  };

  const resetForm = () => {
    setFormData({
      name: "",
    });
    setEditingDegree(null);
  };

  const handleAddDegree = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleEdit = (degree: Degree) => {
    setEditingDegree(degree);
    setFormData({
      name: degree.degree_title,
    });
    setIsEditDialogOpen(true);
  };

  const handleSubmitAdd = async () => {
    if (!(formData.name || '').trim()) {
      toast.error("Please enter a degree name");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await dataManagementApi.addDegree([
        { degree_title: (formData.name || '').trim() },
      ]);
      if (response.success) {
        setIsAddDialogOpen(false);
        resetForm();
        fetchDegrees(searchQuery);
        toast.success("Degree added successfully!");
      }
    } catch (error) {
      console.error("Error adding degree:", error);
      toast.error("Failed to add degree. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEdit = async () => {
    if (!editingDegree || !(formData.name || '').trim()) {
      toast.error("Please enter a degree name");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await dataManagementApi.editDegree(editingDegree._id, {
        degree_title: (formData.name || '').trim(),
      });
      if (response.success) {
        setIsEditDialogOpen(false);
        resetForm();
        fetchDegrees(searchQuery);
        toast.success("Degree updated successfully!");
      }
    } catch (error) {
      console.error("Error updating degree:", error);
      toast.error("Failed to update degree. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (degreeId: string) => {
    try {
      await dataManagementApi.deleteDegree(degreeId);
      setDegrees((prev) => prev.filter((d) => d._id !== degreeId));
      toast.success("Degree deleted successfully!");
    } catch (error) {
      console.error("Error deleting degree:", error);
      toast.error("Failed to delete degree. Please try again.");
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 pb-0 gap-4">
        <div>
          <CardTitle className="text-brand-600">Degrees Overview</CardTitle>
          <CardDescription className="mt-2">
            Manage and organize degrees for better categorization, role
            matching, and talent assessment across your organization.
          </CardDescription>
        </div>
        <Button
          className="rounded-xl sm:ml-6 w-full sm:w-auto mt-2 sm:mt-0"
          size="sm"
          onClick={handleAddDegree}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Degree
        </Button>
      </div>

      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Search Degrees</CardTitle>
              <CardDescription className="mt-2">
                Search for degrees by name to find exactly what you are looking
                for. Use the search functionality to quickly locate specific
                degrees.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col md:flex-row flex-wrap gap-4 justify-start items-end pt-6">
                <div className="w-full md:w-1/3 min-w-48">
                  <Label className="text-sm mb-1">Degree Name</Label>
                  <Input
                    placeholder="Enter degree name to search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="w-full"
                  />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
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
            <CardTitle className="text-brand-600">Degrees List</CardTitle>
            <CardDescription className="mt-2">
              Showing {degrees.length} degrees{" "}
              {searchQuery && `for "${searchQuery}"`}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {degrees.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {searchQuery
                  ? `No degrees found for "${searchQuery}"`
                  : "No degrees found"}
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
                      Degree Name
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {degrees.map((degree, index) => (
                    <TableRow key={degree._id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>
                        <div className="font-medium">{degree.degree_title}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(degree)}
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
                                  Delete Degree
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete{" "}
                                  {degree.degree_title}? This action cannot be
                                  undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-white hover:bg-destructive/90"
                                  onClick={() => handleDelete(degree._id)}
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

      {/* Add Degree Dialog */}
      <Dialog
        open={isAddDialogOpen}
        onOpenChange={() => handleDialogClose("add")}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Degree</DialogTitle>
            <DialogDescription>
              Enter the name of the new degree you want to add.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Degree Name</Label>
              <Input
                id="degreeName"
                value={formData.name}
                onChange={(e) => setFormData({ name: e.target.value })}
                placeholder="Enter degree name"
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
              disabled={isSubmitting || !(formData.name || '').trim()}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Degree"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Degree Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={() => handleDialogClose("edit")}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Degree</DialogTitle>
            <DialogDescription>
              Update the name of this degree.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Degree Name</Label>
              <Input
                id="editDegreeName"
                value={formData.name}
                onChange={(e) => setFormData({ name: e.target.value })}
                placeholder="Enter degree name"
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
              disabled={isSubmitting || !(formData.name || '').trim()}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Degree"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
