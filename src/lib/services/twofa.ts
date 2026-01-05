// lib/services/twofa.ts
import bcrypt from "bcryptjs";
import { Database } from "@/lib/supabase/client";
import { EmailService } from "@/lib/email/service";
import { createClient } from "@/utils/supabase/server";

export interface TwoFARequest {
  userId: string;
  email: string;
  fullName: string;
  role: string;
}

export interface TwoFAVerification {
  userId: string;
  code: string;
}

export interface TwoFAResponse {
  success: boolean;
  message: string;
}

export class TwoFAService {
  private emailService = new EmailService();

  async generateAndSend2FACode(request: TwoFARequest): Promise<TwoFAResponse> {
    try {
      const supabase = await createClient();
      // Generate 6-digit code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const codeHash = await bcrypt.hash(code, 10);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      // Store in twofa_codes table
      const codeData: Database["public"]["Tables"]["twofa_codes"]["Insert"] = {
        user_id: request.userId,
        code: codeHash,
        expires_at: expiresAt,
      };

      const { error } = await supabase.from("twofa_codes").insert(codeData);
      console.log("Code Insert Level 1", codeData);

      if (error) {
        console.error("Failed to store 2FA code:", error.message);
        return {
          success: false,
          message: "Failed to generate 2FA code",
        };
      }

      // Send 2FA email
      const emailTemplate = this.emailService.create2FAEmail(
        request.email,
        code,
        request.fullName,
        request.role
      );
      await this.emailService.sendEmail(emailTemplate);

      return {
        success: true,
        message: "2FA code sent successfully",
      };
    } catch (error) {
      console.error("2FA generation error:", error);
      return {
        success: false,
        message: "Failed to send 2FA code",
      };
    }
  }

  async verify2FACode(verification: TwoFAVerification): Promise<TwoFAResponse> {
    const INVALID_CODE_MSG = "Invalid or expired 2FA code.";

    try {
      const supabase = await createClient();

      // Fetch latest unused 2FA code for this user
      const { data: user2faCodes, error } = await supabase
        .from("twofa_codes")
        .select("id, code, expires_at, used")
        .eq("user_id", verification.userId)
        .order("created_at", { ascending: false })
        .limit(1);
      console.log("update Twofa_code", user2faCodes);

      if (error) {
        return {
          success: false,
          message: error.message || "Failed to fetch 2FA codes.",
        };
      }

      const codeEntry = user2faCodes?.[0];
      if (!codeEntry) {
        return {
          success: false,
          message: "No 2FA code found for this user.",
        };
      }

      // Check if the code is used
      if (codeEntry.used) {
        return { success: false, message: INVALID_CODE_MSG };
      }

      // Check if the code is expired
      const isExpired = new Date(codeEntry.expires_at) < new Date();
      if (isExpired) {
        return { success: false, message: INVALID_CODE_MSG };
      }

      // Verify the input code against the stored hash
      const isMatch = await bcrypt.compare(verification.code, codeEntry.code);
      if (!isMatch) {
        return { success: false, message: INVALID_CODE_MSG };
      }

      // Mark the code as used
      const { error: updateError } = await supabase
        .from("twofa_codes")
        .update({ used: true })
        .eq("id", codeEntry.id);
      console.log("two Fa Codes", codeEntry);
      const { error: updateUserProfileError } = await supabase
        .from("user_profiles")
        .update({ is_used_otp: true })
        .eq("user_id", verification.userId);

      if (updateError || updateUserProfileError) {
        console.error(
          "Error updating 2FA code usage:",
          updateError,
          updateUserProfileError,
          verification.userId,
          codeEntry
        );
        return {
          success: false,
          message: "An unexpected error occurred during 2FA verification.",
        };
      }

      return {
        success: true,
        message: "2FA verified successfully.",
      };
    } catch (err) {
      console.error("2FA verification error:", err);
      return {
        success: false,
        message: "An unexpected error occurred during 2FA verification.",
      };
    }
  }
}
