import { NextRequest, NextResponse } from "next/server";
import { uploadImageToServer } from "@/lib/imageUpload";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "Không có file được tải lên" },
        { status: 400 }
      );
    }

    // Upload to Image Server
    const uploadResult = await uploadImageToServer(file, file.name);

    if (!uploadResult.success) {
      return NextResponse.json(
        { error: uploadResult.error || "Không thể tải file lên" },
        { status: 400 }
      );
    }

    // TinyMCE 5 expects JSON with location field
    // Use optimized URL for better performance
    const publicUrl = uploadResult.data?.optimized || uploadResult.data?.original || "";

    console.log("File uploaded successfully:", {
      filename: uploadResult.data?.filename,
      publicUrl,
      size: uploadResult.data?.size,
    });

    // Return JSON with location as string - TinyMCE 5 requires this format
    return NextResponse.json(
      { location: publicUrl },
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error: any) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: error.message || "Không thể tải file lên" },
      { status: 500 }
    );
  }
}

