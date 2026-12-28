"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import { Loader2, Plus, Trash2, Copy } from "lucide-react";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Crumbs from "@/components/crumbs";

interface QuestionFormData {
  questionText: string;
  options: string[];
  correctAnswer: string;
  difficultyLevel: string;
  skillsRequired: string[];
}
interface QuestionFieldValue {
  questionText: string;
  options: string[];
  correctAnswer: string;
  difficultyLevel: string;
  skillsRequired: string[];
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

export default function AddQuestionsPage() {
  const router = useRouter();
  const params = useParams();
  const assessmentId = params.assessmentId as string;

  const [questions, setQuestions] = useState<QuestionFormData[]>([
    {
      questionText: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      difficultyLevel: "",
      skillsRequired: [],
    },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prefilledSkills, setPrefilledSkills] = useState<string[]>([]);
  const { skills, skillSearchQuery, setSkillSearchQuery } = useSkills();

  const breadcrumbs = {
    parents: [
      { id: 1, name: "Dashboard", link: "/dashboard" },
      { id: 2, name: "Assessments", link: "/assessments" },
      {
        id: 3,
        name: "Questions",
        link: `/assessments/${assessmentId}/questions?skills=${prefilledSkills.join(
          ","
        )}`,
      },
    ],
    title: "Add Questions",
  };

  useEffect(() => {
    // Get skills from URL parameters if they exist
    const urlParams = new URLSearchParams(window.location.search);
    const skillsFromUrl = urlParams.get("skills");
    if (skillsFromUrl) {
      const skillsArray = skillsFromUrl
        .split(",")
        .filter((skill) => skill.trim())
        .map((skill) => skill.trim());
      setPrefilledSkills(skillsArray);
      setQuestions((prev) =>
        prev.map((question) => ({
          ...question,
          skillsRequired: skillsArray,
        }))
      );
    }
  }, []);

  const skillOptions = skills.map((skill) => ({
    value: skill.name,
    label: skill.name,
  }));

  const difficultyOptions = [
    { value: "Easy", label: "Easy" },
    { value: "Medium", label: "Medium" },
    { value: "Hard", label: "Hard" },
  ];

  const addNewQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        questionText: "",
        options: ["", "", "", ""],
        correctAnswer: "",
        difficultyLevel: "",
        skillsRequired: prefilledSkills,
      },
    ]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const duplicateQuestion = (index: number) => {
    const questionToDuplicate = questions[index];
    setQuestions((prev) => [
      ...prev,
      {
        ...questionToDuplicate,
        questionText: questionToDuplicate.questionText,
      },
    ]);
  };

  const updateQuestion = <K extends keyof QuestionFormData>(
    index: number,
    field: K,
    value: QuestionFieldValue[K]
  ) => {
    setQuestions((prev) =>
      prev.map((question, i) =>
        i === index ? { ...question, [field]: value } : question
      )
    );
  };

  const handleSkillsChange = (index: number, selectedSkills: string[]) => {
    updateQuestion(index, "skillsRequired", selectedSkills);
  };

  const handleOptionChange = (
    questionIndex: number,
    optionIndex: number,
    value: string
  ) => {
    setQuestions((prev) =>
      prev.map((question, i) =>
        i === questionIndex
          ? {
              ...question,
              options: question.options.map((option, j) =>
                j === optionIndex ? value : option
              ),
            }
          : question
      )
    );
  };

  const validateQuestion = (question: QuestionFormData): string | null => {
    if (!question.questionText.trim()) {
      return "Question text is required";
    }
    if (question.options.some((option) => !option.trim())) {
      return "All options must be filled";
    }
    if (!question.correctAnswer.trim()) {
      return "Correct answer must be selected";
    }
    if (!question.difficultyLevel) {
      return "Difficulty level must be selected";
    }
    if (question.skillsRequired.length === 0) {
      return "At least one skill is required";
    }
    if (!question.options.includes(question.correctAnswer)) {
      return "Correct answer must be one of the options";
    }
    return null;
  };

