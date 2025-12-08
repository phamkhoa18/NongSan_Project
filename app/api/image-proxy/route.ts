import { NextRequest, NextResponse } from "next/server";

const IMAGE_SERVER_URL = process.env.IMAGE_SERVER_URL || "http://13.213.48.10:7777";

/**
 * Proxy images from Image Server to bypass Next.js private IP restriction
 * Usage: /api/image-proxy?url=http://localhost:3001/uploads/filename.jpg
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const imageUrl = searchParams.get("url");

    if (!imageUrl) {
      return NextResponse.json(
        { error: "Missing url parameter" },
        { status: 400 }
      );
    }

    // Validate that the URL is from our Image Server
    if (!imageUrl.startsWith(IMAGE_SERVER_URL)) {
      return NextResponse.json(
        { error: "Invalid image URL" },
        { status: 400 }
      );
    }

    // Fetch image from Image Server
    const response = await fetch(imageUrl, {
      headers: {
        "User-Agent": "Next.js Image Proxy",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch image" },
        { status: response.status }
      );
    }

    // Get image data
    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "image/jpeg";

    // Return image with proper headers
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error: any) {
    console.error("Image proxy error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

