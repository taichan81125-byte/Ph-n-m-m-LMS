import { NextResponse } from "next/server";
import { getCurrentUser, isStaff } from "@/lib/permissions";
import { extractDocxParagraphs, smartParseLesson } from "@/lib/docx-ai-analyzer";

const MAX_DOCX_BYTES = 15 * 1024 * 1024;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaff(user)) {
    return NextResponse.json({ error: "Chỉ giảng viên hoặc quản trị viên mới có quyền phân tích bài giảng Word." }, { status: 403 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Vui lòng chọn tệp Word (.docx)." }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".docx")) {
    return NextResponse.json({ error: "Chỉ hỗ trợ định dạng Word (.docx)." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_DOCX_BYTES) {
    return NextResponse.json({ error: "Dung lượng tệp .docx không hợp lệ (tối đa 15 MB)." }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const paragraphs = await extractDocxParagraphs(buffer);
    if (paragraphs.length === 0) {
      return NextResponse.json({ error: "Không đọc được nội dung chữ trong tệp Word này." }, { status: 400 });
    }
    const analyzed = smartParseLesson(paragraphs, file.name);
    return NextResponse.json({ ok: true, lesson: analyzed });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Không thể phân tích tệp Word.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
