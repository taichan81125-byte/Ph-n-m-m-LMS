import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { getSiteSettings } from "@/lib/site-settings";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: { default: "UEd Learn – Cổng học tập trực tuyến Trường Đại học Giáo dục", template: "%s · UEd Learn" },
  description: "Hệ thống học tập trực tuyến LMS dành cho sinh viên Trường Đại học Giáo dục – Đại học Quốc gia Hà Nội.",
  icons: { icon: "/icon.png", apple: "/images/ued-logo.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#441f86" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
          Bỏ qua tới nội dung chính
        </a>
        <SiteHeader />
        <main id="main" className="animate-page-in mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto grid w-full max-w-[1600px] gap-8 px-4 py-12 sm:px-8 md:grid-cols-3 lg:px-12">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 font-bold text-brand-800">
                <img src="/images/ued-logo.png" alt="Logo Trường Đại học Giáo dục" className="h-9 w-auto object-contain" />
                <span>{settings.siteName}</span>
              </div>
              <p className="text-xs leading-5 text-slate-500">
                Nền tảng quản lý học tập trực tuyến (LMS) phục vụ đào tạo kỹ năng cho sinh viên {settings.institutionName}.
              </p>
            </div>
            <div className="space-y-2 text-xs">
              <p className="font-semibold uppercase tracking-wider text-slate-700">Điều hướng</p>
              <ul className="space-y-1.5 text-slate-600">
                <li>
                  <Link href="/" className="hover:text-brand-700">
                    Trang chủ
                  </Link>
                </li>
                <li>
                  <Link href="/courses" className="hover:text-brand-700">
                    Danh mục khóa học
                  </Link>
                </li>
                <li>
                  <Link href="/learn" className="hover:text-brand-700">
                    Bảng điều khiển học tập
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2 text-xs">
              <p className="font-semibold uppercase tracking-wider text-slate-700">Quy định & Hỗ trợ</p>
              <ul className="space-y-1.5 text-slate-600">
                <li>
                  <Link href="/privacy" className="hover:text-brand-700">
                    Chính sách riêng tư & Dữ liệu học tập
                  </Link>
                </li>
                <li className="text-slate-500">Trường Đại học Giáo dục – ĐHQGHN (UEd)</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
            {settings.footerNote}
          </div>
        </footer>
      </body>
    </html>
  );
}
