import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import { Loader2, X, BookOpen } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { assessmentManagementApi } from "@/lib/services/assessmentsManagementApi";
import { MultiSelectWithBadges } from "@/components/ui/multi-select";
import { useSkills } from "@/components/talent/hooks/useSkills";

interface Assessment {
  _id: string;
  testName: string;
  testDescription: string;
  totalQuestions: number;
  totalMarks: number;
  timeAllotted: number;
  skillsRequired: string[];
  logo?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface EditAssessmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  assessment: Assessment | null;
}

interface AssessmentFormData {
  testName: string;
  testDescription: string;
  totalQuestions: number;
  totalMarks: number;
  timeAllotted: number;
  skillsRequired: string[];
  logo?: File | null;
}

interface AssessmentErrorDetail {
  index: number;
  message: string;
}

interface AssessmentErrorResponse {
  success: false;
  message: string;
  errors?: AssessmentErrorDetail[];
}

export const EditAssessmentDialog: React.FC<EditAssessmentDialogProps> = ({
  isOpen,
  onClose,
  onSuccess,
  assessment,
}) => {
  const [formData, setFormData] = useState<AssessmentFormData>({
    testName: "",
    testDescription: "",
    totalQuestions: 0,
    totalMarks: 0,
    timeAllotted: 0,
    skillsRequired: [],
    logo: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const { skills, skillSearchQuery, setSkillSearchQuery } = useSkills();

  useEffect(() => {
    if (assessment) {
      setFormData({
        testName: assessment.testName,
        testDescription: assessment.testDescription,
        totalQuestions: assessment.totalQuestions,
        totalMarks: assessment.totalMarks,
        timeAllotted: assessment.timeAllotted,
        skillsRequired: [...assessment.skillsRequired],
        logo: null,
      });
      if (assessment.logo) {
        setLogoPreview(assessment.logo);
      } else {
        setLogoPreview(null);
      }
    }
  }, [assessment]);

  const resetForm = () => {
    setFormData({
      testName: "",
      testDescription: "",
      totalQuestions: 0,
      totalMarks: 0,
      timeAllotted: 0,
      skillsRequired: [],
      logo: null,
    });
    setLogoPreview(null);
  };

  const skillOptions = skills.map((skill) => ({
    value: skill.name,
    label: skill.name,
  }));

  const handleSkillsChange = (selectedSkills: string[]) => {
    setFormData((prev) => ({
      ...prev,
      skillsRequired: selectedSkills,
    }));
  };

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    // Validate file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG or PNG image file");
      return;
    }
    // Validate file size (e.g., max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error("Image size should be less than 5MB");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      logo: file,
    }));
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setLogoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setFormData((prev) => ({
      ...prev,
      logo: null,
    }));
    setLogoPreview(null);
  };

  const handleSubmit = async () => {
    if (!assessment) return;
    if (!formData.testName.trim()) {
      toast.error("Please enter assessment name");
      return;
    }
    if (!formData.testDescription.trim()) {
      toast.error("Please enter assessment description");
      return;
    }
    if (formData.skillsRequired.length === 0) {
      toast.error("Please add at least one skill");
      return;
    }
    setIsSubmitting(true);
    try {
      // Use FormData if logo is being updated, otherwise use JSON
      if (formData.logo) {
        const formDataToSend = new FormData();
        formDataToSend.append("testName", formData.testName);
        formDataToSend.append("testDescription", formData.testDescription);
        formDataToSend.append(
          "totalQuestions",
          formData.totalQuestions.toString()
        );
        formDataToSend.append("totalMarks", formData.totalMarks.toString());
        formDataToSend.append("timeAllotted", formData.timeAllotted.toString());
        formData.skillsRequired.forEach((skill) => {
          formDataToSend.append("skillsRequired", skill);
        });
        formDataToSend.append("logo", formData.logo);
        const response = await assessmentManagementApi.updateAssessment(
          assessment._id,
          formDataToSend
        );
        if (response.success) {
          toast.success("Assessment updated successfully!");
          resetForm();
          onSuccess();
          onClose();
        }
      } else {
        const payload = {
          testName: formData.testName,
          testDescription: formData.testDescription,
          totalQuestions: formData.totalQuestions,
          totalMarks: formData.totalMarks,
          timeAllotted: formData.timeAllotted,
          skillsRequired: formData.skillsRequired,
        };
        const response = await assessmentManagementApi.updateAssessment(
          assessment._id,
          payload
        );
        if (response.success) {
          toast.success("Assessment updated successfully!");
          resetForm();
          onSuccess();
          onClose();
        }
      }
    } catch (error) {
      const errorMessage = "Failed to update assessment. Please try again.";
      const isAssessmentError = (
        err: unknown
      ): err is AssessmentErrorResponse => {
        return (
          typeof err === "object" &&
          err !== null &&
          "message" in err &&
          typeof (err as { message: unknown }).message === "string"
        );
      };
      if (isAssessmentError(error)) {
        toast.error(error.message);
        if (Array.isArray(error.errors)) {
          error.errors.forEach((e) => toast.error(e.message));
        }
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-5xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Update Assessment</DialogTitle>
          <DialogDescription>Update the assessment details.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="grid gap-2 items-center justify-center">
              <div className="flex flex-col gap-2">
                <div className="relative w-[160px] h-[160px] flex items-center justify-center border-2 border-border rounded-full cursor-pointer bg-[#F5F5F5]">
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={handleLogoChange}
                    className="absolute inset-0 w-full h-full rounded-full opacity-0 cursor-pointer"
                  />
                  {logoPreview ? (
                    <>
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="w-full h-full object-cover rounded-full"
                      />
                      <button
                        type="button"
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveLogo();
                        }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-500">
                      <BookOpen className="h-8 w-8" />
                      <span className="text-xs text-center">
                        Click to upload
                        <br />
                        JPG or PNG
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="md:col-span-3 grid gap-4">
              <div className="grid gap-2">
                <Label className="text-sm font-medium">Assessment Name *</Label>
                <Input
                  value={formData.testName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      testName: e.target.value,
                    }))
                  }
                  placeholder="Enter assessment name"
                  className="w-full"
                />
              </div>
              <div className="grid gap-2">
                <Label className="text-sm font-medium">Description *</Label>
                <Textarea
                  value={formData.testDescription}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      testDescription: e.target.value,
                    }))
                  }
                  placeholder="Enter assessment description"
                  rows={3}
                  className="w-full"
                />
              </div>
            </div>
          </div>
          <div className="grid gap-2">
            <Label className="text-sm font-medium">Skills Required *</Label>
            <MultiSelectWithBadges
              options={skillOptions}
              selected={formData.skillsRequired}
              onSelectionChange={handleSkillsChange}
              placeholder="Select skills..."
              searchPlaceholder="Search skills..."
              emptyMessage="No skills found."
              searchQuery={skillSearchQuery}
              onSearchChange={setSkillSearchQuery}
              className="w-full text-muted-foreground hover:text-muted-foreground rounded-md"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Total Questions *</Label>
              <Input
                type="number"
                min="1"
                value={formData.totalQuestions}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    totalQuestions: parseInt(e.target.value),
                  }))
                }
                className="w-full"
              />
            </div>
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Total Marks *</Label>
              <Input
                type="number"
                min="1"
                value={formData.totalMarks}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    totalMarks: parseInt(e.target.value),
                  }))
                }
                className="w-full"
              />
            </div>
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Time (minutes) *</Label>
              <Input
                type="number"
                min="1"
                value={formData.timeAllotted}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    timeAllotted: parseInt(e.target.value),
                  }))
                }
                className="w-full"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              isSubmitting ||
              !formData.testName.trim() ||
              !formData.testDescription.trim() ||
              formData.skillsRequired.length === 0 ||
              formData.totalQuestions <= 0 ||
              formData.totalMarks <= 0 ||
              formData.timeAllotted <= 0
            }
            className="w-full sm:w-auto gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Assessment"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
