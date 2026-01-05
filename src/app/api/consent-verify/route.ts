import { NextRequest } from "next/server";
import { ConsentService } from "@/lib/services/consent";
import { consentTokenSchema } from "@/lib/utils/validation";
import { ApiResponseHandler } from "@/lib/utils/api-response";

const consentService = new ConsentService();

export async function POST(req: NextRequest) {
  try {
    // Parse and validate request body
    const body = await req.json();
    const validatedData = consentTokenSchema.parse(body);

    // Verify consent token
    const result = await consentService.verifyConsentToken(validatedData.token);

    if (!result.success) {
      return ApiResponseHandler.badRequest(result.message);
    }

    return ApiResponseHandler.success(null, result.message);
  } catch (error) {
    console.error("Consent verification API error:", error);
    
    if (error instanceof Error && error.name === "ZodError") {
      return ApiResponseHandler.badRequest("Invalid token format");
    }

    return ApiResponseHandler.internalError("Failed to verify consent");
  }
}
