import { NextRequest } from "next/server";
import { TwoFAService } from "@/lib/services/twofa";
import { twoFARequestSchema } from "@/lib/utils/validation";
import { ApiResponseHandler } from "@/lib/utils/api-response";

const twoFAService = new TwoFAService();

export async function POST(req: NextRequest) {
  try {
    // Parse and validate request body
    const body = await req.json();
    const validatedData = twoFARequestSchema.parse(body);

    // Generate and send 2FA code
    const result = await twoFAService.generateAndSend2FACode({
      userId: validatedData.user_id,
      email: validatedData.email,
      fullName: validatedData.fullName,
      role: validatedData.role,
    });

    if (!result.success) {
      return ApiResponseHandler.internalError(result.message);
    }

    return ApiResponseHandler.success(null, result.message);
  } catch (error) {
    console.error("2FA send API error:", error);

    if (error instanceof Error && error.name === "ZodError") {
      return ApiResponseHandler.badRequest("Invalid request data");
    }

    return ApiResponseHandler.internalError("Failed to send 2FA code");
  }
}
