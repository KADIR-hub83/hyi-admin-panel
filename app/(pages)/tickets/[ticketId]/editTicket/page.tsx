"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Crumbs from "@/components/crumbs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { SerializedEditorState, SerializedLexicalNode } from "lexical";
import { Editor } from "@/components/blocks/editor-00/editor";
import {
  MessageCircle,
  Send,
  Loader2,
  Lock,
  AlertTriangle,
  X,
  ArrowLeft,
} from "lucide-react";
import { getCookie } from "@/lib/cookies";
import { grievanceApi } from "@/lib/services/grievanceApi";
import { talentApi } from "@/lib/services/talentApi";
import { convertEditorStateToHtml } from "@/lib/config/convertToHTML";
import { LexicalEditor } from "lexical";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface User {
  _id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  userType?: string;
}
interface IssueCategory {
  _id?: string;
  name?: string;
}
interface Comment {
  _id?: string;
  text: string | SerializedEditorState;
  commentedBy?: User | string;
  createdAt?: string;
  updatedAt?: string;
}
interface EditorTextNode {
  text?: string;
  type?: string;
  format?: number;
  style?: string;
  mode?: string;
  detail?: number;
}
interface EditorNode {
  type?: string;
  text?: string;
  children?: EditorNode[];
}
interface EditorChild {
  children?: EditorTextNode[];
  type?: string;
  format?: string;
  indent?: number;
  direction?: string;
  version?: number;
  tag?: string;
  style?: string;
}
interface EditorRoot {
  children?: EditorChild[];
  direction?: string;
  format?: string;
  indent?: number;
  type?: string;
  version?: number;
}
interface TypedSerializedEditorState {
  root?: EditorRoot;
}
interface TicketData {
  _id: string;
  ticketId: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  issueCategory: IssueCategory;
  createdBy: User;
  assignedTo: User;
  isAssigned: boolean;
  attachments: File | null;
  createdAt: string;
  updatedAt: string;
  closeComment?: string;
}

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

// Helper function to check if editor has content
const hasEditorContent = (editorState: SerializedEditorState): boolean => {
  try {
    const root = (editorState as TypedSerializedEditorState).root;
    if (!root || !root.children || root.children.length === 0) return false;
    const checkNodeForContent = (node: EditorNode): boolean => {
      // If it's a text node, check if it has text
      if (node.type === "text") {
        return node.text !== undefined && node.text.trim().length > 0;
      }
      // If it has children, recursively check them
      if (node.children && node.children.length > 0) {
        return node.children.some((child: EditorNode) =>
          checkNodeForContent(child)
        );
      }
      return false;
    };
    return root.children.some((child: EditorChild) =>
      checkNodeForContent(child as EditorNode)
    );
  } catch (error) {
    console.error("Error checking editor content:", error);
    return false;
  }
};
// Helper function to extract text from editor state (for fallback display)
const extractTextFromEditorState = (
  editorState: SerializedEditorState<SerializedLexicalNode>
): string => {
  try {
    const root = (editorState as TypedSerializedEditorState).root;
    if (!root || !root.children || root.children.length === 0) return "";
    let text = "";
    root.children.forEach((child: EditorChild) => {
      if (child.children && child.children.length > 0) {
        child.children.forEach((textNode: EditorTextNode) => {
          if (textNode.text) {
            text += textNode.text;
          }
        });
        text += "\n"; // Add line break after each paragraph/block
      }
    });
    return text.trim();
  } catch (error) {
    console.error("Error extracting text from editor state:", error);
    return "";
  }
};

// Helper function to safely parse JSON string to editor state
const parseEditorState = (content: string): SerializedEditorState | null => {
  try {
    // First check if the string looks like JSON
    if (!content.trim().startsWith("{") && !content.trim().startsWith("[")) {
      return null; // Not JSON, return null
    }
    const parsed = JSON.parse(content);
    // Validate that it has the structure of a SerializedEditorState
    if (
      parsed &&
      typeof parsed === "object" &&
      parsed.root &&
      parsed.root.children
    ) {
      return parsed as SerializedEditorState;
    }
    return null; // Not a valid editor state structure
  } catch (error) {
    // Silently return null for non-JSON strings instead of logging error
    console.log(error);
    return null;
  }
};

