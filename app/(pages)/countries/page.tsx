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

interface Country {
  _id: string;
  name: string;
  iso2: string;
}
interface CountryFormData {
  name: string;
  iso2: string;
}

export default function Countries() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [formData, setFormData] = useState<CountryFormData>({
    name: "",
    iso2: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Countries List",
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async (query: string = ""): Promise<void> => {
    setLoading(true);
    try {
      const response = await dataManagementApi.getAllCountries(query, "");
      if (response.success && response.data) {
        setCountries(response.data);
      }
    } catch (error) {
      console.error("Error fetching countries", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchCountries(searchQuery);
  };

  const resetSearch = () => {
    setSearchQuery("");
    fetchCountries("");
  };

  const resetForm = () => {
    setFormData({
      name: "",
      iso2: "",
    });
    setEditingCountry(null);
  };

  const handleAddCountry = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleEdit = (country: Country) => {
    setEditingCountry(country);
    setFormData({
      name: country.name,
      iso2: country.iso2,
    });
    setIsEditDialogOpen(true);
  };

  const handleSubmitAdd = async () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a country name");
      return;
    }
    setIsSubmitting(true);
    try {
      const countryData = {
        name: formData.name.trim(),
        iso2: formData.iso2.trim().toUpperCase(),
      };
      const response = await dataManagementApi.addCountry(countryData);
      if (response?.success || response?.status === "success") {
        setIsAddDialogOpen(false);
        resetForm();
        fetchCountries(searchQuery);
        toast.success("Country added successfully!");
      } else {
        toast.error(
          response?.message || "Failed to add country. Please try again."
        );
      }
    } catch (error) {
      console.error("Error adding country:", error);
      toast.error("Failed to add country. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEdit = async () => {
    if (!editingCountry || !formData.name.trim()) {
      toast.error("Please enter a country name");
      return;
    }

    setIsSubmitting(true);
    try {
      const updateData = {
        name: formData.name.trim(),
        ...(formData.iso2.trim() && {
          iso2: formData.iso2.trim().toUpperCase(),
        }),
      };
      const response = await dataManagementApi.editCountry(
        editingCountry._id,
        updateData
      );
      if (response.success) {
        setIsEditDialogOpen(false);
        resetForm();
        fetchCountries(searchQuery);
        toast.success("Country updated successfully!");
      }
    } catch (error) {
      console.error("Error updating country:", error);
      toast.error("Failed to update country. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (countryId: string) => {
    try {
      await dataManagementApi.deleteCountry(countryId);
      setCountries((prev) => prev.filter((c) => c._id !== countryId));
      toast.success("Country deleted successfully!");
    } catch (error) {
      console.error("Error deleting country:", error);
      toast.error("Failed to delete country. Please try again.");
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
          <CardTitle className="text-brand-600">Countries Overview</CardTitle>
          <CardDescription className="mt-2">
            Manage and organize countries for better location categorization,
            regional analysis, and geographic data management across your
            organization.
          </CardDescription>
        </div>
        <Button
          className="rounded-xl w-full sm:w-auto mt-2 sm:mt-0"
          size="sm"
          onClick={handleAddCountry}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Country
        </Button>
      </div>

      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Search Countries</CardTitle>
              <CardDescription className="mt-2">
                Search for countries by name or country code to find exactly
                what you are looking for. Use the search functionality to
                quickly locate specific countries.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent className="">
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-start items-start sm:items-end pt-6">
                <div className="w-full sm:w-1/3 min-w-48">
                  <Label className="text-sm mb-1">Country Name or Code</Label>
                  <Input
                    placeholder="Enter country name or code to search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    onClick={resetSearch}
                  >
                    Reset
                  </Button>
                  <Button
                    onClick={handleSearch}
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
            <CardTitle className="text-brand-600">Countries List</CardTitle>
            <CardDescription className="mt-2">
              Showing {countries.length} countries{" "}
              {searchQuery && `for "${searchQuery}"`}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {countries.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {searchQuery
                  ? `No countries found for "${searchQuery}"`
                  : "No countries found"}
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
                    <TableHead className="w-[30%] text-gray-500">
                      Country Name
                    </TableHead>
                    <TableHead className="w-[50%] text-gray-500">
                      Country Code
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {countries.map((country, index) => (
                    <TableRow key={country._id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>
                        <div className="font-medium">{country.name}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{country.iso2}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(country)}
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
                                  Delete Country
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {country.name}
                                  ? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-white hover:bg-destructive/90"
                                  onClick={() => handleDelete(country._id)}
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

      {/* Add Country Dialog */}
      <Dialog
        open={isAddDialogOpen}
        onOpenChange={() => handleDialogClose("add")}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Country</DialogTitle>
            <DialogDescription>
              Enter the details of the new country you want to add.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Country Name</Label>
              <Input
                id="countryName"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Enter country name"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmitAdd();
                  }
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Country Code</Label>
              <Input
                id="countryCode"
                value={formData.iso2}
                onChange={(e) =>
                  setFormData({ ...formData, iso2: e.target.value })
                }
                placeholder="Enter country code (e.g., US)"
                maxLength={2}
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
                "Add Country"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Country Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={() => handleDialogClose("edit")}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Country</DialogTitle>
            <DialogDescription>
              Update the details of this country.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Country Name</Label>
              <Input
                id="editCountryName"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Enter country name"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmitEdit();
                  }
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label className="text-sm font-medium">
                Country Code (Optional)
              </Label>
              <Input
                id="editCountryCode"
                value={formData.iso2}
                onChange={(e) =>
                  setFormData({ ...formData, iso2: e.target.value })
                }
                placeholder="Enter country code (e.g., US)"
                maxLength={2}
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
                "Update Country"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
