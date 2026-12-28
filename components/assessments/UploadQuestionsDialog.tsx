import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Papa from "papaparse";
import { assessmentManagementApi } from "@/lib/services/assessmentsManagementApi";

interface UploadQuestionsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CSVQuestion {
  questionText: string;
  "skillsRequired[0]": string;
  "options[0]": string;
  "options[1]": string;
  "options[2]": string;
  "options[3]": string;
  correctAnswer: string;
  difficultyLevel: string;
  [key: string]: string; // Add index signature
}

interface TransformedQuestion {
  questionText: string;
  options: string[];
  correctAnswer: string;
  difficultyLevel: string;
  skillsRequired: string[];
}

interface ParsedCSVRow {
  [key: string]: string | undefined;
}

type DifficultyLevel = "Easy" | "Medium" | "Hard" | "easy" | "medium" | "hard";

const VALID_DIFFICULTIES: DifficultyLevel[] = [
  "Easy",
  "Medium",
  "Hard",
  "easy",
  "medium",
  "hard",
];

const REQUIRED_COLUMNS: (keyof CSVQuestion)[] = [
  "questionText",
  "skillsRequired[0]",
  "options[0]",
  "options[1]",
  "options[2]",
  "options[3]",
  "correctAnswer",
  "difficultyLevel",
];

