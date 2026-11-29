import SeoLanding from "../_seo/SeoLanding";
import { pages } from "../_seo/data";

const page = pages["mess-near-begum-rokeya-university"];

export const metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.path },
  openGraph: { title: page.title, description: page.description, url: page.path, siteName: "মেস খুঁজি | Mess Khuji", locale: "bn_BD", type: "website", images: ["/logo.png"] }
};

export default function Page() {
  return <SeoLanding page={page} />;
}
