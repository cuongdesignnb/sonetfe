"use client";

import { useEffect, useMemo, useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from "lucide-react";
import { fetchContactPageSettings } from "@/lib/page-settings";
import { resolveAssetUrl } from "@/lib/asset-url";
import { getApiUrl } from "@/lib/api-config";
import { useAuth } from "@/hooks/use-auth";

function ContactForm({ note }: { note?: string }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Prefill from the logged-in account.
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      name: f.name || user.name || "",
      email: f.email || user.email || "",
    }));
  }, [user]);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`${getApiUrl()}/contact-messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => null);
      if (res.status === 429) {
        setError("Bạn gửi quá nhiều tin nhắn. Vui lòng thử lại sau 1 phút.");
      } else if (!res.ok) {
        setError(json?.message || "Không gửi được tin nhắn. Vui lòng thử lại.");
      } else {
        setSent(json?.message || "Đã gửi tin nhắn. Chúng tôi sẽ phản hồi sớm nhất.");
      }
    } catch {
      setError("Không kết nối được máy chủ. Vui lòng thử lại.");
    } finally {
      setSending(false);
    }
  }

  const inputCls =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100";

  if (sent) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-500" />
        <p className="text-lg font-semibold text-slate-900">Cảm ơn bạn đã liên hệ!</p>
        <p className="mt-2 text-slate-600">{sent}</p>
        <button
          type="button"
          className="mt-4 text-sm font-medium text-orange-600 hover:text-orange-700"
          onClick={() => {
            setSent(null);
            setForm((f) => ({ ...f, subject: "", message: "" }));
          }}
        >
          Gửi tin nhắn khác
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold text-slate-900">Gửi tin nhắn cho chúng tôi</h2>
      {note ? <p className="mt-1 text-sm text-slate-500">{note}</p> : null}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <input className={inputCls} placeholder="Họ và tên *" value={form.name} onChange={update("name")} required maxLength={120} />
        <input className={inputCls} type="email" placeholder="Email *" value={form.email} onChange={update("email")} required maxLength={190} />
        <input className={inputCls} type="tel" placeholder="Số điện thoại" value={form.phone} onChange={update("phone")} maxLength={30} />
        <input className={inputCls} placeholder="Chủ đề" value={form.subject} onChange={update("subject")} maxLength={190} />
        <textarea
          className={`${inputCls} sm:col-span-2`}
          rows={5}
          placeholder="Nội dung *"
          value={form.message}
          onChange={update("message")}
          required
          maxLength={5000}
        />
        {/* Honeypot for bots: hidden from people. */}
        <input
          type="text"
          name="website"
          value={form.website}
          onChange={update("website")}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
      </div>
      {error ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      ) : null}
      <button
        type="submit"
        disabled={sending}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 font-semibold text-white transition hover:from-orange-600 hover:to-red-600 disabled:opacity-60 sm:w-auto"
      >
        <Send className="h-4 w-4" />
        {sending ? "Đang gửi..." : "Gửi tin nhắn"}
      </button>
    </form>
  );
}

export default function ContactPage() {
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState({
    email: "",
    phone: "",
    address: "",
  });
  const [page, setPage] = useState({
    title: "Liên hệ",
    subtitle: "",
    banner_url: "",
    map_embed_url: "",
    working_hours: "",
    form_note: "",
  });

  useEffect(() => {
    async function load() {
      const data = await fetchContactPageSettings();
      setPage(data.contact_page);
      setContact(data.contact);
      setLoading(false);
    }
    load();
  }, []);

  const bannerUrl = useMemo(
    () => resolveAssetUrl(page.banner_url),
    [page.banner_url],
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-orange-50 via-white to-gray-50">
        <div className="text-slate-500">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-gray-50">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-2 items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
              {page.title}
            </h1>
            {page.subtitle ? (
              <p className="mt-4 text-lg text-slate-600">{page.subtitle}</p>
            ) : null}
            <div className="mt-6 grid gap-4">
              <div className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm">
                <Mail className="mt-1 h-5 w-5 text-orange-500" />
                <div>
                  <div className="text-sm text-slate-500">Email</div>
                  <div className="text-base font-semibold text-slate-900">
                    {contact.email || "Chưa cập nhật"}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm">
                <Phone className="mt-1 h-5 w-5 text-orange-500" />
                <div>
                  <div className="text-sm text-slate-500">Điện thoại</div>
                  <div className="text-base font-semibold text-slate-900">
                    {contact.phone || "Chưa cập nhật"}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm">
                <MapPin className="mt-1 h-5 w-5 text-orange-500" />
                <div>
                  <div className="text-sm text-slate-500">Địa chỉ</div>
                  <div className="text-base font-semibold text-slate-900">
                    {contact.address || "Chưa cập nhật"}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm">
                <Clock className="mt-1 h-5 w-5 text-orange-500" />
                <div>
                  <div className="text-sm text-slate-500">Giờ làm việc</div>
                  <div className="text-base font-semibold text-slate-900">
                    {page.working_hours || "Chưa cập nhật"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-white shadow-sm">
            {bannerUrl ? (
              <img
                src={bannerUrl}
                alt="Contact banner"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-80 w-full bg-gradient-to-r from-orange-200 via-orange-100 to-white" />
            )}
          </div>
        </div>
      </div>

      <div className="container pb-12">
        <div className="mx-auto max-w-3xl">
          <ContactForm note={page.form_note} />
        </div>
      </div>

      {/* Google Map - Full width */}
      {page.map_embed_url ? (
        <div className="w-full">
          <iframe
            src={page.map_embed_url}
            className="h-96 w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="container pb-12">
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Chưa thiết lập bản đồ. Vui lòng cập nhật trong trang cài đặt liên
            hệ.
          </div>
        </div>
      )}
    </div>
  );
}
