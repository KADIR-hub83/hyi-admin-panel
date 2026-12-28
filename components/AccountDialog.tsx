"use client";

import { Camera, RotateCcw } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { talentApi } from "@/lib/services/talentApi";
import ProfileIcon from "@/public/profile.svg";

interface User {
  _id: string;
  email: string;
  profilePicture: string | null;
  phoneNumber: string | null;
  userType: string;
  hyiId: string;
  firstName?: string;
  lastName?: string;
}

interface EditUserData {
  profilePicture: string | File | null;
  phoneNumber: string;
  firstName: string;
  lastName: string;
}

interface AccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onUserUpdate: () => Promise<void>;
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function AccountDialog({
  open,
  onOpenChange,
  user,
  onUserUpdate,
}: AccountDialogProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [showCropDialog, setShowCropDialog] = useState(false);
  const [originalImage, setOriginalImage] = useState<string>("");
  const [cropArea, setCropArea] = useState<CropArea>({
    x: 0,
    y: 0,
    width: 200,
    height: 200,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageScale, setImageScale] = useState(1);
  const [imageOffset, setImageOffset] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const [formData, setFormData] = useState<EditUserData>({
    profilePicture: user?.profilePicture || "",
    phoneNumber: user?.phoneNumber || "",
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
  });

  // Update form data when user data changes or dialog opens
  useEffect(() => {
    if (user && open) {
      setFormData({
        profilePicture: user.profilePicture || "",
        phoneNumber: user.phoneNumber || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
      });
      setPreviewUrl(user.profilePicture || "");
    }
  }, [user, open]);

  const handleInputChange = (field: keyof EditUserData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setOriginalImage(result);
        setShowCropDialog(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const drawImage = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const img = imageRef.current;

    if (!canvas || !ctx || !img) return;

    canvas.width = 400;
    canvas.height = 400;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate image dimensions to fit in canvas while maintaining aspect ratio
    const aspectRatio = img.naturalWidth / img.naturalHeight;
    let drawWidth = canvas.width * imageScale;
    let drawHeight = canvas.height * imageScale;

    if (aspectRatio > 1) {
      drawHeight = drawWidth / aspectRatio;
    } else {
      drawWidth = drawHeight * aspectRatio;
    }

    const drawX = (canvas.width - drawWidth) / 2 + imageOffset.x;
    const drawY = (canvas.height - drawHeight) / 2 + imageOffset.y;

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

    // Draw crop overlay
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clear the crop area
    ctx.clearRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height);

    // Redraw the image in the crop area
    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

    // Draw crop border
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height);

    // Draw corner handles
    const handleSize = 10;
    ctx.fillStyle = "#ffffff";
    const corners = [
      { x: cropArea.x - handleSize / 2, y: cropArea.y - handleSize / 2 },
      {
        x: cropArea.x + cropArea.width - handleSize / 2,
        y: cropArea.y - handleSize / 2,
      },
      {
        x: cropArea.x - handleSize / 2,
        y: cropArea.y + cropArea.height - handleSize / 2,
      },
      {
        x: cropArea.x + cropArea.width - handleSize / 2,
        y: cropArea.y + cropArea.height - handleSize / 2,
      },
    ];

    corners.forEach((corner) => {
      ctx.fillRect(corner.x, corner.y, handleSize, handleSize);
    });
  }, [cropArea, imageScale, imageOffset]);

  useEffect(() => {
    if (showCropDialog && originalImage) {
      const img = new Image();
      img.onload = () => {
        drawImage();
      };
      img.src = originalImage;
      if (imageRef.current) {
        imageRef.current.src = originalImage;
      }
    }
  }, [showCropDialog, originalImage, drawImage]);

  const handleCanvasMouseDown = (
    event: React.MouseEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    setIsDragging(true);
    setDragStart({ x: x - cropArea.x, y: y - cropArea.y });
  };

  const handleCanvasMouseMove = (
    event: React.MouseEvent<HTMLCanvasElement>
  ) => {
    if (!isDragging) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const newX = Math.max(
      0,
      Math.min(x - dragStart.x, canvas.width - cropArea.width)
    );
    const newY = Math.max(
      0,
      Math.min(y - dragStart.y, canvas.height - cropArea.height)
    );

    setCropArea((prev) => ({ ...prev, x: newX, y: newY }));
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
  };

  const cropImage = () => {
    const canvas = canvasRef.current;
    const cropCanvas = cropCanvasRef.current;
    const img = imageRef.current;

    if (!canvas || !cropCanvas || !img) return;

    const ctx = canvas.getContext("2d");
    const cropCtx = cropCanvas.getContext("2d");

    if (!ctx || !cropCtx) return;

    // Set crop canvas size
    cropCanvas.width = cropArea.width;
    cropCanvas.height = cropArea.height;

    // Calculate the actual image coordinates
    const aspectRatio = img.naturalWidth / img.naturalHeight;
    let drawWidth = canvas.width * imageScale;
    let drawHeight = canvas.height * imageScale;

    if (aspectRatio > 1) {
      drawHeight = drawWidth / aspectRatio;
    } else {
      drawWidth = drawHeight * aspectRatio;
    }

    const drawX = (canvas.width - drawWidth) / 2 + imageOffset.x;
    const drawY = (canvas.height - drawHeight) / 2 + imageOffset.y;

    // Calculate source coordinates
    const scaleX = img.naturalWidth / drawWidth;
    const scaleY = img.naturalHeight / drawHeight;

    const sourceX = (cropArea.x - drawX) * scaleX;
    const sourceY = (cropArea.y - drawY) * scaleY;
    const sourceWidth = cropArea.width * scaleX;
    const sourceHeight = cropArea.height * scaleY;

    // Draw cropped image
    cropCtx.drawImage(
      img,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      cropArea.width,
      cropArea.height
    );

    // Convert to blob and update form data
    cropCanvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], "cropped-profile.jpg", {
            type: "image/jpeg",
          });
          setFormData((prev) => ({
            ...prev,
            profilePicture: file,
          }));
          setPreviewUrl(URL.createObjectURL(blob));
          setShowCropDialog(false);
        }
      },
      "image/jpeg",
      0.9
    );
  };

  const resetCrop = () => {
    setCropArea({ x: 100, y: 100, width: 200, height: 200 });
    setImageScale(1);
    setImageOffset({ x: 0, y: 0 });
  };

  const handleSaveChanges = async () => {
    try {
      setIsSaving(true);
      const formDataToSend = new FormData();
      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("phoneNumber", formData.phoneNumber);

      if (formData.profilePicture) {
        // Check if profilePicture is a string (base64 or URL)
        if (typeof formData.profilePicture === "string") {
          // If it's a base64 string, convert it to a blob
          if (formData.profilePicture.startsWith("data:")) {
            const response = await fetch(formData.profilePicture);
            const blob = await response.blob();
            formDataToSend.append(
              "profilePicture",
              blob,
              "profile-picture.jpg"
            );
          }
        } else {
          // It's a File object
          formDataToSend.append("profilePicture", formData.profilePicture);
        }
      }

      const response = await talentApi.editUserData(formDataToSend);
      if (response) {
        await onUserUpdate();
        onOpenChange(false);
        console.log("User data updated successfully");
      }
    } catch (error) {
      console.error("Error updating user data:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen);
    // Reset form data when opening dialog
    if (newOpen && user) {
      setFormData({
        profilePicture: user.profilePicture || "",
        phoneNumber: user.phoneNumber || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
      });
      setPreviewUrl(user.profilePicture || "");
    }
  };

  if (!user) return null;

  const displayName =
    user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.email.split("@")[0];

  const initials =
    user.firstName && user.lastName
      ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
      : displayName.substring(0, 2).toUpperCase();

  const hasProfilePicture = previewUrl || user?.profilePicture;

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Account Settings</DialogTitle>
            <DialogDescription>
              Update your account details here. Click save when you are done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {/* Profile Picture */}
            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage
                  src={previewUrl || user?.profilePicture || ProfileIcon}
                  alt="Profile"
                />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  id="profile-picture-upload"
                  onChange={handleFileUpload}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    document.getElementById("profile-picture-upload")?.click()
                  }
                >
                  <Camera className="h-4 w-4 mr-2" />
                  {hasProfilePicture ? "Change Photo" : "Add Photo"}
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="firstName">
                First Name
              </Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleInputChange("firstName", e.target.value)}
                className="col-span-3"
                placeholder="Enter your first name"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="lastName">
                Last Name
              </Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => handleInputChange("lastName", e.target.value)}
                className="col-span-3"
                placeholder="Enter your last name"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phoneNumber">
                Phone
              </Label>
              <Input
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) =>
                  handleInputChange("phoneNumber", e.target.value)
                }
                className="col-span-3"
                placeholder="Enter your phone number"
                type="tel"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email">
                Email
              </Label>
              <Input
                id="email"
                value={user?.email}
                className="col-span-3"
                disabled
                readOnly
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="hyiId">
                User ID
              </Label>
              <Input
                id="hyiId"
                value={user?.hyiId}
                className="col-span-3"
                disabled
                readOnly
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSaveChanges}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Crop Dialog */}
      <Dialog open={showCropDialog} onOpenChange={setShowCropDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Crop Profile Picture</DialogTitle>
            <DialogDescription>
              Adjust the crop area to select the part of the image you want to
              use as your profile picture.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4">
            <div className="relative border border-gray-300 rounded-lg overflow-hidden">
              <canvas
                ref={canvasRef}
                width={400}
                height={400}
                className="cursor-move"
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleCanvasMouseUp}
                onMouseLeave={handleCanvasMouseUp}
              />
              <img ref={imageRef} className="hidden" alt="Original" />
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetCrop}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <div className="flex items-center gap-2">
                <Label htmlFor="zoom" className="text-sm">
                  Zoom:
                </Label>
                <input
                  id="zoom"
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={imageScale}
                  onChange={(e) => setImageScale(parseFloat(e.target.value))}
                  className="w-24"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCropDialog(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={cropImage}>
              Apply Crop
            </Button>
          </DialogFooter>
          <canvas ref={cropCanvasRef} className="hidden" />
        </DialogContent>
      </Dialog>
    </>
  );
}
