import { NextRequest, NextResponse } from "next/server";
import { analyzeWriting } from "@/app/lib/huggingface";
import { FeedbackRequest } from "@/app/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body: FeedbackRequest = await req.json();

    if (!body.text || body.text.trim().length < 20) {
      return NextResponse.json(
        { error: "Please write at least 20 characters before requesting feedback." },
        { status: 400 }
      );
    }

    if (body.text.length > 3000) {
      return NextResponse.json(
        { error: "Your writing exceeds the 3000 character limit." },
        { status: 400 }
      );
    }

    const feedback = await analyzeWriting(body);
    return NextResponse.json(feedback);
  } catch (error) {
    console.error("[Feedback API Error]:", error);

    if (error instanceof Error && error.message.includes("token")) {
      return NextResponse.json(
        {
          error:
            "API token not configured. Please add your Hugging Face API token to .env.local",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Failed to analyze your writing. The AI model may be loading — please try again in 30 seconds.",
      },
      { status: 503 }
    );
  }
}
