"use client";

import { useState, useTransition } from "react";
import { changePasswordAction, requestDataDeletionAction, updateProfileAction } from "@/app/actions/learn";
import { Alert, Button, Card, CardBody, Input, Label, Textarea } from "@/components/ui";

export function AccountForms({
  initialName,
  hasOpenDelete,
  showDeleteSection,
}: {
  initialName: string;
  hasOpenDelete: boolean;
  showDeleteSection: boolean;
}) {
  const [name, setName] = useState(initialName);
  const [nameMsg, setNameMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const [delNote, setDelNote] = useState("");
  const [delMsg, setDelMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-6">
      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-lg font-semibold">Thông tin hiển thị</h2>
          {nameMsg && <Alert tone={nameMsg.type}>{nameMsg.text}</Alert>}
          <div>
            <Label htmlFor="acc-name">Tên hiển thị</Label>
            <Input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
          </div>
          <Button
            disabled={pending}
            onClick={() => {
              setNameMsg(null);
              start(async () => {
                const r = await updateProfileAction(name);
                setNameMsg(r.ok ? { type: "success", text: r.message ?? "Đã lưu." } : { type: "error", text: r.error });
              });
            }}
          >
            Lưu tên hiển thị
          </Button>
        </CardBody>
      </Card>

      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-lg font-semibold">Đổi mật khẩu</h2>
          {pwMsg && <Alert tone={pwMsg.type}>{pwMsg.text}</Alert>}
          <div>
            <Label htmlFor="cur-pw">Mật khẩu hiện tại</Label>
            <Input id="cur-pw" type="password" value={curPw} onChange={(e) => setCurPw(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="new-pw">Mật khẩu mới (tối thiểu 6 ký tự)</Label>
            <Input id="new-pw" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
          </div>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => {
              setPwMsg(null);
              start(async () => {
                const r = await changePasswordAction(curPw, newPw);
                if (r.ok) {
                  setCurPw("");
                  setNewPw("");
                  setPwMsg({ type: "success", text: r.message ?? "Đã đổi mật khẩu." });
                } else {
                  setPwMsg({ type: "error", text: r.error });
                }
              });
            }}
          >
            Cập nhật mật khẩu
          </Button>
        </CardBody>
      </Card>

      {showDeleteSection && (
        <Card className="border-rose-200">
          <CardBody className="space-y-3">
            <h2 className="text-lg font-semibold text-rose-900">Quyền riêng tư & xóa dữ liệu</h2>
            <p className="text-sm text-slate-600">
              Bạn có thể yêu cầu quản trị viên xóa toàn bộ tài khoản, bài nộp và bài đăng học tập của mình.
            </p>
            {hasOpenDelete ? (
              <Alert tone="warn">Bạn đã gửi một yêu cầu xóa dữ liệu và đang chờ quản trị viên xử lý.</Alert>
            ) : (
              <>
                {delMsg && <Alert tone={delMsg.type}>{delMsg.text}</Alert>}
                <Textarea value={delNote} onChange={(e) => setDelNote(e.target.value)} placeholder="Ghi chú (tùy chọn)..." maxLength={500} />
                <Button
                  variant="danger"
                  size="sm"
                  disabled={pending}
                  onClick={() => {
                    setDelMsg(null);
                    start(async () => {
                      const r = await requestDataDeletionAction(delNote);
                      setDelMsg(r.ok ? { type: "success", text: r.message ?? "Đã gửi yêu cầu." } : { type: "error", text: r.error });
                    });
                  }}
                >
                  Gửi yêu cầu xóa tài khoản/dữ liệu
                </Button>
              </>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
