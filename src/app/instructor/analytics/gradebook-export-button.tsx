"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui";

export function GradebookExportButton({
  courseTitle,
  rows,
}: {
  courseTitle: string;
  rows: Array<{ name: string; email: string; completedModules: number; totalModules: number; gradedCount: number; avgScore10: string }>;
}) {
  function downloadCsv() {
    const header = ["Họ tên sinh viên", "Email", "Module hoàn thành", "Tổng module", "Bài đã chấm", "Điểm TB (thang 10)"];
    const csvLines = [
      header.join(","),
      ...rows.map((r) =>
        [r.name, r.email, r.completedModules, r.totalModules, r.gradedCount, r.avgScore10]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(","),
      ),
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bang-diem-${courseTitle.slice(0, 24).replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button variant="outline" size="sm" onClick={downloadCsv} disabled={rows.length === 0}>
      <Download className="h-4 w-4" aria-hidden /> Xuất bảng điểm Excel (CSV)
    </Button>
  );
}
