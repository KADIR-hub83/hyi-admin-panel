"use client";

import Link from "next/link";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import Logo from "@/public/HYILog.png";
import { Button } from "@/components/ui/button";

export default function PublicProfileHeader() {
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const token = getCookie("token");
    setHasToken(!!token);
  }, []);

  return (
    <header
      className={`w-full border-b sticky top-0 bg-background/95 supports-[backdrop-filter]:bg-background z-30`}
    >
      <div className="w-full container mx-auto px-2 py-3 flex items-center">
        <a href="https://hyi.ai" rel="noopener noreferrer">
          <Image
            src={Logo}
            alt="HYI.AI Logo"
            className="w-12 h-auto"
            priority
          />
        </a>
        {!hasToken && (
          <div className="ml-auto flex items-center gap-4">
            <Link href="https://va.hyi.ai/company-login">
              <Button
                variant="outline"
                size="sm"
                className="text-sm font-semibold text-primary hover:text-primary border-[#CEC0F6]"
              >
                Sign In
              </Button>
            </Link>
            <Link href="https://va.hyi.ai/company-signup">
              <Button size="sm">Sign up</Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
