"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { SerializedEditorState } from "lexical";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Save, Loader2 } from "lucide-react";
import Crumbs from "@/components/crumbs";
import { toast } from "sonner";
import { Editor } from "@/components/blocks/editor-00/editor";
import { teamsApi } from "@/lib/services/teamsApi";
import { grievanceApi } from "@/lib/services/grievanceApi";
import { getCookie } from "@/lib/cookies";
import { convertEditorStateToHtml } from "@/lib/config/convertToHTML";
import { LexicalEditor } from "lexical";

interface RelationshipManager {
  _id: string;
  fullName: string;
  profilePicture: string | null;
}

type Assignee = {
  _id: string;
  email: string;
};

type IssueCategory = {
  _id: string;
  name: string;
  description: string;
  authorityEmail: string;
  defaultAssignee: Assignee;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
};

interface TicketFormData {
  title: string;
  description: SerializedEditorState;
  priority: string;
  issueCategory: string;
  assignedTo: string;
}

interface EditorTextNode {
  text?: string;
  type?: string;
  children?: EditorTextNode[];
}

interface EditorChild {
  children?: EditorTextNode[];
  type?: string;
}

interface EditorRoot {
  children?: EditorChild[];
}

interface TypedSerializedEditorState {
  root?: EditorRoot;
}

// Initial editor state
const initialEditorValue = {
  root: {
    children: [
      {
        children: [],
        direction: "ltr",
        format: "",
        indent: 0,
        type: "paragraph",
        version: 1,
      },
    ],
    direction: "ltr",
    format: "",
    indent: 0,
    type: "root",
    version: 1,
  },
} as unknown as SerializedEditorState;

// Priority options
const priorityOptions = [
  { value: "High", label: "High" },
  { value: "Medium", label: "Medium" },
  { value: "Low", label: "Low" },
];

