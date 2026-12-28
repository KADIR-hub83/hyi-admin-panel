import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { assessmentManagementApi } from "@/lib/services/assessmentsManagementApi";
import { MultiSelectWithBadges } from "@/components/ui/multi-select";
import { useSkills } from "@/components/talent/hooks/useSkills";
interface Question {
  _id: string;
  questionText: string | object | null;
  options: (string | object | null)[];
  correctAnswer: string | object | null;
  difficultyLevel: string;
  skillsRequired: (string | object)[];
  createdAt?: string;
  updatedAt?: string;
}

interface QuestionFormData {
  questionText: string;
  options: string[];
  correctAnswer: string;
  difficultyLevel: string;
  skillsRequired: string[];
}

interface EditQuestionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  question: Question | null;
}

interface QuestionErrorDetail {
  index: number;
  message: string;
}

interface QuestionErrorResponse {
  success: false;
  message: string;
  errors?: QuestionErrorDetail[];
}

const safeStringConvert = (
  value: string | number | boolean | null | undefined | object
): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  if (typeof value === "boolean") return value.toString();
  if (typeof value === "number") return value.toString();
  return String(value);
};

const safeArrayConvert = (value: (string | object | null)[]): string[] => {
  if (!Array.isArray(value)) return ["", "", "", ""];
  return value.map((item) => safeStringConvert(item));
};

const safeSkillsConvert = (value: (string | object)[]): string[] => {
  if (!Array.isArray(value)) return [];
  return value.map((item) => safeStringConvert(item));
};

export const EditQuestionDialog: React.FC<EditQuestionDialogProps> = ({
  isOpen,
  onClose,
  onSuccess,
  question,
}) => {
  const [formData, setFormData] = useState<QuestionFormData>({
    questionText: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    difficultyLevel: "",
    skillsRequired: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { skills, skillSearchQuery, setSkillSearchQuery } = useSkills();

  // Populate form data when question prop changes
  useEffect(() => {
    if (question && isOpen) {
      setFormData({
        questionText: safeStringConvert(question.questionText),
        options: safeArrayConvert(question.options),
        correctAnswer: safeStringConvert(question.correctAnswer),
        difficultyLevel: question.difficultyLevel,
        skillsRequired: safeSkillsConvert(question.skillsRequired),
      });
    }
  }, [question, isOpen]);

  const resetForm = () => {
    setFormData({
      questionText: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      difficultyLevel: "",
      skillsRequired: [],
    });
  };

  const skillOptions = skills.map((skill) => ({
    value: skill.name,
    label: skill.name,
  }));

  const difficultyOptions = [
    { value: "Easy", label: "Easy" },
    { value: "Medium", label: "Medium" },
    { value: "Hard", label: "Hard" },
  ];

  const handleSkillsChange = (selectedSkills: string[]) => {
    setFormData((prev) => ({
      ...prev,
      skillsRequired: selectedSkills,
    }));
  };

  const handleOptionChange = (index: number, value: string) => {
    setFormData((prev) => {
      const newOptions = [...prev.options];
      newOptions[index] = value;

      // If the current correct answer was the old option value, update it to the new value
      const correctAnswer =
        prev.correctAnswer === prev.options[index] ? value : prev.correctAnswer;

      return {
        ...prev,
        options: newOptions,
        correctAnswer,
      };
    });
  };

  const handleSubmit = async () => {
    if (!question) {
      toast.error("No question selected for editing");
      return;
    }
    const trimmedQuestionText = formData.questionText.trim();
    if (!trimmedQuestionText) {
      toast.error("Please enter question text");
      return;
    }
    const trimmedOptions = formData.options.map((opt) => opt.trim());
    if (trimmedOptions.some((option) => !option)) {
      toast.error("Please fill all options");
      return;
    }
    const trimmedCorrectAnswer = formData.correctAnswer.trim();
    if (!trimmedCorrectAnswer) {
      toast.error("Please select correct answer");
      return;
    }
    if (!formData.difficultyLevel) {
      toast.error("Please select difficulty level");
      return;
    }
    if (formData.skillsRequired.length === 0) {
      toast.error("Please add at least one skill");
      return;
    }
    if (!trimmedOptions.includes(trimmedCorrectAnswer)) {
      toast.error("Correct answer must be one of the options");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        questionText: trimmedQuestionText,
        options: trimmedOptions,
        correctAnswer: trimmedCorrectAnswer,
        difficultyLevel: formData.difficultyLevel,
        skillsRequired: formData.skillsRequired,
      };
      const response = await assessmentManagementApi.updateQuestion(
        question._id,
        payload
      );
      if (response.success) {
        toast.success("Question updated successfully!");
        onSuccess();
        onClose();
      }
    } catch (error) {
      const errorMessage = "Failed to update question. Please try again.";
      const isQuestionError = (err: unknown): err is QuestionErrorResponse => {
        return (
          typeof err === "object" &&
          err !== null &&
          "message" in err &&
          typeof (err as { message: unknown }).message === "string"
        );
      };
      if (isQuestionError(error)) {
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

  const getAvailableCorrectAnswers = () => {
    return formData.options
      .map((option, index) => ({
        value: option,
        label: option || `Option ${index + 1}`,
        disabled: !option.trim(),
      }))
      .filter((option) => option.value.trim());
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-5xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Update Question</DialogTitle>
          <DialogDescription>
            Update the question details, options, correct answer, and difficulty
            level.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 overflow-y-auto">
          <div className="grid gap-2">
            <Label className="text-sm font-medium">Question Text *</Label>
            <Textarea
              value={formData.questionText}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  questionText: e.target.value,
                }))
              }
              placeholder="Enter your question here..."
              rows={3}
              className="w-full"
            />
          </div>
          <div className="grid gap-2">
            <Label className="text-sm font-medium">Options *</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {formData.options.map((option, index) => (
                <div key={index} className="grid gap-2">
                  <Label className="text-xs text-gray-600">
                    Option {index + 1}
                  </Label>
                  <Input
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Enter option ${index + 1}`}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Correct Answer *</Label>
              <Select
                value={formData.correctAnswer}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, correctAnswer: value }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select correct answer" />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableCorrectAnswers().map((option, index) => (
                    <SelectItem key={index} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Difficulty Level *</Label>
              <Select
                value={formData.difficultyLevel}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, difficultyLevel: value }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  {difficultyOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
              !formData.questionText.trim() ||
              formData.options.some((option) => !option.trim()) ||
              !formData.correctAnswer.trim() ||
              !formData.difficultyLevel ||
              formData.skillsRequired.length === 0
            }
            className="w-full sm:w-auto gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Question"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
