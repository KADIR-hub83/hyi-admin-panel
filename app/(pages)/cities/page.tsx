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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  Search,
  Loader2,
  Plus,
  X,
  Edit,
  Trash2,
  Check,
  ChevronDown,
} from "lucide-react";
import Crumbs from "@/components/crumbs";
import { toast } from "sonner";

interface CountryWithCities {
  _id: string;
  name: string;
  iso2: string;
  cities?: string[];
}

interface AddCityFormData {
  name: string;
  iso2: string;
  cities: string[];
}

interface CityData {
  countryId: string;
  countryName: string;
  countryCode: string;
  cityName: string;
  index: number;
}

export default function CountriesAndCitiesLazy() {
  const [countriesData, setCountriesData] = useState<CountryWithCities[]>([]);
  const [citiesData, setCitiesData] = useState<CityData[]>([]);
  const [countryCodes, setCountryCodes] = useState<string[]>([]);
  const [countryCodeOpen, setCountryCodeOpen] = useState(false);
  const [countryCodeSearch, setCountryCodeSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingCountryCodes, setLoadingCountryCodes] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string | undefined>(undefined);
  const [cityQuery, setCityQuery] = useState<string>("ba"); // Default city search
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formData, setFormData] = useState<AddCityFormData>({
    name: "",
    iso2: "",
    cities: [],
  });
  const [editingCity, setEditingCity] = useState<CityData | null>(null);
  const [editCityName, setEditCityName] = useState("");
  const [deletingCity, setDeletingCity] = useState<CityData | null>(null);
  const [cityInput, setCityInput] = useState("");

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Countries & Cities List",
  };

  useEffect(() => {
    fetchCountriesAndCities("IN", "ba");
  }, []);

  useEffect(() => {
    const fetchCountryCodes = async () => {
      setLoadingCountryCodes(true);
      try {
        let response;
        if (countryCodeSearch?.length >= 2) {
          response = await dataManagementApi.getAllCountryCodes(
            countryCodeSearch
          );
        } else {
          response = await dataManagementApi.getAllCountryCodes("");
        }
        if (response?.success && Array.isArray(response?.data)) {
          setCountryCodes(
            response.data
              .map((country: unknown): string => {
                if (typeof country === "string") return country;

                if (country && typeof country === "object") {
                  const item = country as {
                    isoCode?: unknown;
                    countryCode?: unknown;
                  };

                  if (typeof item.isoCode === "string") return item.isoCode;
                  if (typeof item.countryCode === "string") return item.countryCode;
                }

                return "";
              })
              .filter((code: unknown): code is string =>
                typeof code === "string" && code.trim().length > 0
              )
          );
        } else {
          setCountryCodes([]);
        }
      } catch (error) {
        console.error("Error fetching country codes:", error);
        toast.error("Failed to load country codes");
        setCountryCodes([]);
      } finally {
        setLoadingCountryCodes(false);
      }
    };
    fetchCountryCodes();
  }, [countryCodeSearch]);

  const filteredCountryCodes = countryCodes.filter((code) =>
    String(code).toLowerCase().includes(countryCodeSearch.toLowerCase())
  );

  const fetchCountriesAndCities = async (
    code: string = "",
    city: string = ""
  ): Promise<void> => {
    setLoading(true);
    try {
      const response = await dataManagementApi.getAllCountriesAndCities(
        "", // country name
        code, // country code
        city // city
      );
      if (response.success && response.data) {
        setCountriesData(response.data);
        // Transform data to show individual cities
        const cities: CityData[] = [];
        response.data.forEach((country: CountryWithCities) => {
          if (country.cities && country.cities.length > 0) {
            country.cities.forEach((cityName: string, index: number) => {
              cities.push({
                countryId: country._id,
                countryName: country.name,
                countryCode: country.iso2,
                cityName: cityName,
                index: index,
              });
            });
          }
        });
        setCitiesData(cities);
      }
    } catch (error) {
      console.error("Error fetching countries and cities", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchCountriesAndCities(searchQuery, cityQuery);
  };

  const resetSearch = () => {
    setSearchQuery("IN");
    setCityQuery("ba");
    fetchCountriesAndCities("IN", "ba");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleAddCity = () => {
    if (cityInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        cities: [...prev.cities, cityInput.trim()],
      }));
      setCityInput("");
    }
  };

  const handleRemoveCity = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      cities: prev.cities.filter((_, i) => i !== index),
    }));
  };

  const handleCityInputKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddCity();
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      iso2: "",
      cities: [],
    });
    setCityInput("");
  };

  const handleSubmitAddCities = async () => {
    if (
      !formData.name.trim() ||
      !formData.iso2.trim() ||
      formData.cities.length === 0
    ) {
      toast.error(
        "Please fill in all required fields and add at least one city."
      );
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await dataManagementApi.addCities({
        name: formData.name.trim(),
        iso2: formData.iso2.trim().toLowerCase(),
        cities: formData.cities.map((city) => ({ name: city.trim() })),
      });
      if (response.success) {
        await fetchCountriesAndCities(searchQuery, cityQuery);
        setIsAddDialogOpen(false);
        resetForm();
        toast.success("Cities added successfully!");
      } else {
        toast.error("Failed to add cities. Please try again.");
      }
    } catch (error) {
      console.error("Error adding cities:", error);
      toast.error("An error occurred while adding cities. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditCity = (city: CityData) => {
    setEditingCity(city);
    setEditCityName(city.cityName);
    setIsEditDialogOpen(true);
  };

  const handleSubmitEditCity = async () => {
    if (!editingCity || !editCityName.trim()) {
      toast.error("Please enter a valid city name.");
      return;
    }
    setIsUpdating(true);
    try {
      const country = countriesData.find(
        (c) => c._id === editingCity.countryId
      );
      if (!country) {
        toast.error("Country not found.");
        return;
      }
      const updatedCities = [...(country.cities || [])].map((city) =>
        typeof city === "string" ? { name: city } : city
      );
      updatedCities[editingCity.index] = { name: editCityName.trim() };
      const response = await dataManagementApi.updateCities(
        editingCity.countryId,
        {
          name: country.name,
          iso2: country.iso2,
          cities: updatedCities,
        }
      );
      if (response.success) {
        await fetchCountriesAndCities(searchQuery, cityQuery);
        setIsEditDialogOpen(false);
        setEditingCity(null);
        setEditCityName("");
        toast.success("City updated successfully!");
      } else {
        toast.error("Failed to update city. Please try again.");
      }
    } catch (error) {
      console.error("Error updating city:", error);
      toast.error(
        "An error occurred while updating the city. Please try again."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCity = (city: CityData) => {
    setDeletingCity(city);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDeleteCity = async () => {
    if (!deletingCity) return;
    setIsDeleting(true);
    try {
      const country = countriesData.find(
        (c) => c._id === deletingCity.countryId
      );
      if (!country) {
        toast.error("Country not found.");
        return;
      }
      const updatedCities = [...(country.cities || [])].map((city) =>
        typeof city === "string" ? { name: city } : city
      );
      updatedCities.splice(deletingCity.index, 1);
      const response = await dataManagementApi.updateCities(
        deletingCity.countryId,
        {
          name: country.name,
          iso2: country.iso2,
          cities: updatedCities,
        }
      );
      if (response.success) {
        await fetchCountriesAndCities(searchQuery, cityQuery);
        setIsDeleteDialogOpen(false);
        setDeletingCity(null);
        toast.success("City deleted successfully!");
      } else {
        toast.error("Failed to delete city. Please try again.");
      }
    } catch (error) {
      console.error("Error deleting city:", error);
      toast.error(
        "An error occurred while deleting the city. Please try again."
      );
    } finally {
      setIsDeleting(false);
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
          <CardTitle className="text-brand-600">
            Countries & Cities Overview
          </CardTitle>
          <CardDescription className="mt-2">
            Manage and organize countries and their cities for better location
            categorization, regional analysis, and geographic data management
            across your organization.
          </CardDescription>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="rounded-xl w-full sm:w-auto ml-0 sm:ml-6 mt-2 sm:mt-0"
              size="sm"
            >
              <Plus />
              Add Cities
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[555px]">
            <DialogHeader>
              <DialogTitle>Add Cities to Country</DialogTitle>
              <DialogDescription>
                Add new cities to a country. Enter the country details and add
                cities one by one.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                <Label className="sm:text-right text-sm">
                  Country Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="e.g., India"
                  className="sm:col-span-3 w-full"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                <Label className="sm:text-right text-sm">
                  Country Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="e.g., IN"
                  className="sm:col-span-3"
                  value={formData.iso2}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      iso2: e.target.value.toUpperCase(),
                    }))
                  }
                  maxLength={2}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-4">
                <Label className="sm:text-right text-sm pt-2">
                  Add Cities <span className="text-red-500">*</span>
                </Label>
                <div className="sm:col-span-3 space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      placeholder="Enter city name"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      onKeyPress={handleCityInputKeyPress}
                      className="w-full sm:w-auto flex-1"
                    />
                    <Button type="button" onClick={handleAddCity} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  {formData.cities.length > 0 && (
                    <div className="max-h-32 overflow-y-auto space-y-1 border rounded p-2">
                      {formData.cities.map((city, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-muted px-2 py-1 rounded text-sm"
                        >
                          <span>{city}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveCity(index)}
                            className="h-auto p-1"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Added {formData.cities.length} cities
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSubmitAddCities}
                disabled={
                  isSubmitting ||
                  !formData.name.trim() ||
                  !formData.iso2.trim() ||
                  formData.cities.length === 0
                }
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>Add Cities</>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit City Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px] w-full">
          <DialogHeader>
            <DialogTitle>Edit City</DialogTitle>
            <DialogDescription>
              Update the city name for {editingCity?.countryName} (
              {editingCity?.countryCode})
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label className="sm:text-right text-sm">
                City Name <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="Enter city name"
                className="sm:col-span-3 w-full"
                value={editCityName}
                onChange={(e) => setEditCityName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmitEditCity();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row sm:justify-end sm:space-x-2 space-y-2 sm:space-y-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setEditingCity(null);
                setEditCityName("");
              }}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSubmitEditCity}
              disabled={isUpdating || !editCityName.trim()}
              className="w-full sm:w-auto gap-2"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>Update City</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete City</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deletingCity?.cityName} from{" "}
              {deletingCity?.countryName}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setDeletingCity(null);
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteCity}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>Delete City</>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="m-4 mt-4">
        <CardContent>
          <CardTitle className="mb-2 text-brand-600">
            Search Countries & Cities
          </CardTitle>
          <CardDescription className="mb-4">
            Search for cities by country code and city name prefix. Use the
            search functionality to quickly locate specific cities.
          </CardDescription>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="w-full sm:w-1/3 min-w-48">
              <Label className="text-sm mb-1">Country Code</Label>
              <Popover open={countryCodeOpen} onOpenChange={setCountryCodeOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={countryCodeOpen}
                    className="w-full justify-between"
                  >
                    {searchQuery || "Select country code"}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    {loadingCountryCodes && (
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="popover-content p-0">
                  <div className="p-1">
                    <Input
                      placeholder="Search country code..."
                      value={countryCodeSearch}
                      onChange={(e) => setCountryCodeSearch(e.target.value)}
                      className="h-8 hover:border-none"
                    />
                  </div>
                  <div className="max-h-60 overflow-auto">
                    {filteredCountryCodes.length === 0 ? (
                      <div className="p-2 text-sm text-muted-foreground">
                        No country codes found.
                      </div>
                    ) : (
                      filteredCountryCodes.map((code) => (
                        <div
                          key={code}
                          className={cn(
                            "flex items-center justify-between px-2 py-1.5 text-sm cursor-pointer hover:bg-muted",
                            searchQuery === code && "bg-muted"
                          )}
                          onClick={() => {
                            setSearchQuery(code);
                            setCountryCodeOpen(false);
                            setCountryCodeSearch("");
                          }}
                        >
                          <span>{code}</span>
                          {searchQuery === code && (
                            <Check className="h-4 w-4" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="w-full sm:w-1/3 min-w-48">
              <Label className="text-sm mb-1">City Name Prefix</Label>
              <Input
                placeholder="Enter city prefix (e.g., sa)"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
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
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4" />
                Search
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cities Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="mb-2">
          <CardTitle className="text-brand-600">Cities List</CardTitle>
          <CardDescription className="mt-2">
            Showing {citiesData.length} cities{" "}
            {cityQuery && `for city prefix "${cityQuery}"`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {citiesData.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {searchQuery || cityQuery
                  ? `No cities found for your search criteria`
                  : "No cities found"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="w-full bg-gray-100 font-semibold">
                  <TableHead className="w-[10%] text-gray-500">S.No</TableHead>
                  <TableHead className="w-[30%] text-gray-500">City</TableHead>
                  <TableHead className="w-[25%] text-gray-500">
                    Country
                  </TableHead>
                  <TableHead className="w-[25%] text-gray-500">
                    Country Code
                  </TableHead>
                  <TableHead className="w-[10%] text-gray-500">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {citiesData.map((city, index) => (
                  <TableRow key={`${city.countryId}-${city.index}`}>
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell>
                      <div className="font-medium">{city.cityName}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{city.countryName}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{city.countryCode}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditCity(city)}
                          className="gap-1"
                        >
                          <Edit className="h-3 w-3" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteCity(city)}
                          className="gap-1 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
