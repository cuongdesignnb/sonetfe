"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, ArrowLeft, CheckCircle, Eye, EyeOff } from "lucide-react";
import axios from "axios";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const linkInvalid = !token || !email;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Mật khẩu tối thiểu 6 ký tự.");
      return;
    }
    if (password !== confirm) {
      setError("Mật khẩu nhập lại không khớp.");
      return;
    }

    setLoading(true);
    try {
      await axios.post("/auth/reset-password", {
        token,
        email,
        password,
        password_confirmation: confirm,
      });
      setDone(true);
      setTimeout(() => router.push("/auth/login"), 2500);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string } | undefined)?.message
        : undefined;
      setError(message || "Không đặt lại được mật khẩu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  if (linkInvalid) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-gray-700">Liên kết đặt lại mật khẩu không hợp lệ hoặc thiếu thông tin.</p>
        <Link href="/auth/forgot-password" className="font-medium text-orange-600 hover:text-orange-700">
          Yêu cầu liên kết mới
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <div className="flex justify-center">
          <CheckCircle className="h-12 w-12 text-green-500" />
        </div>
        <p className="text-gray-700">Đặt lại mật khẩu thành công. Đang chuyển đến trang đăng nhập…</p>
        <Link href="/auth/login" className="font-medium text-orange-600 hover:text-orange-700">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-center text-sm text-gray-500">
        Tài khoản: <b className="text-gray-800">{email}</b>
      </p>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          type={showPw ? "text" : "password"}
          placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="pl-10 pr-10"
          autoComplete="new-password"
        />
        <button
          type="button"
          onClick={() => setShowPw((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          type={showPw ? "text" : "password"}
          placeholder="Nhập lại mật khẩu mới"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          className="pl-10"
          autoComplete="new-password"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
          {/hết hạn|không hợp lệ/i.test(error) && (
            <>
              {" "}
              <Link href="/auth/forgot-password" className="font-semibold underline">
                Yêu cầu liên kết mới
              </Link>
            </>
          )}
        </div>
      )}

      <Button
        type="submit"
        className="w-full rounded-lg bg-gradient-to-r from-orange-500 to-red-500 py-2.5 font-semibold text-white hover:from-orange-600 hover:to-red-600"
        disabled={loading}
      >
        {loading ? "Đang lưu..." : "Đặt lại mật khẩu"}
      </Button>

      <div className="text-center">
        <Link href="/auth/login" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="h-4 w-4" />
          Quay lại đăng nhập
        </Link>
      </div>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="pb-4 pt-8 text-center">
            <h1 className="text-xl font-bold text-gray-900">Đặt lại mật khẩu</h1>
            <p className="mt-1 text-sm text-gray-500">Nhập mật khẩu mới cho tài khoản của bạn</p>
          </div>
          <div className="p-6">
            <Suspense fallback={<p className="text-center text-sm text-gray-500">Đang tải…</p>}>
              <ResetPasswordForm />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
