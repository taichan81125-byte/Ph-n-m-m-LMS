import { describe, expect, it } from "vitest";
import { configSchemas, isAllowedEmbedUrl, rubricSchema } from "@/lib/activity-schemas";
import { ACTIVITY_CONFIG_TEMPLATES } from "@/lib/activity-templates";
import { COURSE_MODULES } from "../prisma/seed-data/course-modules";
import type { ActivityType } from "@prisma/client";

describe("Kiểm tra hợp lệ toàn bộ cấu hình seed và template bằng Zod", () => {
  it("mọi hoạt động trong 5 module seed đều khớp Zod schema", () => {
    expect(COURSE_MODULES).toHaveLength(5);
    for (const mod of COURSE_MODULES) {
      for (const act of mod.activities) {
        const schema = configSchemas[act.type];
        const parsed = schema.safeParse(act.config);
        expect(parsed.success, `Module ${mod.order} - ${act.title}`).toBe(true);
        if (act.rubric) {
          expect(rubricSchema.safeParse(act.rubric).success).toBe(true);
        }
      }
    }
  });

  it("mọi template tạo hoạt động mới của giảng viên đều hợp lệ", () => {
    for (const type of Object.keys(ACTIVITY_CONFIG_TEMPLATES) as ActivityType[]) {
      const parsed = configSchemas[type].safeParse(ACTIVITY_CONFIG_TEMPLATES[type]);
      expect(parsed.success, `Template ${type}`).toBe(true);
    }
  });

  it("EMBED chỉ cho phép URL https thuộc danh sách tên miền an toàn", () => {
    expect(isAllowedEmbedUrl("https://padlet.com/embed/abc")).toBe(true);
    expect(isAllowedEmbedUrl("https://quizizz.com/join")).toBe(true);
    expect(isAllowedEmbedUrl("http://padlet.com/embed/abc")).toBe(false);
    expect(isAllowedEmbedUrl("https://evil.example.com/xss")).toBe(false);
    expect(isAllowedEmbedUrl("javascript:alert(1)")).toBe(false);
  });
});
