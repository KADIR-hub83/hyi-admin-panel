// components/editor/plugins/toolbar/image-toolbar-plugin.tsx
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ImageIcon, Link, Trash2, Maximize2, Plus, Minus } from "lucide-react";
import { JSX, useCallback, useRef, useState, useEffect } from "react";
import {
  $getSelection,
  $isNodeSelection,
  $isRangeSelection,
  $isElementNode,
  LexicalNode,
} from "lexical";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { INSERT_IMAGE_COMMAND } from "../image-plugin";

// Type definitions for ImageNode properties
interface ImageNodeLike extends LexicalNode {
  __width?: number;
  _width?: number;
  __height?: number;
  _height?: number;
  __src?: string;
  _src?: string;
  src?: string;
  setWidthAndHeight?: (width?: number, height?: number) => void;
  setWidth?: (width: number) => void;
  setHeight?: (height: number) => void;
}

// Helper function to get image dimensions
const getImageDimensions = (
  src: string
): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = reject;
    img.src = src;
  });
};

// Helper function to check if a node is an image node
const isImageNode = (node: LexicalNode): node is ImageNodeLike => {
  const nodeType = node.getType();
  return (
    nodeType === "image" ||
    nodeType === "ImageNode" ||
    node.constructor.name === "ImageNode" ||
    node.constructor.name.toLowerCase().includes("image")
  );
};

