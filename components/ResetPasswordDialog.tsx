"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { OTPTimer } from "@/components/auth/otp-timer";
import { authApi } from "@/lib/services/api";
import { VALIDATION_MESSAGES } from "@/lib/config/messages";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getCookie } from "@/lib/cookies";
import { talentApi } from "@/lib/services/talentApi";

type ResetStep = "email" | "verify";

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// schema declaration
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

export function ResetPasswordDialog({
  open,
  onOpenChange,
}: ResetPasswordDialogProps) {
  const token = getCookie("token") || "";
  const [profileEmail, setProfileEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResent, setIsResent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step, setStep] = useState<ResetStep>("email");
  const [otpValue, setOtpValue] = useState("");

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!token) return;
      try {
        const response = await talentApi.getUserData(token);
        console.log("API Response:", response);
        if (response?.data?.email) {
          setProfileEmail(response.data.email);
        }
      } catch (error) {
        console.error("Error fetching user data", error);
      }
    };
    if (open) {
      fetchAdminData();
    }
  }, [open, token]);

  const emailForm = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: profileEmail || "" },
  });

  const verifyForm = useForm<z.infer<typeof verifyOtpSchema>>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      otp: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    verifyForm.register("otp");
  }, [verifyForm]);

  useEffect(() => {
    if (profileEmail) {
      emailForm.setValue("email", profileEmail || "", {
        shouldValidate: true,
      });
    }
  }, [profileEmail]);

  async function onEmailSubmit() {
    try {
      setIsLoading(true);
      await authApi.requestPasswordReset(profileEmail);
      setStep("verify");
      toast.success("We've sent you a 4-digit code to verify your identity.");
    } catch (error: unknown) {
      console.log(error)
      toast.error("Failed to send reset code. Please try again");
    } finally {
      setIsLoading(false);
    }
  }

  async function onVerifySubmit(data: z.infer<typeof verifyOtpSchema>) {
    try {
      setIsLoading(true);
      await authApi.verifyOtpAndResetPassword(
        profileEmail,
        data.otp,
        data.password,
        data.confirmPassword
      );
      toast.success(
        "Your password has been reset. Please sign in with your new password."
      );
      onOpenChange(false);
      setStep("email");
      emailForm.reset();
      verifyForm.reset();
      setOtpValue("");
    } catch (error: unknown) {
      console.log(error)
      toast.error("Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleResendOtp = async () => {
    try {
      setIsResent(true);
      await authApi.resendResetOtp(profileEmail);
      toast.success("A new verification code has been sent to your email.");
    } catch (error: unknown) {
      console.log(error)
      toast.error("Failed to send reset code. Please try again");
    } finally {
      setIsResent(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setStep("email");
    emailForm.reset();
    verifyForm.reset();
    setOtpValue("");
  };
  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto"
        style={{ maxWidth: "min(90%, 425px)" }}
      >
        <DialogHeader>
          <DialogTitle>
            {step === "email" ? "Reset Password" : "Verify Your Identity"}
          </DialogTitle>
          <DialogDescription>
            {step === "email"
              ? "We'll send a verification code to your registered Email"
              : "Enter the verification code and choose a new password."}
          </DialogDescription>
        </DialogHeader>
        {step === "email" ? (
          <Form {...emailForm}>
            <form
              onSubmit={emailForm.handleSubmit(onEmailSubmit)}
              className="space-y-4"
            >
              <FormField
                control={emailForm.control}
                name="email"
                disabled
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
            </form>
          </Form>
        ) : (
          <Form {...verifyForm}>
            <form
              onSubmit={verifyForm.handleSubmit(onVerifySubmit)}
              className="space-y-4"
            >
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
                          type={showPassword ? "text" : "password"}
                          placeholder="Create a new password"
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

              <div className="flex flex-col gap-2">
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
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
