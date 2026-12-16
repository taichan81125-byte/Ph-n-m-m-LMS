"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, MessageSquare, Reply, Send } from "lucide-react";
import { addDiscussionPostAction, toggleHideContentAction } from "@/app/actions/learn";
import { Alert, Badge, Button, Textarea } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export type DiscussionItem = {
  id: string;
  body: string;
  isAnonymous: boolean;
  isHidden: boolean;
  createdAt: string;
  authorName: string;
  authorRole: string;
  replies: Array<{
    id: string;
    body: string;
    isAnonymous: boolean;
    isHidden: boolean;
    createdAt: string;
    authorName: string;
    authorRole: string;
  }>;
};

export function ModuleDiscussion({
  moduleId,
  posts,
  canModerate,
  activityId,
}: {
  moduleId: string;
  posts: DiscussionItem[];
  canModerate: boolean;
  activityId?: string;
}) {
  const [body, setBody] = useState("");
  const [anon, setAnon] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [replyAnon, setReplyAnon] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function submitPost(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const res = await addDiscussionPostAction(moduleId, { body, isAnonymous: anon, activityId });
      if (!res.ok) setMsg({ type: "error", text: res.error });
      else {
        setBody("");
        setMsg({ type: "success", text: "Đã đăng thảo luận." });
      }
    });
  }

  function submitReply(parentId: string) {
    setMsg(null);
    start(async () => {
      const res = await addDiscussionPostAction(moduleId, { body: replyBody, parentId, isAnonymous: replyAnon, activityId });
      if (!res.ok) setMsg({ type: "error", text: res.error });
      else {
        setReplyBody("");
        setReplyTo(null);
        setMsg({ type: "success", text: "Đã gửi phản hồi." });
      }
    });
  }

  function toggleHide(id: string, hide: boolean) {
    start(async () => {
      await toggleHideContentAction("discussion", id, hide);
    });
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submitPost} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <label htmlFor="disc-body" className="block text-sm font-medium text-slate-800">
          Chia sẻ câu hỏi, lập luận hoặc mục tiêu học tập
        </label>
        <Textarea
          id="disc-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={2000}
          placeholder="Trao đổi tôn trọng, tập trung vào lập luận và tình huống giả định. Không cần chia sẻ số tiền thật..."
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
            Ẩn danh với bạn học (giảng viên vẫn thấy tên để hỗ trợ)
          </label>
          <Button type="submit" size="sm" disabled={pending || body.trim().length < 2}>
            <Send className="h-3.5 w-3.5" aria-hidden /> Đăng bài
          </Button>
        </div>
      </form>

      {msg && <Alert tone={msg.type}>{msg.text}</Alert>}

      {posts.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-500">Chưa có bài thảo luận nào. Hãy mở đầu cuộc trao đổi!</p>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <div key={p.id} className={`rounded-xl border p-4 ${p.isHidden ? "border-amber-200 bg-amber-50/50 opacity-75" : "border-slate-200 bg-white"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-800">{p.authorName}</span>
                  {p.authorRole !== "STUDENT" && <Badge tone="brand">Giảng viên</Badge>}
                  {p.isHidden && <Badge tone="amber">Đã ẩn</Badge>}
                  <span className="text-slate-400">{formatDateTime(p.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReplyTo(replyTo === p.id ? null : p.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                  >
                    <Reply className="h-3.5 w-3.5" aria-hidden /> Trả lời
                  </button>
                  {canModerate && (
                    <button
                      type="button"
                      onClick={() => toggleHide(p.id, !p.isHidden)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
                    >
                      {p.isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      {p.isHidden ? "Hiện" : "Ẩn"}
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{p.body}</p>

              {p.replies.length > 0 && (
                <div className="mt-3 space-y-2 border-l-2 border-slate-200 pl-4">
                  {p.replies.map((r) => (
                    <div key={r.id} className={`rounded-lg p-2.5 text-sm ${r.isHidden ? "bg-amber-50/50 opacity-75" : "bg-slate-50"}`}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800">{r.authorName}</span>
                          {r.authorRole !== "STUDENT" && <Badge tone="brand">Giảng viên</Badge>}
                          <span className="text-slate-400">{formatDateTime(r.createdAt)}</span>
                        </div>
                        {canModerate && (
                          <button type="button" onClick={() => toggleHide(r.id, !r.isHidden)} className="text-slate-500 hover:text-slate-800">
                            {r.isHidden ? "Hiện" : "Ẩn"}
                          </button>
                        )}
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-slate-700">{r.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {replyTo === p.id && (
                <div className="mt-3 space-y-2 border-l-2 border-brand-300 pl-4">
                  <Textarea
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Viết phản hồi..."
                    className="min-h-[64px]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs text-slate-600">
                      <input type="checkbox" checked={replyAnon} onChange={(e) => setReplyAnon(e.target.checked)} /> Ẩn danh với bạn học
                    </label>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setReplyTo(null)}>
                        Hủy
                      </Button>
                      <Button size="sm" disabled={pending || replyBody.trim().length < 2} onClick={() => submitReply(p.id)}>
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden /> Gửi
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
