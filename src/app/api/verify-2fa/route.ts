import { NextRequest } from "next/server";
import { TwoFAService } from "@/lib/services/twofa";
import { twoFAVerifySchema } from "@/lib/utils/validation";
import { ApiResponseHandler } from "@/lib/utils/api-response";

const twoFAService = new TwoFAService();

export async function POST(req: NextRequest) {
  try {
    // Parse and validate request body
    const body = await req.json();
    const validation = twoFAVerifySchema.safeParse(body);

    if (!validation.success) {
      return ApiResponseHandler.badRequest("Invalid request data");
    }

    const { user_id, code } = validation.data;

    // Verify 2FA code using the 2FA service
    const result = await twoFAService.verify2FACode({ userId: user_id, code });

    if (!result.success) {
      const statusCode = result.message.includes("expired")
        ? 403
        : result.message.includes("Invalid")
        ? 401
        : 404;
      return ApiResponseHandler.error(result.message, statusCode);
    }

    return ApiResponseHandler.success(
      {
        verified: true,
      },
      "2FA verified successfully"
    );
  } catch (error) {
    console.error("2FA verification error:", error);
    return ApiResponseHandler.internalError("Failed to verify 2FA code");
  }
}
