import Image from "next/image";
import Logo from "@/public/HYILog.png";

import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="grid min-h-svh place-items-center p-6 md:p-10">
      <div className="w-full max-w-xs flex flex-col items-center space-y-4">
        <a href="https://hyi.ai" rel="noopener noreferrer">
          <Image
            src={Logo}
            alt="HYI.AI Logo"
            className="w-12 h-auto" // Adjust size here
            priority
          />
        </a>
        <LoginForm />
      </div>
    </div>
  );
}
