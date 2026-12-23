import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 400,
    public readonly code?: string,
    public readonly details?: Record<string, string[]>
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        details: error.details,
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof ZodError) {
    const details: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "form";
      details[key] = details[key] ?? [];
      details[key].push(issue.message);
    }
    return NextResponse.json(
      {
        error: "Invalid request data.",
        code: "VALIDATION_ERROR",
        details,
      },
      { status: 400 }
    );
  }

  console.error("[Closetly API Error]", error);
  return NextResponse.json(
    {
      error: "Something went wrong while processing your request.",
      code: "INTERNAL_ERROR",
    },
    { status: 500 }
  );
}
