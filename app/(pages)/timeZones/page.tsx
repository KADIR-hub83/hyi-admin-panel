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

interface TimeZone {
  _id: string;
  name: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: TimeZone[];
}

interface TimeZoneFormData {
  name: string;
}

export default function TimeZones() {
  const [timeZones, setTimeZones] = useState<TimeZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTimeZone, setEditingTimeZone] = useState<TimeZone | null>(null);
  const [formData, setFormData] = useState<TimeZoneFormData>({
    name: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Time Zones List",
  };

  useEffect(() => {
    fetchTimeZones();
  }, []);

  const fetchTimeZones = async (query: string = ""): Promise<void> => {
    setLoading(true);
    try {
      const response = (await dataManagementApi.getAllTimeZones(
        query
      )) as ApiResponse;
      if (response.success && response.data) {
        setTimeZones(response.data);
      }
    } catch (error) {
      console.error("Error fetching time zones", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchTimeZones(searchQuery);
  };

  const resetSearch = () => {
    setSearchQuery("");
    fetchTimeZones("");
  };

  const resetForm = () => {
    setFormData({
      name: "",
    });
    setEditingTimeZone(null);
  };

  const handleAddTimeZone = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleEdit = (timeZone: TimeZone) => {
    setEditingTimeZone(timeZone);
    setFormData({
      name: timeZone.name,
    });
    setIsEditDialogOpen(true);
  };

  const handleSubmitAdd = async () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a time zone name");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await dataManagementApi.addTimeZone([
        { name: formData.name.trim() },
      ]);
      if (response.success) {
        setIsAddDialogOpen(false);
        resetForm();
        fetchTimeZones(searchQuery);
        toast.success("Time zone added successfully!");
      }
    } catch (error) {
      console.error("Error adding time zone:", error);
      toast.error("Failed to add time zone. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEdit = async () => {
    if (!editingTimeZone || !formData.name.trim()) {
      toast.error("Please enter a time zone name");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await dataManagementApi.editTimeZone(
        editingTimeZone._id,
        {
          name: formData.name.trim(),
        }
      );
      if (response.success) {
        setIsEditDialogOpen(false);
        resetForm();
        fetchTimeZones(searchQuery);
        toast.success("Time zone updated successfully!");
      }
    } catch (error) {
      console.error("Error updating time zone:", error);
      toast.error("Failed to update time zone. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (timeZoneId: string) => {
    try {
      await dataManagementApi.deleteTimeZone(timeZoneId);
      setTimeZones((prev) => prev.filter((tz) => tz._id !== timeZoneId));
      toast.success("Time zone deleted successfully!");
    } catch (error) {
      console.error("Error deleting time zone:", error);
      toast.error("Failed to delete time zone. Please try again.");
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
          <CardTitle className="text-brand-600">Time Zones Overview</CardTitle>
          <CardDescription className="mt-2">
            Manage and organize time zones for better scheduling, coordination,
            and global operations across your organization.
          </CardDescription>
        </div>
        <Button
          className="rounded-xl w-full sm:w-auto mt-2 sm:mt-0"
          size="sm"
          onClick={handleAddTimeZone}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Time Zone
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
                Search Time Zones
              </CardTitle>
              <CardDescription className="mt-2">
                Search for time zones by name to find exactly what you are
                looking for. Use the search functionality to quickly locate
                specific time zones.
              </CardDescription>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <div className="flex flex-wrap gap-4 justify-start items-end pt-6">
                <div className="w-full sm:w-1/3 min-w-48">
                  <Label className="text-sm mb-1">Time Zone Name</Label>
                  <Input
                    placeholder="Enter time zone name to search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="w-full"
                  />
                </div>

                <div className="flex flex-wrap gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                  <Button
                    variant="outline"
                    onClick={resetSearch}
                    className="w-full sm:w-auto"
                  >
                    Reset
                  </Button>
                  <Button
                    onClick={handleSearch}
                    className="gap-2 w-full sm:w-auto"
                  >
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
            <CardTitle className="text-brand-600">Time Zones List</CardTitle>
            <CardDescription className="mt-2">
              Showing {timeZones.length} time zones{" "}
              {searchQuery && `for "${searchQuery}"`}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {timeZones.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {searchQuery
                  ? `No time zones found for "${searchQuery}"`
                  : "No time zones found"}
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
                      Time Zone Name
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timeZones.map((timeZone, index) => (
                    <TableRow key={timeZone._id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>
                        <div className="font-medium">{timeZone.name}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(timeZone)}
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
                                  Delete Time Zone
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete{" "}
                                  {timeZone.name}? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-white hover:bg-destructive/90"
                                  onClick={() => handleDelete(timeZone._id)}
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

      {/* Add Time Zone Dialog */}
      <Dialog
        open={isAddDialogOpen}
        onOpenChange={() => handleDialogClose("add")}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Time Zone</DialogTitle>
            <DialogDescription>
              Enter the name of the new time zone you want to add.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Time Zone Name</Label>
              <Input
                id="timeZoneName"
                value={formData.name}
                onChange={(e) => setFormData({ name: e.target.value })}
                placeholder="Enter time zone name"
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
                "Add Time Zone"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Time Zone Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={() => handleDialogClose("edit")}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Time Zone</DialogTitle>
            <DialogDescription>
              Update the name of this time zone.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Time Zone Name</Label>
              <Input
                id="editTimeZoneName"
                value={formData.name}
                onChange={(e) => setFormData({ name: e.target.value })}
                placeholder="Enter time zone name"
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
                "Update Time Zone"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