export function ImageToolbarPlugin(): JSX.Element {
  const [editor] = useLexicalComposerContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isResizeDialogOpen, setIsResizeDialogOpen] = useState(false);
  const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false);
  const [selectedImageNode, setSelectedImageNode] = useState<ImageNodeLike | null>(null);
  const [imageWidth, setImageWidth] = useState<string>("");
  const [imageHeight, setImageHeight] = useState<string>("");
  const [originalWidth, setOriginalWidth] = useState<number>(0);
  const [originalHeight, setOriginalHeight] = useState<number>(0);
  const [hasSelectedImage, setHasSelectedImage] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [altText, setAltText] = useState<string>("");

  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert("File size must be less than 10MB");
        return;
      }
      // Create a FileReader to convert file to base64
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        if (src) {
          editor.dispatchCommand(INSERT_IMAGE_COMMAND, {
            altText: file.name,
            src,
            width: undefined,
            height: undefined,
          });
        }
      };
      reader.readAsDataURL(file);
      // Reset the input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [editor]
  );

  const handleButtonClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Open URL dialog instead of using prompt
  const handleInsertImageFromUrl = useCallback(() => {
    setImageUrl("");
    setAltText("");
    setIsUrlDialogOpen(true);
  }, []);

  // Handle URL dialog submission
  const handleUrlDialogSubmit = useCallback(() => {
    if (imageUrl.trim()) {
      editor.dispatchCommand(INSERT_IMAGE_COMMAND, {
        altText: altText.trim() || "Image",
        src: imageUrl.trim(),
        width: undefined,
        height: undefined,
      });
      setIsUrlDialogOpen(false);
      setImageUrl("");
      setAltText("");
    }
  }, [editor, imageUrl, altText]);

  // Remove selected image - Enhanced to handle different selection types
  const handleRemoveImage = useCallback(() => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isNodeSelection(selection)) {
        // Handle node selection
        const nodes = selection.getNodes();
        nodes.forEach((node) => {
          if (isImageNode(node)) {
            node.remove();
          }
        });
      } else if ($isRangeSelection(selection)) {
        // Handle range selection - look for image nodes in the selection
        const nodes = selection.getNodes();
        nodes.forEach((node) => {
          // Check if this node is an image or contains images
          if (isImageNode(node)) {
            node.remove();
          }
          // Also check children only if node is an ElementNode
          if ($isElementNode(node)) {
            const children = node.getChildren();
            children.forEach((child) => {
              if (isImageNode(child)) {
                child.remove();
              }
            });
          }
        });
      }
    });
  }, [editor]);

  // Open resize dialog for selected image with pre-filled dimensions
  const handleResizeImage = useCallback(async () => {
    editor.update(async () => {
      const selection = $getSelection();
      let imageNode: ImageNodeLike | null = null;
      if ($isNodeSelection(selection)) {
        const nodes = selection.getNodes();
        const foundNode = nodes.find((node) => isImageNode(node));
        if (foundNode && isImageNode(foundNode)) {
          imageNode = foundNode;
        }
      } else if ($isRangeSelection(selection)) {
        const nodes = selection.getNodes();
        // Look for image in selected nodes or their children
        for (const node of nodes) {
          if (isImageNode(node)) {
            imageNode = node;
            break;
          }
          // Check children
          if ($isElementNode(node)) {
            const children = node.getChildren();
            for (const child of children) {
              if (isImageNode(child)) {
                imageNode = child;
                break;
              }
            }
          }
          if (imageNode) break;
        }
      }
      if (imageNode) {
        setSelectedImageNode(imageNode);
        // Get current dimensions from node
        const currentWidth = imageNode.__width || imageNode._width;
        const currentHeight = imageNode.__height || imageNode._height;
        // Get image source to determine original dimensions
        const imageSrc = imageNode.__src || imageNode._src || imageNode.src;
        if (imageSrc) {
          try {
            // Get original image dimensions
            const { width: origWidth, height: origHeight } =
              await getImageDimensions(imageSrc);
            setOriginalWidth(origWidth);
            setOriginalHeight(origHeight);
            // Pre-fill with current dimensions or original dimensions if not set
            setImageWidth((currentWidth || origWidth).toString());
            setImageHeight((currentHeight || origHeight).toString());
          } catch (error) {
            console.error("Failed to get image dimensions:", error);
            // Fallback to current dimensions or empty
            setImageWidth(currentWidth?.toString() || "");
            setImageHeight(currentHeight?.toString() || "");
            setOriginalWidth(0);
            setOriginalHeight(0);
          }
        } else {
          // No image source available
          setImageWidth(currentWidth?.toString() || "");
          setImageHeight(currentHeight?.toString() || "");
          setOriginalWidth(0);
          setOriginalHeight(0);
        }
        setIsResizeDialogOpen(true);
      }
    });
  }, [editor]);

  // Apply resize changes
  const handleApplyResize = useCallback(() => {
    if (selectedImageNode) {
      editor.update(() => {
        const width = imageWidth ? parseInt(imageWidth) : undefined;
        const height = imageHeight ? parseInt(imageHeight) : undefined;
        if (selectedImageNode.setWidthAndHeight) {
          selectedImageNode.setWidthAndHeight(width, height);
        } else if (selectedImageNode.setWidth && selectedImageNode.setHeight) {
          if (width !== undefined) selectedImageNode.setWidth(width);
          if (height !== undefined) selectedImageNode.setHeight(height);
        } else {
          // Direct property assignment as fallback
          if (width !== undefined) {
            (selectedImageNode as ImageNodeLike).__width = width;
          }
          if (height !== undefined) {
            (selectedImageNode as ImageNodeLike).__height = height;
          }
        }
      });
      setIsResizeDialogOpen(false);
      setSelectedImageNode(null);
      setImageWidth("");
      setImageHeight("");
      setOriginalWidth(0);
      setOriginalHeight(0);
    }
  }, [editor, selectedImageNode, imageWidth, imageHeight]);

  // Plus/Minus handlers for width
  const handleWidthIncrement = useCallback(
    (increment: number) => {
      const currentWidth = parseInt(imageWidth) || 0;
      const newWidth = Math.max(10, currentWidth + increment); // Minimum 10px
      setImageWidth(newWidth.toString());
    },
    [imageWidth]
  );

  // Plus/Minus handlers for height
  const handleHeightIncrement = useCallback(
    (increment: number) => {
      const currentHeight = parseInt(imageHeight) || 0;
      const newHeight = Math.max(10, currentHeight + increment); // Minimum 10px
      setImageHeight(newHeight.toString());
    },
    [imageHeight]
  );

  // Reset to original size
  const handleResetToOriginal = useCallback(() => {
    if (originalWidth && originalHeight) {
      setImageWidth(originalWidth.toString());
      setImageHeight(originalHeight.toString());
    }
  }, [originalWidth, originalHeight]);

  // Enhanced debugging and selection detection
  useEffect(() => {
    const removeListener = editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection();
        let hasImage = false;
        if ($isNodeSelection(selection)) {
          const nodes = selection.getNodes();
          hasImage = nodes.some((node) => isImageNode(node));
        } else if ($isRangeSelection(selection)) {
          const nodes = selection.getNodes();
          // Check if any selected node is an image or contains images
          for (const node of nodes) {
            if (isImageNode(node)) {
              hasImage = true;
              break;
            }
            // Check children only if node is an ElementNode
            if ($isElementNode(node)) {
              const children = node.getChildren();
              for (const child of children) {
                if (isImageNode(child)) {
                  hasImage = true;
                  break;
                }
              }
            }
            if (hasImage) break;
          }
        }
        setHasSelectedImage(hasImage);
      });
    });
    return removeListener;
  }, [editor]);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleButtonClick}
            className="h-8 w-8 p-0"
          >
            <ImageIcon className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Insert Image</p>
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleInsertImageFromUrl}
            className="h-8 w-8 p-0"
          >
            <Link className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Insert Image from URL</p>
        </TooltipContent>
      </Tooltip>
      {/* Image-specific actions */}
      {hasSelectedImage && (
        <>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                type="button"
                size="sm"
                onClick={handleResizeImage}
                className="h-8 w-8 p-0"
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Resize Image</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                type="button"
                size="sm"
                onClick={handleRemoveImage}
                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Remove Image</p>
            </TooltipContent>
          </Tooltip>
        </>
      )}
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        style={{ display: "none" }}
      />
      
      {/* URL Input Dialog */}
      <Dialog open={isUrlDialogOpen} onOpenChange={setIsUrlDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Insert Image from URL</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="altText">Alt Text (optional)</Label>
              <Input
                id="altText"
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe the image"
                className="w-full"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsUrlDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUrlDialogSubmit}
              disabled={!imageUrl.trim()}
            >
              Insert Image
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Enhanced Resize Dialog */}
      <Dialog open={isResizeDialogOpen} onOpenChange={setIsResizeDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Resize Image</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            {/* Width Control */}
            <div className="space-y-2">
              <Label htmlFor="width">Width (px)</Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleWidthIncrement(-10)}
                  className="h-8 w-8 p-0"
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleWidthIncrement(-10)}
                  className="h-8 px-2 text-xs"
                >
                  -10
                </Button>
                <Input
                  id="width"
                  type="number"
                  value={imageWidth}
                  onChange={(e) => setImageWidth(e.target.value)}
                  placeholder="Auto"
                  className="flex-1 text-center"
                  min="10"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleWidthIncrement(10)}
                  className="h-8 px-2 text-xs"
                >
                  +10
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleWidthIncrement(10)}
                  className="h-8 w-8 p-0"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
            {/* Height Control */}
            <div className="space-y-2">
              <Label htmlFor="height">Height (px)</Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleHeightIncrement(-10)}
                  className="h-8 w-8 p-0"
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleHeightIncrement(-10)}
                  className="h-8 px-2 text-xs"
                >
                  -10
                </Button>
                <Input
                  id="height"
                  type="number"
                  value={imageHeight}
                  onChange={(e) => setImageHeight(e.target.value)}
                  placeholder="Auto"
                  className="flex-1 text-center"
                  min="10"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleHeightIncrement(10)}
                  className="h-8 px-2 text-xs"
                >
                  +10
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleHeightIncrement(10)}
                  className="h-8 w-8 p-0"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
            {/* Original Size Info and Reset */}
            {originalWidth > 0 && originalHeight > 0 && (
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600">
                  Original: {originalWidth} × {originalHeight}px
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetToOriginal}
                >
                  Reset to Original
                </Button>
              </div>
            )}
            <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
              <strong>Tips:</strong>
              <ul className="mt-1 space-y-1 list-disc list-inside">
                <li>Use +/- buttons for quick adjustments</li>
                <li>Leave empty for auto-sizing</li>
                <li>Enter one dimension to maintain aspect ratio</li>
              </ul>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsResizeDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleApplyResize}>Apply</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
