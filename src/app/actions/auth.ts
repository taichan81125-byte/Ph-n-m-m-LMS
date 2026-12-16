"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn } from "@/auth";
import { prisma } from "@/lib/db";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email không hợp lệ.").max(200),
  password: z.string().min(1, "Vui lòng nhập mật khẩu.").max(200),
});

export async function loginAction(_prev: { error?: string } | null, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }
  const dbUser = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { role: true } });
  const target = dbUser?.role === "ADMIN" ? "/admin" : dbUser?.role === "INSTRUCTOR" ? "/instructor" : "/learn";
  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: target,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: "Email hoặc mật khẩu không đúng, hoặc tài khoản đang bị khóa." };
    }
    throw err;
  }
  return null;
}

const signupSchema = z.object({
  name: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự.").max(100),
  email: z.string().trim().toLowerCase().email("Email không hợp lệ.").max(200),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự.").max(100),
});

export async function signupStudentAction(_prev: { error?: string; ok?: string } | null, formData: FormData) {
  const setting = await prisma.siteSetting.findUnique({ where: { id: "default" }, select: { allowStudentSignup: true } });
  const signupEnabled = setting ? setting.allowStudentSignup : process.env.ALLOW_STUDENT_SIGNUP === "true";
  if (!signupEnabled) {
    return { error: "Tính năng tự đăng ký sinh viên hiện đang tắt. Liên hệ giảng viên để được cấp tài khoản." };
  }
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }
  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { error: "Email này đã có tài khoản. Hãy đăng nhập." };
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "STUDENT",
      isActive: true,
      isDemo: false,
    },
  });
  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/learn",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return { ok: "Đã tạo tài khoản sinh viên. Vui lòng đăng nhập." };
    }
    throw err;
  }
  return null;
}
