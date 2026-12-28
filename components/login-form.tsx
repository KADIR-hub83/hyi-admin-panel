"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authApi } from "@/lib/services/api";
import { Loader2, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { jwtDecode } from "jwt-decode";
import { setCookie, getCookie } from "@/lib/cookies";
import { toast } from "sonner";
import { talentApi } from "@/lib/services/talentApi";
import { OTPTimer } from "@/components/auth/otp-timer";
import { VALIDATION_MESSAGES } from "@/lib/config/messages";

type ViewState = "login" | "reset-email" | "reset-verify";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  rememberMe: z.boolean().default(false),
});

const resetPasswordSchema = z.object({
  email: z.string().email(VALIDATION_MESSAGES.EMAIL.REQUIRED),
});

const verifyOtpSchema = z
  .object({
    otp: z.string().length(4, VALIDATION_MESSAGES.OTP.LENGTH),
    password: z
      .string()
      .min(8, VALIDATION_MESSAGES.PASSWORD.MIN_LENGTH)
      .regex(/[A-Z]/, VALIDATION_MESSAGES.PASSWORD.UPPERCASE)
      .regex(/[a-z]/, VALIDATION_MESSAGES.PASSWORD.LOWERCASE)
      .regex(/[0-9]/, VALIDATION_MESSAGES.PASSWORD.NUMBER)
      .regex(/[^A-Za-z0-9]/, VALIDATION_MESSAGES.PASSWORD.SPECIAL),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: VALIDATION_MESSAGES.PASSWORD.MATCH,
    path: ["confirmPassword"],
  });

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isResent, setIsResent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>("login");
  const [profileEmail, setProfileEmail] = useState("");
  const [otpValue, setOtpValue] = useState("");

  const router = useRouter();
  const token = getCookie("token") || "";

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const resetEmailForm = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: "" },
  });

  const verifyForm = useForm<z.infer<typeof verifyOtpSchema>>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      otp: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Load remembered credentials on component mount
  useEffect(() => {
    const rememberedEmail = getCookie("remembered_email");
    const rememberedPassword = getCookie("remembered_password");
    if (rememberedEmail) {
      loginForm.setValue("email", rememberedEmail);
      loginForm.setValue("rememberMe", true);
    }
    if (rememberedPassword) {
      loginForm.setValue("password", rememberedPassword);
    }
  }, [loginForm]);

  // Fetch user email for reset password
  useEffect(() => {
    const fetchUserData = async () => {
      if (!token) return;
      try {
        const response = await talentApi.getUserData(token);
        if (response?.data?.email) {
          setProfileEmail(response.data.email);
          resetEmailForm.setValue("email", response.data.email);
        }
      } catch (error) {
        console.error("Error fetching user data", error);
      }
    };
    if (currentView === "reset-email") {
      fetchUserData();
    }
  }, [currentView, token, resetEmailForm]);

  useEffect(() => {
    verifyForm.register("otp");
  }, [verifyForm]);

  // Helper function to set cookie with expiration
  const setRememberMeCookie = (
    name: string,
    value: string,
    days: number = 30
  ) => {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; secure; samesite=strict`;
  };

  // Helper function to remove cookie
  const removeRememberMeCookie = (name: string) => {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  };

  async function onLoginSubmit(values: z.infer<typeof loginSchema>) {
    setIsLoading(true);
    setError(null);
    try {
      const { token } = await authApi.login(values.email, values.password);
      // Handle Remember Me functionality
      if (values.rememberMe) {
        // Store credentials for 30 days
        setRememberMeCookie("remembered_email", values.email, 30);
        setRememberMeCookie("remembered_password", values.password, 30);
      } else {
        // Remove stored credentials if remember me is unchecked
        removeRememberMeCookie("remembered_email");
        removeRememberMeCookie("remembered_password");
      }
      // Decode and get role
      const decoded: { userType: string } = jwtDecode<{ userType: string }>(
        token
      );
      const role = decoded.userType;
      // Set cookies for role and token
      setCookie("user_role", role);
      setCookie("token", token);
      // Role-based redirection
      if (role === "admin" || role === "super admin") {
        router.push("/dashboard");
      } else if (role === "sales") {
        router.push("/salesDashboard");
      } else if (role === "operations") {
        router.push("/operationsDashboard");
      } else if (role === "finance") {
        router.push("/financeDashboard");
      } else if (role === "grievance") {
        router.push("/grievanceDashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("An unknown error occurred");
      }
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function onResetEmailSubmit(
    values: z.infer<typeof resetPasswordSchema>
  ) {
    try {
      setIsLoading(true);
      setError(null);
      await authApi.requestPasswordReset(values.email);
      setProfileEmail(values.email);
      setCurrentView("reset-verify");
      toast.success("We've sent you a 4-digit code to verify your identity.");
    } catch (error: unknown) {
      console.log(error);
      setError("Failed to send reset code. Please try again");
    } finally {
      setIsLoading(false);
    }
  }

  async function onVerifySubmit(data: z.infer<typeof verifyOtpSchema>) {
    try {
      setIsLoading(true);
      setError(null);
      await authApi.verifyOtpAndResetPassword(
        profileEmail,
        data.otp,
        data.password,
        data.confirmPassword
      );
      toast.success(
        "Your password has been reset. Please sign in with your new password."
      );
      // Reset all forms and go back to login
      handleBackToLogin();
    } catch (error: unknown) {
      console.log(error);
      setError("Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleResendOtp = async () => {
    try {
      setIsResent(true);
      setError(null);
      await authApi.resendResetOtp(profileEmail);
      toast.success("A new verification code has been sent to your email.");
    } catch (error: unknown) {
      console.log(error);
      setError("Failed to send reset code. Please try again");
    } finally {
      setIsResent(false);
    }
  };

  const handleForgotPassword = () => {
    setCurrentView("reset-email");
    setError(null);
  };

  const handleBackToLogin = () => {
    setCurrentView("login");
    setError(null);
    loginForm.reset();
    resetEmailForm.reset();
    verifyForm.reset();
    setOtpValue("");
    setProfileEmail("");
  };

  // Render Login Form
  if (currentView === "login") {
    return (
      <Form {...loginForm}>
        <form
          onSubmit={loginForm.handleSubmit(onLoginSubmit)}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">Login to your account</h1>
            <p className="text-balance text-sm text-muted-foreground">
              Enter your email below to login to your account
            </p>
          </div>
          {error && (
            <div className="p-3 text-sm bg-red-50 border border-red-200 text-red-600 rounded-xl">
              {error}
            </div>
          )}
          <div className="grid gap-6">
            <div className="grid gap-2">
              <FormField
                control={loginForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="name@hyi.ai" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-2">
              <FormField
                control={loginForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="*********"
                          {...field}
                        />
                        <Button
                          type="button"
                          variant="link"
                          size="icon"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* Remember Me and Forgot Password Row */}
            <div className="flex items-center justify-between">
              <FormField
                control={loginForm.control}
                name="rememberMe"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-y-0">
                    <FormControl>
                      <Checkbox
                        className="rounded-full border-brand-600"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-sm font-normal cursor-pointer">
                        Remember me
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />
              <Button
                type="button"
                variant="link"
                className="p-0 h-auto text-sm text-brand-600 hover:underline"
                onClick={handleForgotPassword}
              >
                Forgot password?
              </Button>
            </div>
            <Button type="submit" className="w-full gap-2" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </Button>
          </div>
        </form>
      </Form>
    );
  }

  // Render Reset Password Email Form
  if (currentView === "reset-email") {
    return (
      <Form {...resetEmailForm}>
        <form
          onSubmit={resetEmailForm.handleSubmit(onResetEmailSubmit)}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">Reset Password</h1>
            <p className="text-sm text-muted-foreground">
              We will send a verification code to your registered email
            </p>
          </div>
          {error && (
            <div className="p-3 text-sm bg-red-50 border border-red-200 text-red-600 rounded-xl">
              {error}
            </div>
          )}
          <div className="grid gap-6">
            <FormField
              control={resetEmailForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter your registered email address"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending code...
                </>
              ) : (
                "Send Reset Code"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={handleBackToLogin}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Button>
          </div>
        </form>
      </Form>
    );
  }

  // Render OTP Verification Form
  if (currentView === "reset-verify") {
    return (
      <Form {...verifyForm}>
        <form
          onSubmit={verifyForm.handleSubmit(onVerifySubmit)}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">Verify Your Identity</h1>
            <p className="text-sm text-muted-foreground">
              Enter the verification code and choose a new password
            </p>
          </div>
          {error && (
            <div className="p-3 text-sm bg-red-50 border border-red-200 text-red-600 rounded-xl">
              {error}
            </div>
          )}
          <div className="grid gap-6">
            <FormField
              control={verifyForm.control}
              name="otp"
              render={({ field }) => (
                <FormItem className="flex flex-col items-center space-y-4">
                  <FormLabel>Verification Code</FormLabel>
                  <FormControl>
                    <InputOTP
                      maxLength={4}
                      value={otpValue}
                      onChange={(value) => {
                        setOtpValue(value);
                        field.onChange(value);
                        verifyForm.setValue("otp", value, {
                          shouldValidate: true,
                        });
                      }}
                      render={({ slots }) => (
                        <InputOTPGroup className="flex gap-3 justify-center">
                          {slots.map((slot, index) => (
                            <InputOTPSlot
                              key={index}
                              {...slot}
                              className="w-10 h-14 text-lg border-1 border-gray-300 rounded-xl flex items-center justify-center bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                            />
                          ))}
                        </InputOTPGroup>
                      )}
                    />
                  </FormControl>
                  <FormMessage className="text-center" />
                </FormItem>
              )}
            />
            <OTPTimer onResend={handleResendOtp} isResending={isResent} />
            <FormField
              control={verifyForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showNewPassword ? "text" : "password"}
                        placeholder="Create a new password"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="link"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={verifyForm.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Re-enter your new password"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="link"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading || isResent}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Resetting password...
                </>
              ) : (
                "Reset Password"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={handleBackToLogin}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Button>
          </div>
        </form>
      </Form>
    );
  }

  return null;
}