  const handleSubmit = async () => {
    const validationErrors: string[] = [];
    questions.forEach((question, index) => {
      const error = validateQuestion(question);
      if (error) {
        validationErrors.push(`Question ${index + 1}: ${error}`);
      }
    });
    if (validationErrors.length > 0) {
      validationErrors.forEach((error) => toast.error(error));
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await assessmentManagementApi.addQuestion(questions);
      if (response.success) {
        toast.success(`${questions.length} question(s) added successfully!`);
        // Navigate back to questions page
        router.push(
          `/assessments/${assessmentId}/questions?skills=${prefilledSkills.join(
            ","
          )}`
        );
      }
    } catch (error) {
      const errorMessage = "Failed to add questions. Please try again.";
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

  const handleCancel = () => {
    router.push(
      `/assessments/${assessmentId}/questions?skills=${prefilledSkills.join(
        ","
      )}`
    );
  };

  const getAvailableCorrectAnswers = (questionIndex: number) => {
    const question = questions[questionIndex];
    return question.options
      .map((option, index) => ({
        value: option,
        label: option || `Option ${index + 1}`,
        disabled: !option.trim(),
      }))
      .filter((option) => option.value.trim());
  };

  const areAllQuestionsValid = () => {
    return questions.every((question) => validateQuestion(question) === null);
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 pb-0 gap-4">
        <div className="flex items-center gap-4">
          <div>
            <CardTitle className="text-brand-600">Add New Questions</CardTitle>
            <CardDescription className="mt-2">
              Create new questions with multiple choice options, correct
              answers, and difficulty levels. You can add multiple questions at
              once.
            </CardDescription>
          </div>
        </div>
        <Button
          className="rounded-xl sm:ml-6 mt-2 sm:mt-0"
          size="sm"
          onClick={addNewQuestion}
        >
          <Plus />
          Add Another Question
        </Button>
      </div>
      <div className="p-4 space-y-6">
        {questions.map((question, questionIndex) => (
          <Card key={questionIndex} className="relative">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <CardTitle className="text-lg">
                  Question {questionIndex + 1}
                </CardTitle>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => duplicateQuestion(questionIndex)}
                    className="flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    Duplicate
                  </Button>
                  {questions.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeQuestion(questionIndex)}
                      className="flex items-center gap-2 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label className="text-sm font-medium">Question Text *</Label>
                <Textarea
                  value={question.questionText}
                  onChange={(e) =>
                    updateQuestion(
                      questionIndex,
                      "questionText",
                      e.target.value
                    )
                  }
                  placeholder="Enter your question here..."
                  rows={3}
                  className="w-full"
                />
              </div>

              <div className="grid gap-2">
                <Label className="text-sm font-medium">Options *</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="grid gap-2">
                      <Label className="text-xs text-gray-600">
                        Option {optionIndex + 1}
                      </Label>
                      <Input
                        value={option}
                        onChange={(e) =>
                          handleOptionChange(
                            questionIndex,
                            optionIndex,
                            e.target.value
                          )
                        }
                        placeholder={`Enter option ${optionIndex + 1}`}
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">
                    Correct Answer *
                  </Label>
                  <Select
                    value={question.correctAnswer}
                    onValueChange={(value) =>
                      updateQuestion(questionIndex, "correctAnswer", value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select correct answer" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableCorrectAnswers(questionIndex).map(
                        (option, index) => (
                          <SelectItem key={index} value={option.value}>
                            {option.label}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">
                    Difficulty Level *
                  </Label>
                  <Select
                    value={question.difficultyLevel}
                    onValueChange={(value) =>
                      updateQuestion(questionIndex, "difficultyLevel", value)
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
                  selected={question.skillsRequired}
                  onSelectionChange={(selectedSkills) =>
                    handleSkillsChange(questionIndex, selectedSkills)
                  }
                  placeholder="Select skills..."
                  searchPlaceholder="Search skills..."
                  emptyMessage="No skills found."
                  searchQuery={skillSearchQuery}
                  onSearchChange={setSkillSearchQuery}
                  className="w-full text-muted-foreground hover:text-muted-foreground rounded-md"
                />
              </div>
            </CardContent>
          </Card>
        ))}
        <div className="flex flex-col sm:flex-row gap-4 justify-end pt-6">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !areAllQuestionsValid()}
            className="w-full sm:w-auto gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding {questions.length} Question
                {questions.length !== 1 ? "s" : ""}...
              </>
            ) : (
              `Add ${questions.length} Question${
                questions.length !== 1 ? "s" : ""
              }`
            )}
          </Button>
        </div>
      </div>
    </>
  );
}
