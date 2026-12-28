"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import { Trash2, Users, Plus, Edit } from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import CreateRoleDialog from "@/components/roles/CreateRoleDialog";
import DeleteRoleDialog from "@/components/roles/DeleteRoleDialog";
import EditRoleDialog from "@/components/roles/EditRoleDialog";

// Define types based on actual API response
interface Role {
  _id: string;
  name: string;
  __v: number;
}

interface FilterParams {
  name?: string;
}

export default function Roles() {
  const token = getCookie("token") || "";
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [openCreateRoleDialog, setOpenCreateRoleDialog] = useState(false);
  const [openEditRoleDialog, setOpenEditRoleDialog] = useState(false);
  const [openDeleteRoleDialog, setOpenDeleteRoleDialog] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterParams>({
    name: "",
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Roles List",
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleFilterChange = (field: keyof FilterParams, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    fetchRoles();
  };

  const resetFilters = () => {
    const clearedFilters = { name: "" };
    setFilters(clearedFilters);
    fetchRoles(clearedFilters);
  };

  const fetchRoles = async (customFilters?: FilterParams): Promise<void> => {
    const activeFilters = customFilters ?? filters;
    setLoading(true);
    setError(null);
    try {
      const response = await dataManagementApi.getAllRoles(token);
      let rolesData: Role[] = [];
      if (Array.isArray(response)) {
        rolesData = response;
      } else if (response && response.data && Array.isArray(response.data)) {
        rolesData = response.data;
      } else {
        throw new Error("Invalid response format");
      }
      let filteredRoles = rolesData;
      if (activeFilters.name) {
        filteredRoles = rolesData.filter((role) =>
          role.name.toLowerCase().includes(activeFilters.name!.toLowerCase())
        );
      }
      setRoles(filteredRoles);
    } catch (error) {
      console.error("Error fetching Roles", error);
      setError("Failed to fetch Roles");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (roleId?: string) => {
    if (!roleId) return;
    setSelectedRoleId(roleId);
    setOpenDeleteRoleDialog(true);
  };

  const handleEditRole = (roleId?: string) => {
    if (!roleId) return;
    setSelectedRoleId(roleId);
    setOpenEditRoleDialog(true);
  };

  const renderColumnHeaders = () => {
    return (
      <TableRow className="w-full bg-gray-100 font-semibold">
        <TableHead className="w-[5%] text-gray-500">S.NO</TableHead>
        <TableHead className="w-[85%] text-gray-500">Role Name</TableHead>
        <TableHead className="w-[10%] text-gray-500">Action</TableHead>
      </TableRow>
    );
  };

  const renderTableRow = (role: Role, index: number) => {
    return (
      <TableRow className="items-center" key={role._id}>
        <TableCell className="font-medium">{index + 1}</TableCell>
        <TableCell>
          <div className="space-y-1">
            <div className="font-medium text-sm capitalize">{role.name}</div>
          </div>
        </TableCell>
        <TableCell>
          <div className="flex items-center justify-end gap-2">
            <Button
              onClick={() => handleEditRole(role._id)}
              className="gap-2"
              size="sm"
              variant="outline"
            >
              <Edit className="h-4 w-4" />
              Edit
            </Button>
            <Button
              onClick={() => handleDelete(role._id)}
              className="gap-2 text-destructive hover:text-destructive"
              size="sm"
              variant="outline"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </TableCell>
      </TableRow>
    );
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 pb-0 gap-4">
        <div>
          <CardTitle className="text-brand-600">Roles Overview</CardTitle>
          <CardDescription className="mt-2">
            Discover all user roles and permissions across the platform,
            allowing efficient team management and access control.
          </CardDescription>
        </div>
        <Button
          className="rounded-xl w-full sm:w-auto sm:ml-6 mt-2 sm:mt-0"
          size="sm"
          onClick={() => setOpenCreateRoleDialog(true)}
        >
          <Plus />
          Add Role
        </Button>
      </div>

      {/* Stats Cards 
      <div className="flex p-4 justify-content-between gap-4">
        <Card className="w-1/2 h-auto">
          <CardHeader>
            <CardTitle className="font-medium">Total Roles</CardTitle>
          </CardHeader>
          <CardContent className="font-semibold text-2xl">
            {stats.totalRoles}
          </CardContent>
        </Card>
        <Card className="w-1/2 h-auto">
          <CardHeader>
            <CardTitle className="font-medium">Active Roles</CardTitle>
          </CardHeader>
          <CardContent className="font-semibold text-2xl">
            {stats.totalRoles}
          </CardContent>
        </Card>
      </div> */}

      {/* Filters */}
      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Advanced Filters</CardTitle>
              <CardDescription className="mt-2">
                Filter roles by various criteria to find exactly what you are
                looking for. Use filters to narrow down your search results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-start items-end pt-6">
                <div className="w-full sm:w-1/3 min-w-48">
                  <Label className="text-sm mb-1">Role Name</Label>
                  <Input
                    placeholder="Enter role name"
                    value={filters.name || ""}
                    onChange={(e) => handleFilterChange("name", e.target.value)}
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto mt-4 sm:mt-0">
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

      {/* Roles Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">Roles List</CardTitle>
            <CardDescription className="mt-2">
              Showing {roles.length} roles total
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <Users className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading Roles...
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              {error}
            </div>
          ) : (
            <>
              <Table className="p-4">
                <TableHeader>{renderColumnHeaders()}</TableHeader>
                <TableBody>
                  {roles.length > 0 ? (
                    roles.map((role, index) => renderTableRow(role, index))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <Users className="h-8 w-8 text-gray-400" />
                          <span>No role records found</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </>
          )}
        </CardContent>
      </Card>
      <CreateRoleDialog
        open={openCreateRoleDialog}
        onClose={() => setOpenCreateRoleDialog(false)}
        onSuccess={fetchRoles}
      />
      <DeleteRoleDialog
        open={openDeleteRoleDialog}
        onClose={() => setOpenDeleteRoleDialog(false)}
        selectedRoleId={selectedRoleId}
        onSuccess={fetchRoles}
      />
      <EditRoleDialog
        open={openEditRoleDialog}
        onClose={() => setOpenEditRoleDialog(false)}
        selectedRoleId={selectedRoleId}
        onSuccess={fetchRoles}
      />
    </>
  );
}
