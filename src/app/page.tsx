import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Cloud,
  Gamepad2,
  Layers,
  MessagesSquare,
  NotebookPen,
  ShieldCheck,
  StickyNote,
  Trophy,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";
import { SITE_IMAGES } from "@/lib/media";
import { Badge, buttonClass } from "@/components/ui";
import { CourseCard } from "@/components/course-card";

export const dynamic = "force-dynamic";

const reviewTools = [
  {
    icon: Trophy,
    title: "Quiz ôn tập",
    desc: "Trắc nghiệm đếm giờ, giải thích ngay sau từng câu và lưu điểm cao nhất cá nhân.",
  },
  {
    icon: StickyNote,
    title: "Bảng cộng tác",
    desc: "Ghi chú dán theo cột, chọn ẩn danh với bạn học, thả tim và thảo luận nhóm.",
  },
  {
    icon: Layers,
    title: "Thẻ ghi nhớ 3D",
    desc: "Lật thẻ thuật ngữ bằng chuột hoặc bàn phím, đánh dấu Đã nhớ / Cần ôn.",
  },
  {
    icon: Gamepad2,
    title: "Trò chơi ghép cặp",
    desc: "Ghép khái niệm với tình huống thực tế, tính thời gian và luyện lại nhiều lần.",
  },
  {
    icon: Cloud,
    title: "Đám mây từ khóa",
    desc: "Tổng hợp từ khóa cả lớp theo thời gian thực dưới dạng đám mây ẩn danh.",
  },
  {
    icon: MessagesSquare,
    title: "Thảo luận & Google Meet",
    desc: "Diễn đàn theo module, nộp tệp bài tập có hạn nộp và lịch học trực tuyến Google Meet.",
  },
];

const steps = [
  { num: "01", title: "Đọc học liệu đa phần", desc: "Nội dung chia chặng khoa học, tình huống thực tế kèm câu hỏi kiểm tra nhanh sau mỗi phần." },
  { num: "02", title: "Thực hành & nộp bài", desc: "Điền biểu mẫu tương tác hoặc đính kèm tệp Word, PDF, Excel trước hạn nộp quy định." },
  { num: "03", title: "Ôn tập trực tuyến", desc: "Củng cố kiến thức ngay trong bài bằng Quiz, Thẻ ghi nhớ 3D, Ghép cặp và Bảng cộng tác." },
  { num: "04", title: "Đánh giá theo Rubric", desc: "Giảng viên chấm điểm theo Rubric 4 mức minh bạch, nhận xét chi tiết và trả bài hoàn thiện." },
];

const marqueeRow1 = [
  "Trường Đại học Giáo dục – ĐHQGHN",
  "Học liệu Tương tác Đa phần",
  "Rubric Phân tích 4 Mức",
  "AI Phân tích Giáo án Word",
  "Lịch học trực tuyến Google Meet",
  "Sổ tay Ghi chú Học tập Cá nhân",
  "Bảng điểm & Cảnh báo sớm",
];

const marqueeRow2 = [
  "Quiz ôn tập có giải thích",
  "Thẻ ghi nhớ 3D tương tác",
  "Bảng cộng tác theo cột",
  "Trò chơi ghép cặp tình huống",
  "Đám mây từ khóa trực tuyến",
  "Nộp bài tập đính kèm tệp",
  "Kiểm duyệt chất lượng học liệu",
];

