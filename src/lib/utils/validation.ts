// lib/utils/validation.ts
import { z } from "zod";

export const parentalConsentSchema = z.object({
  user_id: z.string().uuid("Invalid user ID format"),
  parent_contact: z.string().min(1, "Parent contact is required"),
  method: z.enum(["email", "sms"], {
    required_error: "Method must be email or sms",
  }),
});

export const twoFARequestSchema = z.object({
  user_id: z.string().uuid("Invalid user ID format"),
  email: z.string().email("Invalid email format"),
  fullName: z.string().min(1, "Full name is required"),
  role: z.string().min(1, "Role is required"),
});

export const twoFAVerifySchema = z.object({
  user_id: z.string().uuid("Invalid user ID format"),
  code: z
    .string()
    .length(6, "Code must be 6 digits")
    .regex(/^\d+$/, "Code must be numeric"),
});

export const consentTokenSchema = z.object({
  token: z.string().uuid("Invalid token format"),
});

export type ParentalConsentInput = z.infer<typeof parentalConsentSchema>;
export type TwoFARequestInput = z.infer<typeof twoFARequestSchema>;
export type TwoFAVerifyInput = z.infer<typeof twoFAVerifySchema>;
export type ConsentTokenInput = z.infer<typeof consentTokenSchema>;
