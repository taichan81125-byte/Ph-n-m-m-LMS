-- CreateEnum
CREATE TYPE "ModuleApprovalStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Module" ADD COLUMN     "approvalStatus" "ModuleApprovalStatus" NOT NULL DEFAULT 'APPROVED',
ADD COLUMN     "reviewNote" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "reviewedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "SiteSetting" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "siteName" TEXT NOT NULL DEFAULT 'UEd Learn',
    "institutionName" TEXT NOT NULL DEFAULT 'Trường Đại học Giáo dục – Đại học Quốc gia Hà Nội',
    "heroTitle" TEXT NOT NULL DEFAULT 'Học kỹ năng theo module: đọc – thực hành – phản hồi – ôn tập',
    "heroSubtitle" TEXT NOT NULL DEFAULT 'Nền tảng LMS thiết kế riêng cho sinh viên Trường Đại học Giáo dục: tích hợp trọn vẹn học liệu, bài tập tình huống, chấm điểm Rubric và hệ thống ôn tập tương tác ngay trong một môi trường thống nhất.',
    "announcement" TEXT NOT NULL DEFAULT '',
    "footerNote" TEXT NOT NULL DEFAULT '© 2026 UEd Learn · Học phần Phương pháp dạy học trong môi trường trực tuyến',
    "allowStudentSignup" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("id")
);
