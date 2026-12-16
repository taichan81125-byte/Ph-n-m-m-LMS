import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";

export type SiteSettingsData = {
  siteName: string;
  institutionName: string;
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  footerNote: string;
  allowStudentSignup: boolean;
};

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  siteName: "UEd Learn",
  institutionName: "Trường Đại học Giáo dục – Đại học Quốc gia Hà Nội",
  heroTitle: "Học kỹ năng theo module: đọc – thực hành – phản hồi – ôn tập",
  heroSubtitle:
    "Nền tảng LMS thiết kế riêng cho sinh viên Trường Đại học Giáo dục: tích hợp trọn vẹn học liệu, bài tập tình huống, chấm điểm Rubric và hệ thống ôn tập tương tác ngay trong một môi trường thống nhất.",
  announcement: "",
  footerNote: "© 2026 UEd Learn · Học phần Phương pháp dạy học trong môi trường trực tuyến",
  allowStudentSignup: true,
};

export const getSiteSettings = cache(async (): Promise<SiteSettingsData> => {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { id: "default" } });
    if (!row) return DEFAULT_SITE_SETTINGS;
    return {
      siteName: row.siteName,
      institutionName: row.institutionName,
      heroTitle: row.heroTitle,
      heroSubtitle: row.heroSubtitle,
      announcement: row.announcement,
      footerNote: row.footerNote,
      allowStudentSignup: row.allowStudentSignup,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
});
