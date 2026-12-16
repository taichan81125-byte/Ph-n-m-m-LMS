import bcrypt from "bcryptjs";
import { Prisma, PrismaClient } from "@prisma/client";
import { COURSE_MODULES } from "./seed-data/course-modules";

const prisma = new PrismaClient();

async function main() {
  console.log("Đang nạp dữ liệu mẫu UEd Learn...");

  // Xóa dữ liệu cũ theo thứ tự khóa ngoại (cho phép chạy lại seed an toàn)
  await prisma.notification.deleteMany();
  await prisma.dataRequest.deleteMany();
  await prisma.discussionPost.deleteMany();
  await prisma.wordEntry.deleteMany();
  await prisma.boardReaction.deleteMany();
  await prisma.boardPost.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.submissionRevision.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.moduleProgress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.module.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  const hash = await bcrypt.hash("Demo@123", 10);

  const [admin, instructor, student1, student2] = await Promise.all([
    prisma.user.create({
      data: { name: "Quản trị viên UEd", email: "admin@demo.ued.vn", passwordHash: hash, role: "ADMIN", isDemo: true },
    }),
    prisma.user.create({
      data: { name: "TS. Nguyễn Thảo Linh", email: "giangvien@demo.ued.vn", passwordHash: hash, role: "INSTRUCTOR", isDemo: true },
    }),
    prisma.user.create({
      data: { name: "Trần Minh Quân", email: "sinhvien1@demo.ued.vn", passwordHash: hash, role: "STUDENT", isDemo: true },
    }),
    prisma.user.create({
      data: { name: "Lê Hoàng Anh", email: "sinhvien2@demo.ued.vn", passwordHash: hash, role: "STUDENT", isDemo: true },
    }),
  ]);

  const course = await prisma.course.create({
    data: {
      slug: "quan-ly-chi-tieu-sinh-vien",
      title: "Quản lý chi tiêu cá nhân dành cho sinh viên",
      subtitle: "Khóa học kỹ năng trực tuyến · 5 Module",
      description:
        "Khóa học 5 module giúp sinh viên thực hành nhận diện nhu cầu – thói quen, theo dõi thu–chi, lập và điều chỉnh ngân sách và tự đánh giá qua các tình huống giả định an toàn.",
      audience: "Sinh viên Trường Đại học Giáo dục, Đại học Quốc gia Hà Nội",
      estimatedDuration: "5–6 giờ (5 module)",
      coverColor: "#0f766e",
      objectives: [
        "Nhận diện được nhu cầu, mong muốn và các yếu tố tình huống ảnh hưởng đến chi tiêu.",
        "Tạo và đọc được sổ theo dõi thu–chi nhất quán, phân biệt quan sát với suy đoán.",
        "Lập và điều chỉnh được ngân sách tháng khi có biến động nguồn thu và chi phát sinh.",
        "Xây dựng kế hoạch hành động hai tuần vừa sức, đảm bảo nguyên tắc riêng tư.",
      ],
      status: "PUBLISHED",
      joinCode: "CHITIEU",
      ownerId: instructor.id,
    },
  });

  const createdModules: Array<{ id: string; order: number; activities: Array<{ id: string; order: number; type: string }> }> = [];

  for (const m of COURSE_MODULES) {
    const mod = await prisma.module.create({
      data: {
        courseId: course.id,
        order: m.order,
        title: m.title,
        summary: m.summary,
        objectives: m.objectives,
        format: m.format,
        durationLabel: m.durationLabel,
        estimatedMinutes: m.estimatedMinutes,
        readingTitle: m.readingTitle,
        readingContent: m.readingContent,
        caseContent: m.caseContent,
        deliverables: m.deliverables,
        completionCriteria: m.completionCriteria,
        supportNotes: m.supportNotes,
        lmsNotes: m.lmsNotes,
        instructorNotes: m.instructorNotes,
        scopeNote: m.scopeNote,
        discussionEnabled: m.discussionEnabled,
        isPublished: true,
      },
    });
    const acts: Array<{ id: string; order: number; type: string }> = [];
    for (const a of m.activities) {
      const act = await prisma.activity.create({
        data: {
          moduleId: mod.id,
          order: a.order,
          title: a.title,
          type: a.type,
          category: a.category,
          required: a.required,
          estimatedMinutes: a.estimatedMinutes ?? null,
          maxScore: a.maxScore ?? null,
          instructions: a.instructions,
          config: a.config as Prisma.InputJsonValue,
          rubric: a.rubric ? (a.rubric as Prisma.InputJsonValue) : Prisma.JsonNull,
          isPublished: true,
        },
      });
      acts.push({ id: act.id, order: act.order, type: act.type });
    }
    createdModules.push({ id: mod.id, order: mod.order, activities: acts });
  }

  // Ghi danh 2 học viên demo
  const [enr1, enr2] = await Promise.all([
    prisma.enrollment.create({ data: { userId: student1.id, courseId: course.id, status: "ACTIVE" } }),
    prisma.enrollment.create({ data: { userId: student2.id, courseId: course.id, status: "ACTIVE" } }),
  ]);

  const m1 = createdModules[0];
  const m2 = createdModules[1];
  const m1Survey = m1.activities.find((a) => a.type === "SURVEY")!;
  const m1Word = m1.activities.find((a) => a.type === "WORDCLOUD")!;
  const m1Board = m1.activities.find((a) => a.type === "BOARD")!;
  const m2Class = m2.activities.find((a) => a.type === "CLASSIFICATION")!;

  // Học viên 1: đã hoàn thành Module 1 và được giảng viên chấm; đã nộp Module 2 (đang chờ phản hồi)
  const sub1M1Response = {
    privacyConfirmed: true,
    ratings: { q1: 3, q2: 2, q3: 2, q4: 2, q5: 3 },
    answers: {
      o1: "Tôi muốn hiểu rõ cách phân loại khoản chi hợp lý theo lịch học từng tháng.",
      o2: "Khi có khoản chi phát sinh bất ngờ (như sửa xe hoặc in tài liệu nhiều) tôi hay lúng túng.",
      o3: "Tôi muốn tự lập được bảng ngân sách tháng và biết cách điều chỉnh khi có biến động.",
    },
    goal: "Sau khóa học, tôi có thể lập bảng ngân sách tháng cho tình huống giả định và giải thích rõ ba ưu tiên cùng phương án xử lý khi phát sinh.",
  };
  const sub1M1 = await prisma.submission.create({
    data: {
      activityId: m1Survey.id,
      userId: student1.id,
      status: "GRADED",
      response: sub1M1Response,
      submittedAt: new Date(Date.now() - 86400 * 1000 * 2),
      revisions: { create: { response: sub1M1Response } },
    },
  });
  await prisma.feedback.create({
    data: {
      submissionId: sub1M1.id,
      reviewerId: instructor.id,
      score: 10,
      decision: "GRADED",
      comment:
        "1. Điểm làm tốt: Mục tiêu học tập rất cụ thể, nêu rõ sản phẩm (bảng ngân sách) và hành động (giải thích 3 ưu tiên).\n2. Điểm cần lưu ý: Khi làm Module 2, hãy chú ý thêm các yếu tố bối cảnh.\n3. Gợi ý bước tiếp theo: Tiếp tục sang Module 2 và thử thẻ ghi nhớ trước khi làm bảng phân loại.",
    },
  });
  await prisma.notification.create({
    data: {
      userId: student1.id,
      title: "Đã có phản hồi cho “Khảo sát đầu vào và mục tiêu học tập”",
      body: "1. Điểm làm tốt: Mục tiêu học tập rất cụ thể, nêu rõ sản phẩm (bảng ngân sách) và hành động...",
      link: `/learn/submissions/${sub1M1.id}`,
    },
  });
  await prisma.moduleProgress.create({
    data: { enrollmentId: enr1.id, moduleId: m1.id, status: "COMPLETED", readAt: new Date(), completedAt: new Date() },
  });

  // Học viên 1 nộp Module 2 (đang chờ chấm)
  const sub1M2Response = {
    rows: {
      m1: { axes: { purpose: "Nhu cầu", time: "Cố định" }, reason: "Nơi ở bắt buộc khi học xa nhà, đóng cố định đầu tháng.", adjust: "Khó đổi ngay trong tháng." },
      m2: { axes: { purpose: "Nhu cầu", time: "Biến đổi" }, reason: "Nhu cầu thiết yếu hằng ngày, thay đổi theo lịch học.", adjust: "Có thể cân đối giữa tự nấu và ăn ngoài." },
      m3: { axes: { purpose: "Nhu cầu", time: "Biến đổi" }, reason: "Phục vụ đến trường và di chuyển.", adjust: "Linh hoạt phương tiện tùy khoảng cách." },
      m4: { axes: { purpose: "Nhu cầu", time: "Biến đổi" }, reason: "Phục vụ trực tiếp môn học.", adjust: "Có thể dùng bản mềm khi phù hợp." },
      m5: { axes: { purpose: "Nhu cầu", time: "Cố định" }, reason: "Cần cho học trực tuyến và liên lạc.", adjust: "Chọn gói cước phù hợp nhu cầu thực tế." },
      m6: { axes: { purpose: "Mong muốn", time: "Biến đổi" }, reason: "Gắn kết xã hội, linh hoạt mức chi và tần suất.", adjust: "Chọn địa điểm hoặc tần suất phù hợp." },
      m7: { axes: { purpose: "Phụ thuộc bối cảnh", time: "Biến đổi" }, reason: "Tùy mục đích thay đồ cần thiết hay mua theo sở thích.", adjust: "Có thể dời thời điểm nếu chưa gấp." },
      m8: { axes: { purpose: "Mong muốn", time: "Cố định" }, reason: "Phục vụ giải trí, thu phí định kỳ.", adjust: "Có thể tạm dừng nếu ít dùng." },
      m9: { axes: { purpose: "Phụ thuộc bối cảnh", time: "Phát sinh" }, reason: "Gắn trách nhiệm/tình cảm gia đình nhưng linh hoạt mức chi.", adjust: "Chọn hình thức quà phù hợp ngân sách." },
      m10: { axes: { purpose: "Nhu cầu", time: "Phát sinh" }, reason: "Cần để đảm bảo an toàn khi đi lại.", adjust: "Kiểm tra định kỳ để tránh hỏng nặng." },
    },
    context: [
      {
        itemId: "m7",
        purpose: "Trang phục sinh hoạt/học tập hoặc làm đẹp.",
        factors: "Nếu mua áo ấm mùa đông là nhu cầu; nếu mua thêm theo trào lưu là mong muốn.",
        unknowns: "Minh đã đủ trang phục cơ bản cho thời tiết hiện tại chưa?",
      },
      {
        itemId: "m9",
        purpose: "Thể hiện sự quan tâm với người thân.",
        factors: "Gắn trách nhiệm gia đình nhưng mức chi và hình thức quà rất linh hoạt.",
        unknowns: "Quà có thể tự làm hoặc góp chung với anh chị em không?",
      },
    ],
    reflection: "Việc đặt khoản chi vào bối cảnh giúp tránh phán xét tốt/xấu và nhìn rõ chỗ nào có thể linh hoạt khi cần điều chỉnh.",
  };
  await prisma.submission.create({
    data: {
      activityId: m2Class.id,
      userId: student1.id,
      status: "SUBMITTED",
      response: sub1M2Response,
      submittedAt: new Date(Date.now() - 3600 * 1000 * 4),
      revisions: { create: { response: sub1M2Response } },
    },
  });
  await prisma.moduleProgress.create({
    data: { enrollmentId: enr1.id, moduleId: m2.id, status: "COMPLETED", readAt: new Date(), completedAt: new Date() },
  });

  // Học viên 2 có bản nháp ở Module 1
  await prisma.submission.create({
    data: {
      activityId: m1Survey.id,
      userId: student2.id,
      status: "DRAFT",
      response: { privacyConfirmed: true, ratings: { q1: 3, q2: 3 }, answers: {}, goal: "" },
    },
  });
  await prisma.moduleProgress.create({
    data: { enrollmentId: enr2.id, moduleId: m1.id, status: "IN_PROGRESS", readAt: new Date() },
  });

  // Dữ liệu mẫu cho Đám mây từ khóa & Bảng cộng tác Module 1
  await prisma.wordEntry.createMany({
    data: [
      { activityId: m1Word.id, userId: student1.id, text: "lập kế hoạch" },
      { activityId: m1Word.id, userId: student1.id, text: "ưu tiên" },
      { activityId: m1Word.id, userId: student2.id, text: "linh hoạt" },
      { activityId: m1Word.id, userId: student2.id, text: "lập kế hoạch" },
      { activityId: m1Word.id, userId: instructor.id, text: "quan sát dữ liệu" },
    ],
  });
  await prisma.boardPost.createMany({
    data: [
      {
        activityId: m1Board.id,
        authorId: student1.id,
        column: "Mục tiêu của tôi",
        body: "Sau khóa học, mình muốn tự lập được bảng ngân sách tháng cho tình huống giả định và giải thích rõ cách xử lý khi có phát sinh.",
        color: "teal",
        isAnonymous: false,
      },
      {
        activityId: m1Board.id,
        authorId: student2.id,
        column: "Điều tôi muốn hiểu rõ hơn",
        body: "Làm sao phân biệt khoản nào là nhu cầu, khoản nào là mong muốn khi lịch học thay đổi theo từng tuần?",
        color: "yellow",
        isAnonymous: true,
      },
    ],
  });
  await prisma.discussionPost.create({
    data: {
      moduleId: m1.id,
      authorId: instructor.id,
      body: "Chào mừng các bạn đến với khóa học! Khóa học đánh giá kỹ năng lập kế hoạch và giải thích lựa chọn trong tình huống. Các bạn có thể dùng dữ liệu giả định ở mọi bài, không cần chia sẻ thu nhập hay giao dịch thật.",
      isAnonymous: false,
    },
  });

  console.log(`Hoàn tất seed! Đã tạo khóa học "${course.title}" (mã lớp: ${course.joinCode}) với ${createdModules.length} module và 4 tài khoản demo (admin: ${admin.email}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
