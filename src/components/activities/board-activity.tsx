"use client";

import { useEffect, useState, useTransition } from "react";
import { Eye, EyeOff, Heart, Plus, Trash2 } from "lucide-react";
import type { BoardConfig } from "@/lib/activity-schemas";
import { addBoardPostAction, deleteBoardPostAction, toggleBoardReactionAction, toggleHideContentAction } from "@/app/actions/learn";
import { Alert, Button, Card, CardBody, Label, Select, Textarea } from "@/components/ui";

export type BoardPostItem = {
  id: string;
  column: string;
  body: string;
  color: string;
  isAnonymous: boolean;
  isHidden: boolean;
  createdAt: string;
  isMine: boolean;
  authorName: string;
  reactionCount: number;
  reacted: boolean;
};

const COLORS = [
  { id: "yellow", label: "Vàng", cls: "border-amber-200 bg-amber-50" },
  { id: "teal", label: "Ngọc", cls: "border-teal-200 bg-teal-50" },
  { id: "sky", label: "Xanh dương", cls: "border-sky-200 bg-sky-50" },
  { id: "rose", label: "Hồng", cls: "border-rose-200 bg-rose-50" },
  { id: "violet", label: "Tím", cls: "border-violet-200 bg-violet-50" },
];

export function BoardActivity({
  activityId,
  config,
  initialPosts,
  canModerate,
}: {
  activityId: string;
  config: BoardConfig;
  initialPosts: BoardPostItem[];
  canModerate: boolean;
}) {
  const [posts, setPosts] = useState<BoardPostItem[]>(initialPosts);
  const [column, setColumn] = useState(config.columns[0] ?? "Chia sẻ");
  const [body, setBody] = useState("");
  const [color, setColor] = useState("yellow");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  async function refresh() {
    try {
      const res = await fetch(`/api/activities/${activityId}/board`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { posts: BoardPostItem[] };
        setPosts(data.posts);
      }
    } catch {
      // ignore transient network errors
    }
  }

  useEffect(() => {
    const t = setInterval(refresh, 15_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityId]);

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const res = await addBoardPostAction(activityId, { column, body, color, isAnonymous });
      if (!res.ok) setMsg({ type: "error", text: res.error });
      else {
        setBody("");
        setMsg({ type: "success", text: res.message ?? "Đã dán ghi chú." });
        await refresh();
      }
    });
  }

  function colorCls(c: string) {
    return COLORS.find((x) => x.id === c)?.cls ?? COLORS[0].cls;
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardBody className="space-y-3">
          <p className="text-sm font-medium text-slate-800">{config.prompt}</p>
          <form onSubmit={onAdd} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="brd-col">Cột</Label>
                <Select id="brd-col" value={column} onChange={(e) => setColumn(e.target.value)}>
                  {config.columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Màu ghi chú</Label>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${c.cls} ${color === c.id ? "ring-2 ring-brand-600" : ""}`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor="brd-body">Nội dung ghi chú (tối đa 500 ký tự)</Label>
              <Textarea
                id="brd-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={500}
                placeholder="Chia sẻ ngắn gọn, tôn trọng, không cần nêu thông tin tài chính thật..."
                className="min-h-[72px]"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {config.allowAnonymous ? (
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="h-4 w-4 rounded" />
                  Ẩn danh với bạn học
                </label>
              ) : (
                <span />
              )}
              <Button type="submit" size="sm" disabled={pending || !body.trim()}>
                <Plus className="h-4 w-4" aria-hidden /> Dán lên bảng
              </Button>
            </div>
          </form>
          {msg && <Alert tone={msg.type}>{msg.text}</Alert>}
        </CardBody>
      </Card>

      <div className={`grid gap-4 ${config.columns.length >= 3 ? "md:grid-cols-3" : config.columns.length === 2 ? "md:grid-cols-2" : ""}`}>
        {config.columns.map((col) => {
          const colPosts = posts.filter((p) => p.column === col);
          return (
            <div key={col} className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3.5">
              <h3 className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-800">
                <span>{col}</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500">{colPosts.length}</span>
              </h3>
              <div className="space-y-2.5">
                {colPosts.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">Chưa có ghi chú nào</p>
                ) : (
                  colPosts.map((p) => (
                    <div key={p.id} className={`rounded-xl border p-3 shadow-xs ${colorCls(p.color)} ${p.isHidden ? "opacity-55" : ""}`}>
                      <p className="whitespace-pre-wrap text-sm text-slate-800">{p.body}</p>
                      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-slate-600">
                        <span className="truncate font-medium">{p.authorName}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => start(async () => { await toggleBoardReactionAction(p.id); await refresh(); })}
                            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 ${p.reacted ? "bg-rose-100 text-rose-700" : "hover:bg-white/70"}`}
                            aria-label="Thả tim"
                          >
                            <Heart className={`h-3.5 w-3.5 ${p.reacted ? "fill-rose-600" : ""}`} aria-hidden /> {p.reactionCount}
                          </button>
                          {p.isMine && (
                            <button
                              type="button"
                              onClick={() => start(async () => { await deleteBoardPostAction(p.id); await refresh(); })}
                              className="text-slate-500 hover:text-rose-700"
                              aria-label="Xóa ghi chú"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden />
                            </button>
                          )}
                          {canModerate && (
                            <button
                              type="button"
                              onClick={() => start(async () => { await toggleHideContentAction("board", p.id, !p.isHidden); await refresh(); })}
                              className="text-slate-500 hover:text-slate-900"
                              aria-label={p.isHidden ? "Hiện" : "Ẩn"}
                            >
                              {p.isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