// Helper function to calculate editor height based on content
const calculateEditorHeight = (
  content: string | SerializedEditorState
): string => {
  let textContent = "";
  let itemCount = 0;
  const countItems = (node: EditorNode): void => {
    if (node.type === "listitem") {
      itemCount++;
    }
    if (node.type === "text" && node.text) {
      textContent += node.text;
    }
    if (node.children) {
      node.children.forEach((child: EditorNode) => countItems(child));
    }
  };
  if (typeof content === "string") {
    // Check if it's HTML content
    if (content.includes("<") && content.includes(">")) {
      // For HTML content, estimate based on tags and text
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = content;
      textContent = tempDiv.textContent || tempDiv.innerText || "";
      // Count list items in HTML
      const listItems = tempDiv.querySelectorAll("li");
      itemCount = listItems.length;
    } else {
      // Try to parse as JSON (backward compatibility)
      const parsedState = parseEditorState(content);
      if (parsedState) {
        const root = (parsedState as TypedSerializedEditorState).root;
        if (root?.children) {
          root.children.forEach((child: EditorChild) =>
            countItems(child as EditorNode)
          );
        }
      } else {
        // Plain text
        textContent = content;
      }
    }
  } else {
    // Handle SerializedEditorState (backward compatibility)
    const root = (content as TypedSerializedEditorState).root;
    if (root?.children) {
      root.children.forEach((child: EditorChild) =>
        countItems(child as EditorNode)
      );
    }
  }
  // Calculate height based on content and list items
  const lines = textContent.split("\n").length;
  const charCount = textContent.length;
  const estimatedTextLines = Math.max(lines, Math.ceil(charCount / 80));
  // Add extra height for list items (each list item needs more space)
  const totalLines = estimatedTextLines + (itemCount > 0 ? itemCount : 0);
  // Minimum height of 80px for lists, 60px for regular content
  const minHeight = itemCount > 0 ? 100 : 80;
  const lineHeight = 28; // Increased line height for better list spacing
  const calculatedHeight = Math.max(minHeight, totalLines * lineHeight);
  // Increased max height for lists
  const maxHeight = itemCount > 0 ? 400 : 300;
  return `${Math.min(calculatedHeight, maxHeight)}px`;
};

