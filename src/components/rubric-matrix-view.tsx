import { Award, ChevronDown } from "lucide-react";
import { getCriterionLevels, type Rubric } from "@/lib/activity-schemas";
import { Badge, Card, CardBody } from "@/components/ui";

export function RubricMatrixPreview({ rubric }: { rubric: Rubric }) {
  const total = rubric.reduce((a, r) => a + r.maxPoints, 0);
  return (
    <Card>
      <CardBody className="p-4 sm:p-5">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-brand-700" aria-hidden />
              <span className="text-sm font-semibold text-slate-900">
                Xem Ma trận Rubric đánh giá ({rubric.length} tiêu chí · Tổng {total} điểm)
              </span>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-500 transition group-open:rotate-180" aria-hidden />
          </summary>

          <div className="mt-4 overflow-x-auto border-t border-slate-100 pt-4">
            <table className="w-full min-w-[720px] border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-700">
                  <th className="border border-slate-200 px-3 py-2 w-48">Tiêu chí đánh giá</th>
                  <th className="border border-slate-200 px-3 py-2">Mức 4 – Xuất sắc</th>
                  <th className="border border-slate-200 px-3 py-2">Mức 3 – Tốt</th>
                  <th className="border border-slate-200 px-3 py-2">Mức 2 – Đạt</th>
                  <th className="border border-slate-200 px-3 py-2">Mức 1 – Cần sửa</th>
                </tr>
              </thead>
              <tbody>
                {rubric.map((r) => {
                  const levels = getCriterionLevels(r);
                  return (
                    <tr key={r.id}>
                      <td className="border border-slate-200 bg-slate-50/50 px-3 py-2 align-top">
                        <p className="font-semibold text-slate-900">{r.title}</p>
                        <Badge tone="brand" className="mt-1">
                          Tối đa {r.maxPoints}đ
                        </Badge>
                      </td>
                      {levels.slice(0, 4).map((lv) => (
                        <td key={lv.points + lv.label} className="border border-slate-200 px-3 py-2 align-top text-slate-600 leading-5">
                          <span className="font-semibold text-slate-800">{lv.points}đ: </span>
                          {lv.descriptor}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
      </CardBody>
    </Card>
  );
}
