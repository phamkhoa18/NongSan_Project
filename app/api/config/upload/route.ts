import { NextRequest, NextResponse } from "next/server";
import { uploadImageToServer } from "@/lib/imageUpload";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const type = formData.get("type") as string; // "logo", "favicon", "logoDark", "ogImage"

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Không có file được tải lên" },
        { status: 400 }
      );
    }

    if (!type) {
      return NextResponse.json(
        { success: false, error: "Loại file không được chỉ định" },
        { status: 400 }
      );
    }

    // Upload to Image Server
    const uploadResult = await uploadImageToServer(file, file.name);

    if (!uploadResult.success) {
      return NextResponse.json(
        { success: false, error: uploadResult.error || "Không thể tải file lên" },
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
        filename: uploadResult.data?.filename || "",
        size: uploadResult.data?.size || file.size,
        type: uploadResult.data?.mimetype || file.type,
      },
      message: uploadResult.message || "Tải file lên thành công",
    });
  } catch (error: any) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Không thể tải file lên" },
      { status: 500 }
    );
  }
}