// Helper function to render rich text content
const renderRichTextContent = (content: string | SerializedEditorState) => {
  const editorHeight = calculateEditorHeight(content);
  // If content is already a string, check if it's JSON
  if (typeof content === "string") {
    // Check if it looks like HTML content
    if (content.includes("<") && content.includes(">")) {
      return (
        <div
          className="prose prose-sm max-w-none overflow-auto text-gray-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      );
    }
    // Try to parse as JSON first (for backward compatibility with old serialized editor states)
    const parsedState = parseEditorState(content);
    if (parsedState) {
      try {
        return (
          <div className="prose prose-sm max-w-none overflow-auto">
            <Editor
              height={editorHeight}
              className="border-none shadow-none py-0 mt-0"
              editorSerializedState={parsedState}
              onSerializedChange={() => {}}
              readOnly={true}
            />
          </div>
        );
      } catch (error) {
        console.error("Error rendering parsed editor state:", error);
        // Fallback to extracting text from parsed state
        const fallbackText = extractTextFromEditorState(parsedState);
        return (
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {fallbackText}
          </p>
        );
      }
    }

    // If not JSON and not HTML, render as plain text
    return (
      <div className="max-h-60 overflow-y-auto">
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
          {content}
        </p>
      </div>
    );
  }
  // If content is a SerializedEditorState, render it with the Editor component (backward compatibility)
  try {
    return (
      <div className="prose prose-sm max-w-none overflow-auto">
        <Editor
          height={editorHeight}
          editorSerializedState={content}
          onSerializedChange={() => {}}
          readOnly={true}
        />
      </div>
    );
  } catch (error) {
    // Fallback to plain text if there's an error
    console.error("Error rendering rich text:", error);
    const fallbackText = extractTextFromEditorState(content);
    return (
      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
        {fallbackText}
      </p>
    );
  }
};

export default function EditTicket() {
  const router = useRouter();
  const editorRef = useRef<LexicalEditor | null>(null);
  const params = useParams();
  const ticketId = params.ticketId as string;
  const token = getCookie("token") || "";
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState(initialEditorValue);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [adminId, setAdminId] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<TicketData | null>(null);
  const [closeComment, setCloseComment] = useState("");
  const [commentError, setCommentError] = useState("");

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!token) return;
      try {
        const response = await talentApi.getUserData(token);
        if (response?.data?._id) {
          setAdminId(response.data._id);
        }
      } catch (error) {
        console.error("Error fetching user data", error);
      }
    };
    fetchAdminData();
  }, [token]);

  useEffect(() => {
    fetchTicketData(ticketId);
  }, []);

  useEffect(() => {
    if (ticketId) {
      fetchComments(ticketId);
    }
  }, [ticketId]);

  const fetchTicketData = async (ticketId: string) => {
    try {
      const response = await grievanceApi.getTicketById({ ticketId });
      setSelectedTicket(response.data || []);
    } catch (err) {
      console.error("Failed to fetch comments", err);
    }
  };

  const fetchComments = async (ticketId: string) => {
    setLoadingComments(true);
    try {
      const response = await grievanceApi.getAllComments({ ticketId });
      setComments(response || []);
    } catch (err) {
      console.error("Failed to fetch comments", err);
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const submitComment = async () => {
    if (!hasEditorContent(newComment) || !ticketId) return;
    if (!editorRef.current) {
      toast.error("Editor not initialized");
      return;
    }
    setIsSubmitting(true);
    try {
      // Create comment data similar to ticket creation format
      const htmlContent = convertEditorStateToHtml(editorRef.current);
      const commentData = {
        ticketId: ticketId,
        text: htmlContent,
        commentedBy: adminId,
      };
      await grievanceApi.addComment(commentData);
      // Clear the editor by setting a new empty state
      if (editorRef.current) {
        editorRef.current.update(() => {
          const root = editorRef.current!.getRootElement();
          if (root) {
            root.innerHTML = "";
          }
        });
        // Parse and set the initial empty state
        const emptyState = editorRef.current.parseEditorState(
          JSON.stringify(initialEditorValue)
        );
        editorRef.current.setEditorState(emptyState);
      }
      // Reset the state
      setNewComment(initialEditorValue);
      await fetchComments(ticketId);
    } catch (err) {
      console.error("Failed to add comment", err);
      // If the API doesn't support SerializedEditorState, fallback to plain text
      try {
        const textContent = extractTextFromEditorState(newComment);
        const fallbackCommentData = {
          ticketId: ticketId,
          text: textContent,
          commentedBy: adminId,
        };
        await grievanceApi.addComment(fallbackCommentData);
        // Clear the editor the same way
        if (editorRef.current) {
          editorRef.current.update(() => {
            const root = editorRef.current!.getRootElement();
            if (root) {
              root.innerHTML = "";
            }
          });
          const emptyState = editorRef.current.parseEditorState(
            JSON.stringify(initialEditorValue)
          );
          editorRef.current.setEditorState(emptyState);
        }
        setNewComment(initialEditorValue);
        await fetchComments(ticketId);
      } catch (fallbackErr) {
        console.error("Failed to add comment with fallback", fallbackErr);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeTicket = async (ticketId: string, comment: string) => {
    try {
      await grievanceApi.updateTicket(ticketId, {
        status: "closed",
        closeComment: comment,
      });
      await fetchTicketData(ticketId);
    } catch (err) {
      console.error("Failed to close ticket", err);
    }
  };

  const handleCancel = () => {
    router.push("/tickets");
  };

  const getStatusBadgeStyles = (status?: string) => {
    switch (status) {
      case "closed":
        return "bg-red-50 text-red-700 border-red-200 hover:bg-red-100";
      case "open":
        return "bg-green-50 text-green-700 border-green-200 hover:bg-green-100";
      case "hold":
        return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100";
    }
  };

  const formatUserName = (user: User | undefined) => {
    if (!user) return "Unknown User";
    return (
      `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      user.email ||
      "Anonymous"
    );
  };

  const getCommentAuthor = (commentedBy: User | string | undefined) => {
    if (!commentedBy) return "Anonymous";
    if (typeof commentedBy === "string") return commentedBy;
    return commentedBy.email || formatUserName(commentedBy);
  };

  const handleSubmitComment = () => {
    if (!hasEditorContent(newComment)) return;
    submitComment();
  };

  if (!ticketId) return null;

  const breadcrumbs = {
    parents: [
      { id: 1, name: "Dashboard", isDashboard: true },
      { id: 2, name: "Tickets", link: "/tickets" },
    ],
    title: "Update Ticket",
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex flex-col">
        <div className="flex-shrink-0 p-4 border-b bg-white">
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1">
              <div className="text-lg font-semibold text-gray-900 capitalize">
                {selectedTicket?.title || "Untitled Ticket"}
              </div>
              {selectedTicket?.description &&
                !/<[a-z][\s\S]*>/i.test(selectedTicket.description) && (
                  <div className="text-sm text-gray-700 mt-1">
                    {selectedTicket.description}
                  </div>
                )}
            </div>
            <Badge
              className={`text-xs px-3 py-1.5 rounded-full border font-semibold ml-4 ${getStatusBadgeStyles(
                selectedTicket?.status
              )}`}
            >
              {selectedTicket?.status?.toUpperCase() || "UNKNOWN"}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              Comments ({comments?.length || 0})
            </div>
            {selectedTicket?.updatedAt && (
              <p className="text-xs text-gray-500">
                Last updated:{" "}
                {format(
                  new Date(selectedTicket?.updatedAt),
                  "MMM d, yyyy h:mm a"
                )}
              </p>
            )}
          </div>
        </div>
        <div className="flex-1">
          <div className="h-full overflow-y-auto bg-gray-50/50">
            {loadingComments ? (
              <div className="flex items-center justify-center h-full py-6">
                <div className="space-y-2 text-center">
                  <Loader2 className="w-6 h-6 mx-auto animate-spin text-gray-400" />
                  <p className="text-gray-500">Loading comments...</p>
                </div>
              </div>
            ) : !comments || comments.length === 0 ? (
              <div className="flex items-center justify-center h-full text-center py-28">
                <div className="space-y-2">
                  <div className="w-12 h-12 mx-auto bg-gray-200 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No comments yet</p>
                  <p className="text-sm text-gray-400">
                    Be the first to add a comment!
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 space-y-4">
                {comments.map((comment, index) => (
                  <div
                    key={comment._id || index}
                    className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {getCommentAuthor(comment.commentedBy)
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {getCommentAuthor(comment.commentedBy)}
                          </p>
                        </div>
                      </div>
                      <time className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                        {comment.createdAt
                          ? format(
                              new Date(comment.createdAt),
                              "MMM d, yyyy h:mm a"
                            )
                          : "N/A"}
                      </time>
                    </div>
                    <div className="prose prose-sm max-w-none">
                      {renderRichTextContent(comment.text)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {/* Footer Section - Fixed */}
        <div className="flex-shrink-0 p-4 bg-white border-t">
          {selectedTicket?.status === "closed" ? (
            <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-center mb-4">
              <div className="flex items-center justify-center space-x-2 text-red-600">
                <Lock className="w-5 h-5" />
                <p className="font-medium">This ticket is closed</p>
              </div>
              {selectedTicket?.closeComment ? (
                <p className="mt-1 text-sm">
                  Comment Added: {selectedTicket?.closeComment}
                </p>
              ) : (
                <p className="text-red-600 text-sm mt-1">
                  No further comments can be added to closed tickets.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4 mb-4">
              <div className="space-y-2">
                <div className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  Add Comment
                </div>
                <div className="border border-gray-300 rounded-lg overflow-hidden">
                  <Editor
                    ref={editorRef}
                    editorSerializedState={newComment}
                    onSerializedChange={setNewComment}
                    height={300}
                  />
                </div>
              </div>
            </div>
          )}
          <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 w-full">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="flex items-center gap-2 justify-center"
            >
              <ArrowLeft className="w-4 h-4" />
              Cancel
            </Button>
            {selectedTicket?.status !== "closed" && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirm(true)}
                  disabled={selectedTicket?.status === "closed"}
                  className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600"
                >
                  <X className="w-4 h-4" />
                  Close Ticket
                </Button>
                <Button
                  onClick={handleSubmitComment}
                  disabled={!hasEditorContent(newComment) || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Post Comment
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="w-full sm:w-[90%] md:w-[60%] lg:w-[35%] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
              Close Ticket
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              This action will mark the ticket as closed, and prevent further
              comments from being added. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-3 mb-1">
            <Label className="mb-2">Add Comment *</Label>
            <Textarea
              className="h-32"
              rows={4}
              placeholder="Reason for closing the ticket..."
              value={closeComment}
              onChange={(e) => {
                setCloseComment(e.target.value);
                if (e.target.value.trim()) setCommentError("");
              }}
            />
            {commentError && (
              <p className="text-sm text-red-600 mt-1">{commentError}</p>
            )}
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setShowConfirm(false);
                setCloseComment("");
                setCommentError("");
              }}
              className="border-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!closeComment.trim()) {
                  setCommentError(
                    "Please enter a comment before closing the ticket."
                  );
                  return;
                }
                if (ticketId) {
                  await closeTicket(ticketId, closeComment.trim());
                  setShowConfirm(false);
                  setCloseComment("");
                }
              }}
              className="bg-red-600 hover:bg-red-700 text-white hover:text-white"
            >
              <Lock className="w-4 h-4" />
              Close Ticket
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
