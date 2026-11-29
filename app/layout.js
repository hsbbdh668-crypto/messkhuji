import "./globals.css";
import { Baloo_Da_2, Fredoka } from "next/font/google";

const banglaLogoFont = Baloo_Da_2({ subsets: ["bengali"], weight: ["700", "800"], variable: "--font-bangla-logo", display: "swap" });
const englishLogoFont = Fredoka({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-english-logo", display: "swap" });

export const metadata = {
  metadataBase: new URL("https://messkhuji.vercel.app"),
  title: {
    default: "মেস খুঁজি | রংপুরে মেসের সিট, ছাত্র মেস ও মেস হিসাব",
    template: "%s | মেস খুঁজি"
  },
  description: "রংপুরে মেসের খালি সিট খুঁজুন — লালবাগ, ধাপ, মেডিকেল মোড়, শাপলা চত্বরসহ সব এলাকায় ছাত্র মেস, ছাত্রীনিবাস ও সিঙ্গেল রুম। ভাড়া, খাবার ও বিল মিলিয়ে মোট মাসিক খরচ, যাচাই ব্যাজ ও রিভিউ দেখুন। মেসের হিসাবও এখানেই।",
  keywords: ["রংপুর মেস", "মেস সিট খালি", "রংপুরে মেস", "ছাত্র মেস রংপুর", "ছাত্রীনিবাস রংপুর", "ছাত্রাবাস রংপুর", "মেস ভাড়া রংপুর", "সিঙ্গেল রুম রংপুর", "মেসের সিট", "মিল খরচ", "Rangpur mess", "mess seat Rangpur", "student hostel Rangpur", "sit khali Rangpur", "rangpur mess seat khali", "Mess Khuji", "মেস খুঁজি"],
  alternates: { canonical: "/" },
  openGraph: {
    title: "মেস খুঁজি | রংপুরে মেসের সিট, ছাত্র মেস ও মেস হিসাব",
    description: "রংপুরে মেসের খালি সিট খুঁজুন মোট মাসিক খরচসহ। মেস লিস্টিং ও মেসের হিসাব একসাথে।",
    url: "https://messkhuji.vercel.app/",
    siteName: "মেস খুঁজি | Mess Khuji",
    locale: "bn_BD",
    type: "website",
    images: ["/logo.png"]
  },
  twitter: { card: "summary", title: "মেস খুঁজি | রংপুরে মেসের সিট", description: "রংপুরে মেসের খালি সিট, মোট খরচ ও মেসের হিসাব এক জায়গায়।", images: ["/logo.png"] },
  robots: { index: true, follow: true },
  category: "student accommodation",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/logo.png", apple: "/logo.png" }
};

export const viewport = { themeColor: "#0d7ea6" };

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body className={`${banglaLogoFont.variable} ${englishLogoFont.variable}`}>{children}</body>
    </html>
  );
}
