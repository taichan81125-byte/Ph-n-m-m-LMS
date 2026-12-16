/** Bộ ảnh nhận diện cho khóa học và từng module (lưu tại /public/images). */

export const SITE_IMAGES = {
  heroCampus: "/images/hero-ued-campus.jpg",
  courseCover: "/images/course-finance-cover.jpg",
  studentsCollab: "/images/students-collab.jpg",
  studyHall: "/images/module-study-banner.jpg",
} as const;

const MODULE_BANNERS = [
  { src: "/images/hero-ued-campus.jpg", alt: "Khuôn viên Trường Đại học Giáo dục – ĐHQGHN" },
  { src: "/images/students-collab.jpg", alt: "Sinh viên thảo luận phân loại nhu cầu và thói quen chi tiêu" },
  { src: "/images/course-finance-cover.jpg", alt: "Góc học tập theo dõi và phân loại thu chi" },
  { src: "/images/module-study-banner.jpg", alt: "Không gian thư viện lập ngân sách và kế hoạch" },
  { src: "/images/hero-ued-campus.jpg", alt: "Tổng kết khóa học và kế hoạch hành động" },
];

export function getModuleBanner(order: number) {
  const idx = Math.max(0, order - 1) % MODULE_BANNERS.length;
  return MODULE_BANNERS[idx];
}
