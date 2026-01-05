// lib/utils/api-response.ts
import { NextResponse } from "next/server";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export class ApiResponseHandler {
  static success<T>(data?: T, message = "Success"): NextResponse<ApiResponse<T>> {
    return NextResponse.json({
      success: true,
      message,
      data,
    });
  }

  static error(message: string, status = 400): NextResponse<ApiResponse> {
    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status }
    );
  }

  static badRequest(message = "Bad request"): NextResponse<ApiResponse> {
    return this.error(message, 400);
  }

  static unauthorized(message = "Unauthorized"): NextResponse<ApiResponse> {
    return this.error(message, 401);
  }

  static forbidden(message = "Forbidden"): NextResponse<ApiResponse> {
    return this.error(message, 403);
  }

  static notFound(message = "Not found"): NextResponse<ApiResponse> {
    return this.error(message, 404);
  }

  static internalError(message = "Internal server error"): NextResponse<ApiResponse> {
    return this.error(message, 500);
  }
}
