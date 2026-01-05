// lib/services/consent.ts
import { v4 as uuidv4 } from "uuid";
import { supabaseAdmin, Database } from "@/lib/supabase/client";
import { EmailService } from "@/lib/email/service";

export interface ConsentRequest {
  minorId: string;
  parentContact: string;
  method: "email" | "sms";
}

export interface ConsentResponse {
  success: boolean;
  message: string;
  consentUrl?: string;
}

export class ConsentService {
  private emailService = new EmailService();

  async createConsentRequest(
    request: ConsentRequest
  ): Promise<ConsentResponse> {
    try {
      // Generate secure UUID token
      const consentToken = uuidv4();

      // Construct approval link
      const consentUrl = `${
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      }/consent/verify?token=${consentToken}`;

      // Insert into parental_consents table
      const consentData: Database["public"]["Tables"]["parent_consents"]["Insert"] =
        {
          user_id: request.minorId,
          email: request.parentContact,
          method: request.method,
          consent_token: consentToken,
          consent_given: false,
        };
      console.log("Consent data to insert:", consentData);
      const { error } = await supabaseAdmin
        .from("parent_consents")
        .insert(consentData);

      if (error) {
        console.error("Supabase insert error:", error.message);
        return {
          success: false,
          message: "Failed to create consent record",
        };
      }

      // Send consent email (only if method is email)
      if (request.method === "email") {
        const emailTemplate = this.emailService.createParentalConsentEmail(
          request.parentContact,
          consentUrl
        );

        await this.emailService.sendEmail(emailTemplate);
      }
      // Note: SMS implementation would go here if method is 'sms'

      return {
        success: true,
        message: "Consent request sent successfully",
        consentUrl,
      };
    } catch (error) {
      console.error("Consent service error:", error);
      return {
        success: false,
        message: "Failed to process consent request",
      };
    }
  }

  async verifyConsentToken(token: string): Promise<ConsentResponse> {
    try {
      // Find the consent record
      const { data, error } = await supabaseAdmin
        .from("parent_consents")
        .select("id, consent_given, approved_at")
        .eq("consent_token", token)
        .single();

      if (error || !data) {
        return {
          success: false,
          message: "Invalid or expired consent link",
        };
      }

      if (data.consent_given) {
        return {
          success: false,
          message: "Consent already provided",
        };
      }

      // Mark consent as given
      await supabaseAdmin
        .from("parent_consents")
        .update({
          consent_given: true,
          approved_at: new Date().toISOString(),
        })
        .eq("id", data.id);

      return {
        success: true,
        message: "Consent verified successfully",
      };
    } catch (error) {
      console.error("Consent verification error:", error);
      return {
        success: false,
        message: "Failed to verify consent",
      };
    }
  }
}