export default async function HomePage() {
  const [settings, courses] = await Promise.all([
    getSiteSettings(),
    prisma.course.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "asc" },
      include: {
        modules: {
          where: { isPublished: true, approvalStatus: "APPROVED" },
          orderBy: { order: "asc" },
          select: { id: true, order: true, title: true, durationLabel: true, estimatedMinutes: true },
        },
        _count: { select: { modules: { where: { isPublished: true, approvalStatus: "APPROVED" } } } },
      },
      take: 6,
    }),
  ]);

  return (
    <div className="-mt-6 -mb-16">
      {/* 1. BANNER ĐẦU TRANG FULL-BLEED TRÀN VIỀN HAI BÊN */}
      <section className="full-bleed relative overflow-hidden bg-brand-900 text-white">
        <img
          src={SITE_IMAGES.heroCampus}
          alt="Sinh viên Trường Đại học Giáo dục – Đại học Quốc gia Hà Nội"
          className="absolute inset-0 h-full w-full object-cover object-[center_24%] transition-transform duration-1000 hover:scale-[1.02]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-[#1b0b38]/95 via-[#281054]/78 to-[#281054]/18"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1b0b38]/85 to-transparent"
        />

        <div className="relative mx-auto flex min-h-[470px] w-full max-w-[1600px] flex-col justify-between px-5 py-12 sm:min-h-[540px] sm:px-8 sm:py-14 lg:px-12 lg:py-16">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white backdrop-blur-sm">
              <img src="/images/ued-logo.png" alt="" className="h-5 w-auto object-contain" aria-hidden />
              <span>{settings.institutionName}</span>
            </div>

            <h1 className="text-3xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[52px]">
              Cổng Học tập Trực tuyến{" "}
              <span className="bg-gradient-to-r from-white via-violet-100 to-emerald-200 bg-clip-text text-transparent">
                {settings.siteName}
              </span>
            </h1>

            <p className="max-w-xl text-[15px] leading-7 text-slate-100/95 sm:text-base">{settings.heroSubtitle}</p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/learn"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-brand-900 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-50 active:scale-[0.98]"
              >
                Bắt đầu học ngay <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:scale-[0.98]"
              >
                Khám phá khóa học
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/15 pt-6 text-xs text-slate-200 sm:flex sm:flex-wrap sm:items-center sm:gap-x-10 sm:gap-y-3">
            <span className="flex items-center gap-2.5">
              <strong className="text-lg font-bold text-white">05</strong> Module chuẩn sư phạm
            </span>
            <span className="flex items-center gap-2.5">
              <strong className="text-lg font-bold text-white">30+</strong> Hoạt động thực hành & ôn tập
            </span>
            <span className="flex items-center gap-2.5">
              <strong className="text-lg font-bold text-emerald-300">Rubric 4 mức</strong> Đánh giá minh bạch
            </span>
            <span className="flex items-center gap-2.5">
              <strong className="text-lg font-bold text-white">Google Meet</strong> Lớp học trực tuyến
            </span>
          </div>
        </div>
      </section>

      {/* 2. KHÓA HỌC ĐANG MỞ — BỐ CỤC MỞ RỘNG HIỆN ĐẠI */}
      <section aria-labelledby="courses-heading" className="full-bleed bg-[#f8f7fb] py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Chương trình đào tạo</p>
              <h2 id="courses-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Khóa học đang mở
              </h2>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:gap-2.5 hover:text-brand-900"
            >
              Xem tất cả khóa học <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          {courses.length <= 2 ? (
            <div className="space-y-8">
              {courses.map((c) => {
                const objs = ((c.objectives as string[]) ?? []).slice(0, 3);
                return (
                  <div
                    key={c.id}
                    className="card-interactive overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
                  >
                    <div className="grid lg:grid-cols-12">
                      <div className="relative min-h-[290px] lg:col-span-5">
                        <img src={SITE_IMAGES.courseCover} alt={c.title} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/88 via-slate-950/38 to-slate-950/15" />
                        <div className="absolute inset-0 flex flex-col justify-between p-7 text-white sm:p-9">
                          <span className="w-fit rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium ring-1 ring-white/25 backdrop-blur-xs">
                            {c.subtitle ?? "Khóa học trực tuyến"}
                          </span>
                          <div>
                            <h3 className="text-2xl font-bold leading-snug sm:text-[26px]">{c.title}</h3>
                            <div className="mt-3.5 flex flex-wrap gap-4 text-xs text-slate-200">
                              <span className="flex items-center gap-1.5">
                                <Layers className="h-4 w-4" aria-hidden /> {c._count.modules} module
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Clock className="h-4 w-4" aria-hidden /> {c.estimatedDuration}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Users className="h-4 w-4" aria-hidden /> Sinh viên Trường Đại học Giáo dục
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
                        <p className="mb-6 text-[15px] leading-7 text-slate-600">{c.description}</p>
                        <div className="grid gap-7 sm:grid-cols-2">
                          <div>
                            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Lộ trình bài học</p>
                            <ul className="space-y-2.5 text-sm text-slate-700">
                              {c.modules.map((m) => (
                                <li key={m.id} className="flex items-start gap-2.5">
                                  <span className="mt-0.5 rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-800">
                                    M{m.order}
                                  </span>
                                  <span className="line-clamp-1 font-medium">{m.title}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Mục tiêu đầu ra</p>
                            <ul className="space-y-2.5 text-sm text-slate-700">
                              {objs.map((o) => (
                                <li key={o} className="flex items-start gap-2.5">
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                                  <span>{o}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                          <Badge tone="brand">Mã lớp: {c.joinCode}</Badge>
                          <div className="flex gap-2.5">
                            <Link href={`/courses/${c.slug}`} className={buttonClass("outline", "md")}>
                              Xem chi tiết
                            </Link>
                            <Link href="/learn" className={buttonClass("primary", "md")}>
                              Vào học ngay <ArrowRight className="h-4 w-4" aria-hidden />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => (
                <CourseCard key={c.id} course={c} moduleCount={c._count.modules} href={`/courses/${c.slug}`} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. DẢI HỆ SINH THÁI TƯƠNG TÁC FULL-BLEED NỀN TÍM SÂU ĐẶC TRƯNG UEd */}
      <section aria-labelledby="review-heading" className="full-bleed relative overflow-hidden bg-[#1b0e36] py-16 text-white sm:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-emerald-600/15 blur-3xl"
        />

        <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            <div className="relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl lg:col-span-5">
              <img
                src={SITE_IMAGES.studentsCollab}
                alt="Sinh viên Trường Đại học Giáo dục học tập và thảo luận nhóm"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120826]/95 via-[#1b0e36]/45 to-transparent" />
              <div className="relative space-y-2.5 p-7 sm:p-9">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">Tất cả trong một nền tảng</p>
                <h2 id="review-heading" className="text-2xl font-bold leading-snug sm:text-3xl">
                  Tương tác trực tiếp & ôn tập ngay trong từng bài học
                </h2>
                <p className="text-sm leading-6 text-slate-200/90">
                  Không cần chuyển qua lại nhiều công cụ bên ngoài — sinh viên làm bài, thảo luận, nộp tệp và ôn tập trong cùng một lộ trình liền mạch.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {reviewTools.map((t) => (
                <div
                  key={t.title}
                  className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08]"
                >
                  <div className="flex gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-300 ring-1 ring-white/15 transition group-hover:bg-emerald-500/20">
                      <t.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-white">{t.title}</h3>
                      <p className="mt-1.5 text-xs leading-5 text-slate-300">{t.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. CHU TRÌNH HỌC TẬP 4 BƯỚC & GIÁ TRỊ SƯ PHẠM — FULL-BLEED TRẮNG THOÁNG */}
      <section className="full-bleed bg-white py-16 sm:py-20" aria-labelledby="flow-heading">
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Quy trình học tập chuẩn hóa</p>
            <h2 id="flow-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Bốn bước khép kín trong mỗi module bài học
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.num} className="group border-t-2 border-slate-200 pt-5 transition-colors hover:border-brand-700">
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold tracking-tight text-brand-200 transition-colors group-hover:text-brand-700">
                    {s.num}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Bước {s.num}</span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-8 border-t border-slate-200/90 pt-12 md:grid-cols-3">
            {[
              { icon: BookOpenCheck, title: "Cấu trúc sư phạm mạch lạc", desc: "Mỗi module liên kết chặt chẽ mục tiêu, học liệu, bài tập thực hành và sản phẩm minh chứng." },
              { icon: NotebookPen, title: "Đánh giá minh bạch theo Rubric", desc: "Giảng viên chấm bài theo tiêu chí rõ ràng, hỗ trợ trả bài chỉnh sửa và góp ý trực tiếp." },
              { icon: ShieldCheck, title: "An toàn & tôn trọng riêng tư", desc: "Mọi hoạt động thực hành dựa trên tình huống giả định, bảo vệ thông tin cá nhân của sinh viên." },
            ].map((f) => (
              <div key={f.title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <f.icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900">{f.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DẢI CHUYỂN ĐỘNG TRÀN VIỀN TOÀN TRANG (DUAL-TRACK MARQUEE) */}
      <section
        aria-label="Hệ sinh thái học tập UEd Learn"
        className="full-bleed overflow-hidden border-t border-brand-100 bg-gradient-to-b from-[#f5f2fc] to-white py-9"
      >
        <div className="space-y-4">
          {/* Hàng 1: chạy từ phải sang trái */}
          <div className="marquee-wrap overflow-hidden">
            <div className="marquee-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center gap-5 pr-5">
                  {marqueeRow1.map((label) => (
                    <div
                      key={label + dup}
                      className="flex items-center gap-3 rounded-full border border-brand-200/80 bg-white px-6 py-3 text-sm font-semibold text-brand-900 shadow-2xs"
                    >
                      <img src="/images/ued-logo.png" alt="" className="h-5 w-auto object-contain" aria-hidden />
                      <span className="whitespace-nowrap">{label}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Hàng 2: chạy ngược chiều êm ái */}
          <div className="marquee-wrap overflow-hidden">
            <div className="marquee-track-reverse">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center gap-5 pr-5">
                  {marqueeRow2.map((label) => (
                    <div
                      key={label + dup}
                      className="flex items-center gap-2.5 rounded-full border border-emerald-200/80 bg-emerald-50/50 px-5 py-2.5 text-xs font-semibold text-emerald-900"
                    >
                      <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
                      <span className="whitespace-nowrap">{label}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
