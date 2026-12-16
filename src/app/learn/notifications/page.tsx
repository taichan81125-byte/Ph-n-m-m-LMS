import Link from "next/link";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { Card, EmptyState } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { MarkAllReadButton } from "./mark-all-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Thông báo" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const list = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unread = list.filter((n) => !n.readAt).length;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Thông báo</h1>
          <p className="text-sm text-slate-600">{unread} thông báo chưa đọc</p>
        </div>
        {unread > 0 && <MarkAllReadButton />}
      </div>

      {list.length === 0 ? (
        <EmptyState title="Chưa có thông báo nào." />
      ) : (
        <Card>
          <ul className="divide-y divide-slate-200">
            {list.map((n) => (
              <li key={n.id} className={`flex items-start justify-between gap-4 p-4 text-sm ${n.readAt ? "" : "bg-brand-50/60"}`}>
                <div>
                  <p className="font-semibold text-slate-900">{n.title}</p>
                  {n.body && <p className="mt-1 text-slate-600">{n.body}</p>}
                  <p className="mt-1 text-xs text-slate-400">{formatDateTime(n.createdAt)}</p>
                </div>
                {n.link && (
                  <Link href={n.link} className="shrink-0 text-xs font-medium text-brand-700 hover:underline">
                    Xem →
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