export const UploadQuestionsDialog: React.FC<UploadQuestionsDialogProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [previewData, setPreviewData] = useState<CSVQuestion[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [totalValidRows, setTotalValidRows] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
        toast.error("Please select a CSV file");
        return;
      }
      setSelectedFile(file);
      parseCSVFile(file);
    }
  };

  // Helper function to check if a row has any meaningful data and convert to CSVQuestion
  const validateAndConvertRow = (row: ParsedCSVRow): CSVQuestion | null => {
    if (!row || typeof row !== "object") return null;
    // Check if at least the essential fields have some content
    const essentialFields: (keyof CSVQuestion)[] = [
      "questionText",
      "skillsRequired[0]",
      "correctAnswer",
      "difficultyLevel",
    ];
    const hasEssentialData = essentialFields.some((field) => {
      const value = row[field];
      return value && String(value).trim().length > 0;
    });
    if (!hasEssentialData) return null;
    // Convert ParsedCSVRow to CSVQuestion with proper typing
    const csvQuestion: CSVQuestion = {
      questionText: row.questionText || "",
      "skillsRequired[0]": row["skillsRequired[0]"] || "",
      "options[0]": row["options[0]"] || "",
      "options[1]": row["options[1]"] || "",
      "options[2]": row["options[2]"] || "",
      "options[3]": row["options[3]"] || "",
      correctAnswer: row.correctAnswer || "",
      difficultyLevel: row.difficultyLevel || "",
    };
    // Add any additional properties from the original row
    Object.keys(row).forEach((key) => {
      if (!(key in csvQuestion)) {
        csvQuestion[key] = row[key] || "";
      }
    });
    return csvQuestion;
  };

  // Helper function to filter out empty/invalid rows
  const filterValidRows = (data: ParsedCSVRow[]): CSVQuestion[] => {
    return data
      .map(validateAndConvertRow)
      .filter((row): row is CSVQuestion => row !== null);
  };

  const parseCSVFile = (file: File): void => {
    Papa.parse<ParsedCSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string): string => header.trim(), // Clean headers
      complete: (results: Papa.ParseResult<ParsedCSVRow>) => {
        if (results.errors && results.errors.length > 0) {
          const parseErrors = results.errors.map(
            (error: Papa.ParseError) => `Parse error: ${error.message}`
          );
          setValidationErrors(parseErrors);
          return;
        }
        const rawData = results.data;
        const validData = filterValidRows(rawData);
        setTotalValidRows(validData.length);
        setPreviewData(validData.slice(0, 5)); // Show first 5 valid rows for preview
        validateCSVData(validData);
      },
      error: (error: Error) => {
        toast.error("Error parsing CSV file: " + error.message);
        setValidationErrors([error.message]);
      },
    });
  };

  const validateCSVData = (data: CSVQuestion[]): void => {
    const errors: string[] = [];
    if (data.length === 0) {
      errors.push("CSV file contains no valid data rows");
      setValidationErrors(errors);
      return;
    }
    // Check if all required columns exist in the first valid row
    const firstRow = data[0];
    const csvColumns = Object.keys(firstRow) as (keyof CSVQuestion)[];
    REQUIRED_COLUMNS.forEach((col) => {
      if (!csvColumns.includes(col)) {
        errors.push(`Missing required column: ${col}`);
      }
    });
    // If columns are missing, don't validate individual rows
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    // Validate data rows
    data.forEach((row, index) => {
      const rowNumber = index + 1;
      if (!row.questionText || !String(row.questionText).trim()) {
        errors.push(`Row ${rowNumber}: Question text is required`);
      }
      if (
        !row["skillsRequired[0]"] ||
        !String(row["skillsRequired[0]"]).trim()
      ) {
        errors.push(`Row ${rowNumber}: At least one skill is required`);
      }
      if (!row.correctAnswer || !String(row.correctAnswer).trim()) {
        errors.push(`Row ${rowNumber}: Correct answer is required`);
      }
      if (!row.difficultyLevel || !String(row.difficultyLevel).trim()) {
        errors.push(`Row ${rowNumber}: Difficulty level is required`);
      }
      // Check if all options are provided
      for (let i = 0; i < 4; i++) {
        const optionKey = `options[${i}]` as keyof CSVQuestion;
        if (!row[optionKey] || !String(row[optionKey]).trim()) {
          errors.push(`Row ${rowNumber}: Option ${i + 1} is required`);
        }
      }
      // Validate difficulty level values
      if (
        row.difficultyLevel &&
        !VALID_DIFFICULTIES.includes(
          String(row.difficultyLevel).trim() as DifficultyLevel
        )
      ) {
        errors.push(
          `Row ${rowNumber}: Difficulty level must be Easy, Medium, or Hard`
        );
      }
    });
    setValidationErrors(errors);
  };

  const transformCSVToAPIFormat = (
    csvData: CSVQuestion[]
  ): TransformedQuestion[] => {
    return csvData.map(
      (row): TransformedQuestion => ({
        questionText: String(row.questionText).trim(),
        options: [
          String(row["options[0]"]).trim(),
          String(row["options[1]"]).trim(),
          String(row["options[2]"]).trim(),
          String(row["options[3]"]).trim(),
        ],
        correctAnswer: String(row.correctAnswer).trim(),
        difficultyLevel: String(row.difficultyLevel).trim(),
        skillsRequired: [String(row["skillsRequired[0]"]).trim()],
      })
    );
  };

  const handleUpload = async (): Promise<void> => {
    if (!selectedFile) {
      toast.error("Please select a file");
      return;
    }
    if (validationErrors.length > 0) {
      toast.error("Please fix validation errors before uploading");
      return;
    }
    setUploading(true);
    try {
      Papa.parse<ParsedCSVRow>(selectedFile, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header: string): string => header.trim(),
        complete: async (results: Papa.ParseResult<ParsedCSVRow>) => {
          try {
            const rawData = results.data;
            const validData = filterValidRows(rawData);
            const transformedData = transformCSVToAPIFormat(validData);
            if (transformedData.length === 0) {
              toast.error("No valid questions found in the CSV file");
              setUploading(false);
              return;
            }
            // Send as JSON instead of FormData
            await assessmentManagementApi.bulkUploadQuestions(transformedData);
            toast.success(
              `Successfully uploaded ${transformedData.length} questions`
            );
            handleClose();
          } catch (error) {
            console.error("Error uploading questions:", error);
            toast.error("Failed to upload questions. Please try again.");
          } finally {
            setUploading(false);
          }
        },
        error: (error: Error) => {
          toast.error("Error parsing CSV file: " + error.message);
          setUploading(false);
        },
      });
    } catch (error) {
      console.error("Error uploading questions:", error);
      toast.error("Failed to upload questions. Please try again.");
      setUploading(false);
    }
  };

  const handleClose = (): void => {
    setSelectedFile(null);
    setPreviewData([]);
    setValidationErrors([]);
    setTotalValidRows(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-5xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Upload Questions
          </DialogTitle>
          <DialogDescription>
            Upload multiple questions at once using a CSV file. Make sure your
            file follows the required format.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="csv-file">Select CSV File</Label>
              <Input
                id="csv-file"
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                ref={fileInputRef}
                className="mt-1"
              />
            </div>
            {/* CSV Format Information */}
            <Alert>
              <FileText className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">Required CSV Format:</p>
                  <div className="text-sm space-y-1">
                    <p>
                      <strong>Columns (in exact order):</strong>
                    </p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <code>questionText</code> - The question text
                      </li>
                      <li>
                        <code>skillsRequired[0]</code> - Required skill name
                      </li>
                      <li>
                        <code>options[0]</code> - First option
                      </li>
                      <li>
                        <code>options[1]</code> - Second option
                      </li>
                      <li>
                        <code>options[2]</code> - Third option
                      </li>
                      <li>
                        <code>options[3]</code> - Fourth option
                      </li>
                      <li>
                        <code>correctAnswer</code> - The correct answer text
                      </li>
                      <li>
                        <code>difficultyLevel</code> - Easy, Medium, or Hard
                      </li>
                    </ul>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          </div>
          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">Validation Errors:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {validationErrors.slice(0, 10).map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                    {validationErrors.length > 10 && (
                      <li>
                        ... and {validationErrors.length - 10} more errors
                      </li>
                    )}
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          )}
          {/* Success Message */}
          {selectedFile &&
            validationErrors.length === 0 &&
            totalValidRows > 0 && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  CSV file is valid and ready for upload. Found {totalValidRows}{" "}
                  valid question{totalValidRows !== 1 ? "s" : ""}.
                </AlertDescription>
              </Alert>
            )}
          {/* Preview Section */}
          {previewData.length > 0 && (
            <div className="space-y-2">
              <Label>Preview (First 5 valid rows):</Label>
              <div className="border rounded-md overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-2 py-2 text-left">Question</th>
                      <th className="px-2 py-2 text-left">Skill</th>
                      <th className="px-2 py-2 text-left">Options</th>
                      <th className="px-2 py-2 text-left">Correct Answer</th>
                      <th className="px-2 py-2 text-left">Difficulty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, index) => (
                      <tr key={index} className="border-t">
                        <td className="px-2 py-2 max-w-xs truncate">
                          {row.questionText}
                        </td>
                        <td className="px-2 py-2">
                          {row["skillsRequired[0]"]}
                        </td>
                        <td className="px-2 py-2 max-w-xs">
                          <div className="text-xs space-y-1">
                            {[0, 1, 2, 3].map((i) => (
                              <div key={i}>
                                {i + 1}.{" "}
                                {row[`options[${i}]` as keyof CSVQuestion]}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-2 py-2">{row.correctAnswer}</td>
                        <td className="px-2 py-2">{row.difficultyLevel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={
              !selectedFile ||
              uploading ||
              validationErrors.length > 0 ||
              totalValidRows === 0
            }
          >
            {uploading ? (
              <>
                Uploading
                <Loader2 className="h-4 w-4 animate-spin" />
              </>
            ) : (
              `Upload ${totalValidRows} Questions`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
