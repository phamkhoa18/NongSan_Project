import { NextRequest, NextResponse } from "next/server";
import { uploadImageToServer } from "@/lib/imageUpload";

// Upload banner image endpoint
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Không có file được tải lên" },
        { status: 400 }
      );
    }

    // Upload to Image Server
    const uploadResult = await uploadImageToServer(file, file.name);

    if (!uploadResult.success) {
      return NextResponse.json(
        { success: false, error: uploadResult.error || "Lỗi khi tải ảnh lên" },
        { status: 400 }
      );
    }

    // Return the original URL from Image Server
    return NextResponse.json({
      success: true,
      data: {
        url: uploadResult.data?.original || "",
        optimized: uploadResult.data?.optimized || "",
        thumbnail: uploadResult.data?.thumbnail || "",
        fileName: uploadResult.data?.filename || "",
        size: uploadResult.data?.size || file.size,
        type: uploadResult.data?.mimetype || file.type,
      },
      message: uploadResult.message || "Tải ảnh lên thành công",
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi khi tải ảnh lên" },
      { status: 500 }
    );
  }
}