export default function AddTicket() {
  const router = useRouter();
  const editorRef = useRef<LexicalEditor | null>(null);
  const token = getCookie("token") || "";
  const [formData, setFormData] = useState<TicketFormData>({
    title: "",
    description: initialEditorValue,
    priority: "",
    issueCategory: "",
    assignedTo: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [relationshipManagers, setRelationshipManagers] = useState<
    RelationshipManager[]
  >([]);
  const [issueCategories, setIssueCategories] = useState<IssueCategory[]>([]);

  const breadcrumbs = {
    parents: [
      { id: 1, name: "Dashboard", isDashboard: true },
      { id: 2, name: "Tickets", link: "/tickets" },
    ],
    title: "Add New Ticket",
  };

  useEffect(() => {
    if (token) {
      fetchRelationshipManagers();
    }
  }, [token]);

  // Fetch issue categories
  useEffect(() => {
    fetchIssueCategories();
  }, []);

  const fetchRelationshipManagers = async (): Promise<void> => {
    try {
      const response = await teamsApi.getRMList(token);
      if (response && response.data) {
        setRelationshipManagers(response.data);
      }
    } catch (error) {
      console.error("Error fetching relationship managers", error);
      toast.error("Failed to load relationship managers");
    }
  };

  const fetchIssueCategories = async (): Promise<void> => {
    try {
      const response = await grievanceApi.getIssueCategories();
      if (response) {
        setIssueCategories(response || []);
      }
    } catch (error) {
      console.error("Error fetching issue categories", error);
      toast.error("Failed to load issue categories");
    }
  };

  const handleEditorChange = (editorState: SerializedEditorState) => {
    setFormData((prev) => ({
      ...prev,
      description: editorState,
    }));
  };

  // Helper function to check if editor has content
  const hasEditorContent = (editorState: SerializedEditorState): boolean => {
    try {
      const root = (editorState as TypedSerializedEditorState).root;
      if (!root || !root.children || root.children.length === 0) return false;
      const checkNodeForContent = (node: EditorTextNode): boolean => {
        // If it's a text node, check if it has text
        if (node.type === "text") {
          return node.text !== undefined && node.text.trim().length > 0;
        }
        // If it has children, recursively check them
        if (node.children && node.children.length > 0) {
          return node.children.some((child: EditorTextNode) =>
            checkNodeForContent(child)
          );
        }
        return false;
      };
      return root.children.some((child: EditorChild) =>
        checkNodeForContent(child as EditorTextNode)
      );
    } catch (error) {
      console.error("Error checking editor content:", error);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      !formData.title.trim() ||
      !hasEditorContent(formData.description) ||
      !formData.issueCategory
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!editorRef.current) {
      toast.error("Editor not initialized");
      return;
    }
    setIsSubmitting(true);
    try {
      const htmlContent = convertEditorStateToHtml(editorRef.current);
      const ticketData = {
        title: formData.title.trim(),
        description: htmlContent,
        priority: formData.priority,
        issueCategory: formData.issueCategory,
        assignedTo: formData.assignedTo,
      };

      const response = await grievanceApi.createTicket(ticketData);
      if (response) {
        toast.success("Ticket created successfully!");
        router.push("/tickets");
      }
    } catch (error) {
      console.error("Error creating ticket:", error);
      toast.error("Failed to create ticket. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/tickets");
  };

  // Prevent form submission on keyboard shortcuts
  const handleFormKeyDown = (e: React.KeyboardEvent) => {
    // Allow Ctrl+Z (undo) and Ctrl+Y (redo) to work in the editor
    if (e.ctrlKey && (e.key === "z" || e.key === "y")) {
      return; // Don't prevent these - let them pass through to the editor
    }
    // Prevent other keyboard shortcuts
    if (e.ctrlKey && (e.key === "s" || e.key === "b" || e.key === "i")) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (e.key === "Enter" && e.target !== e.currentTarget) {
      const target = e.target as HTMLElement;
      if (
        target.tagName !== "BUTTON" &&
        !target.getAttribute("type")?.includes("submit")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="p-4">
        <div className="flex items-center gap-4 mb-6">
          <div>
            <CardTitle>Create New Ticket</CardTitle>
            <CardDescription>
              Create a new support ticket with all the necessary details.
            </CardDescription>
          </div>
        </div>
        <form
          onSubmit={handleSubmit}
          onKeyDown={handleFormKeyDown}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Ticket Details</CardTitle>
                  <CardDescription>
                    Enter the main details for your support ticket.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title" className="text-sm font-medium">
                      Ticket Title *
                    </Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      placeholder="Enter ticket title"
                      className="text-lg"
                      onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label
                      htmlFor="issueCategory"
                      className="text-sm font-medium"
                    >
                      Issue Category *
                    </Label>
                    <Select
                      value={formData.issueCategory}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          issueCategory: value,
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select issue category" />
                      </SelectTrigger>
                      <SelectContent>
                        {issueCategories.map((cat) => (
                          <SelectItem key={cat._id} value={cat._id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label
                      htmlFor="description"
                      className="text-sm font-medium"
                    >
                      Description *
                    </Label>
                    <div className="border rounded-md">
                      <Editor
                        height={460}
                        ref={editorRef}
                        editorSerializedState={formData.description}
                        onSerializedChange={handleEditorChange}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            {/* Sidebar */}
            <div className="space-y-6">
              {/* Ticket Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Ticket Settings</CardTitle>
                  <CardDescription>
                    Configure priority and assignment settings.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="priority" className="text-sm font-medium">
                      Priority
                    </Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, priority: value }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        {priorityOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <span
                              className={`inline-block w-2 h-2 rounded-full mr-2 ${
                                option.value === "High"
                                  ? "bg-red-500"
                                  : option.value === "Medium"
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                              }`}
                            />
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="assignedTo" className="text-sm font-medium">
                      Assign To
                    </Label>
                    <Select
                      value={formData.assignedTo}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, assignedTo: value }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a relationship manager" />
                      </SelectTrigger>
                      <SelectContent className="max-h-56 overflow-auto">
                        {relationshipManagers.map((rm) => (
                          <SelectItem key={rm._id} value={rm._id}>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage
                                  src={rm.profilePicture || ""}
                                  alt={rm.fullName || "RM"}
                                />
                                <AvatarFallback className="text-xs">
                                  {rm.fullName
                                    ? rm.fullName.charAt(0).toUpperCase()
                                    : "RM"}
                                </AvatarFallback>
                              </Avatar>
                              <span>{rm.fullName || "Unnamed RM"}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
              {/* Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button type="submit" className="w-full gap-2">
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating Ticket
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Create Ticket
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleCancel}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
