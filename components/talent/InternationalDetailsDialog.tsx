"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/config/helperFunctions";
import { FileText, Download, Calendar, MapPin, Upload } from "lucide-react";

interface InternationalDetailsData {
  documentType: string;
  country: string;
  issuedDate: string;
  uploadedFile: string;
  createdAt: string;
}

interface InternationalDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  loadingInternationalDetails: boolean;
  internationalDetails: InternationalDetailsData[];
}

export default function InternationalDetailsDialog({
  open,
  onClose,
  loadingInternationalDetails,
  internationalDetails,
}: InternationalDetailsDialogProps) {
  const getDocumentTypeLabel = (type: string) => {
    switch (type) {
      case "drivers_license":
        return "Driver's License";
      case "passport":
        return "Passport";
      case "national_id":
        return "National ID";
      default:
        return type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
    }
  };

  const getDocumentTypeColor = (type: string) => {
    switch (type) {
      case "drivers_license":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "passport":
        return "bg-green-100 text-green-800 border-green-200";
      case "national_id":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleDownload = (url: string, documentType: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `${documentType}_document`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold flex items-center gap-2">
            International Document Details
          </DialogTitle>
          <DialogDescription>
            View and manage your uploaded international documents
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          {loadingInternationalDetails ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="mt-3 text-gray-600">Loading documents...</span>
            </div>
          ) : internationalDetails?.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-4">
              <FileText className="w-12 h-12 text-gray-400 mb-4" />
              <p className="text-gray-500 text-base">
                No international documents found
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {internationalDetails?.map((document, index) => (
                <div
                  key={index}
                  className="border rounded-xl p-4 sm:p-5 bg-white shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900">
                          {getDocumentTypeLabel(document.documentType)}
                        </h3>
                        <Badge
                          variant="secondary"
                          className={`mt-1 ${getDocumentTypeColor(
                            document.documentType
                          )}`}
                        >
                          {document.documentType.replace(/_/g, " ")}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <MapPin className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Country</p>
                        <p className="font-medium capitalize text-gray-900">
                          {document.country}
                        </p>
                      </div>
                    </div>
                    {document?.issuedDate &&
                      document.documentType === "passport" && (
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <Calendar className="w-5 h-5 text-gray-500" />
                          <div>
                            <p className="text-sm text-gray-500">Expiry Date</p>
                            <p className="font-medium text-gray-900">
                              {formatDate(document?.issuedDate)}
                            </p>
                          </div>
                        </div>
                      )}
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Upload className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Uploaded At</p>
                        <p className="font-medium text-gray-900">
                          {formatDate(document?.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700 break-all">
                      <strong>File:</strong>{" "}
                      {document?.uploadedFile.split("/").pop()}
                    </p>
                    <button
                      onClick={() =>
                        handleDownload(
                          document?.uploadedFile,
                          document?.documentType
                        )
                      }
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
