import "./globals.css";
// import Navbar from "@/components/Navbar";
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from "@vercel/speed-insights/next"
// export const metadata = {
//   title: "AutoTech & Security Solutions",
//   description: "Automobile electronics repair, money counting machine service, and CCTV installation",
//   icons: {
//     icon: "/favicon.png",
//     shortcut: "/favicon.png",
//     apple: "/favicon.png",
//   },
// };

export const metadata = {
  metadataBase: new URL("https://laxmiautomachine111.vercel.app"),

  title: {
    default: "Laxmi Auto Machine | Laxmi Automachine Trades | Repair, Service & Sell",
    template: "%s | Laxmi Auto Machine",
  },

  description:
    "Laxmi Auto Machine provides money counting machine repair, automobile electronics services, CCTV installation, printer repair and technical solutions.",

  keywords: [
    "Laxmi Automachine Trades",
    "Laxmi Auto Machine",
    "Money Counting Machine Repair",
    "Money Counting Machine Service",
    "CCTV Installation",
    "Automobile Electronics Repair",
    "Printer Repair",
    "Machine Service Nepal",
  ],

  applicationName: "Laxmi Auto Machine",

  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },

  openGraph: {
    title: "Laxmi Auto Machine | Repair, Service & Sell",
    description:
      "Professional machine repair, servicing and technical solutions.",
    url: "https://laxmiautomachine111.vercel.app",
    siteName: "Laxmi Auto Machine",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0f172a",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-dvh flex flex-col overflow-x-hidden antialiased">
        <Navbar />

        <main className="grow">
          {children}
          <Analytics />
          <SpeedInsights />
        </main>
        {/* <footer className="bg-slate-900 text-slate-400 text-center py-6 text-sm mt-12">
          © {new Date().getFullYear()} AutoTech & Security Solutions. All rights reserved.
        </footer> */}
        <Footer />

      </body>
    </html>
  );
}