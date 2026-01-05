// app/api/send-parental-consent/route.ts

import { NextRequest } from "next/server";
import { ConsentService } from "@/lib/services/consent";
import { parentalConsentSchema } from "@/lib/utils/validation";
import { ApiResponseHandler } from "@/lib/utils/api-response";

const consentService = new ConsentService();

export async function POST(req: NextRequest) {
  try {
    // Parse and validate request body
    const body = await req.json();
    const validatedData = parentalConsentSchema.parse(body);

    // Process consent request
    const result = await consentService.createConsentRequest({
      minorId: validatedData.user_id,
      parentContact: validatedData.parent_contact,
      method: validatedData.method,
    });

    if (!result.success) {
      return ApiResponseHandler.internalError(result.message);
    }

    return ApiResponseHandler.success(
      { consentUrl: result.consentUrl },
      "Consent request sent successfully"
    );
  } catch (error) {
    console.error("Parental consent API error:", error);

    if (error instanceof Error && error.name === "ZodError") {
      return ApiResponseHandler.badRequest("Invalid request data");
    }

    return ApiResponseHandler.internalError(
      "Failed to process consent request"
    );
  }
}
