import { NextRequest, NextResponse } from "next/server";

const EGOV_API_BASE_URL =
  process.env.EGOV_API_BASE_URL || "https://egov-ai.e.gov.ph/api";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const documentType = formData.get("documentType") as string | null;
    const apiKey = formData.get("apiKey") as string | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 }
      );
    }

    if (!documentType) {
      return NextResponse.json(
        { error: "Document type is required." },
        { status: 400 }
      );
    }

    if (!apiKey || apiKey.trim() === "") {
      return NextResponse.json(
        { error: "API key is required." },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          error:
            "Invalid file type. Only JPEG, PNG, WebP images and PDF files are supported.",
        },
        { status: 400 }
      );
    }

    // Validate file size (max 10 MB)
    const maxSizeBytes = 10 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        { error: "File size exceeds 10 MB limit." },
        { status: 400 }
      );
    }

    // Build the payload to forward to eGov AI API
    const upstreamForm = new FormData();
    upstreamForm.append("file", file);
    upstreamForm.append("document_type", documentType);

    const upstreamResponse = await fetch(
      `${EGOV_API_BASE_URL}/validate`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
        body: upstreamForm,
      }
    );

    const responseText = await upstreamResponse.text();

    if (!upstreamResponse.ok) {
      let errorMessage = `eGov AI API error (${upstreamResponse.status})`;
      try {
        const errorJson = JSON.parse(responseText);
        errorMessage =
          errorJson.message ||
          errorJson.error ||
          errorJson.detail ||
          errorMessage;
      } catch {
        // use default error message
      }
      return NextResponse.json(
        { error: errorMessage },
        { status: upstreamResponse.status }
      );
    }

    let result;
    try {
      result = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        { error: "Invalid response from eGov AI API." },
        { status: 502 }
      );
    }

    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("Validation API error:", error);
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
