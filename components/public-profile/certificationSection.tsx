"use client";
import React from "react";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import LinkIcon from "@/components/assets/link.svg";

interface Certification {
  title: string;
  issuedBy: string;
  issuedDate: string;
  uploadCertificate: string;
  website: string;
}

interface Props {
  certification: Certification[];
}

export default function CertificationSection({ certification }: Props) {
  return (
    <Card className="p-4 rounded-lg">
      <div className="border-b pb-2">
        <h3 className="font-semibold text-brand-600">Certifications</h3>
      </div>
      <div className="mt-2 space-y-4">
        {certification.map((cert, index) => (
          <div key={index} className="flex justify-between items-start">
            <div>
              <h4 className="font-semibold">{cert.title}</h4>
              {cert.issuedBy && (
                <p className="text-base text-text-600 font-medium">
                  {cert.issuedBy} |{" "}
                  {new Date(cert.issuedDate).toLocaleString("en-US", {
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              )}
              {cert.website && (
                <p className="text-sm mt-2 text-blue-500 flex flex-row gap-2">
                  <Image src={LinkIcon} alt="Link Icon" height={14} />
                  <a
                    href={cert.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Certification Website Link
                  </a>
                </p>
              )}
              {typeof cert.uploadCertificate === "string" &&
                cert.uploadCertificate !== "" && (
                  <Button
                    variant="outline"
                    className="text-sm text-primary bg-tab-bg px-3.5 py-1.5 mt-2 border border-[#CEC0F6] rounded-full hover:bg-tab-bg"
                    onClick={() => {
                      window.open(cert.uploadCertificate, "_blank");
                    }}
                  >
                    Download
                  </Button>
                )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
