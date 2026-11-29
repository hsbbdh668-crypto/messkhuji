import Link from "next/link";
import { pages } from "./data";

export default function SeoLanding({ page }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", name: page.title, description: page.description, url: `https://messkhujii.vercel.app${page.path}`, inLanguage: "bn-BD", isPartOf: { "@type": "WebSite", name: "মেস খুঁজি | Mess Khuji", url: "https://messkhujii.vercel.app/" } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "মেস খুঁজি", item: "https://messkhujii.vercel.app/" },
        { "@type": "ListItem", position: 2, name: page.title, item: `https://messkhujii.vercel.app${page.path}` }
      ] },
      { "@type": "FAQPage", mainEntity: page.faqs.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })) }
    ]
  };
  return (
    <main className="seoPage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="brand">
        <Link href="/" aria-label="মেস খুঁজি হোম"><img src="/logo.png" alt="মেস খুঁজি লোগো" width="44" height="44" /></Link>
        <strong className="brandText bn">মেস খুঁজি</strong>
      </header>
      <nav className="breadcrumb"><Link href="/">হোম</Link> / {page.title}</nav>
      <h1>{page.h1}</h1>
      <p>{page.intro}</p>
      <div className="ctaBox">
        <strong>এখনই খালি সিট দেখুন</strong>
        <p>এলাকা ও বাজেট অনুযায়ী মেসের খালি সিট খুঁজুন মোট মাসিক খরচসহ।</p>
        <p><Link href="/">সব খালি সিট দেখুন →</Link></p>
      </div>
      {page.sections.map((section) => (
        <section key={section.h2}>
          <h2>{section.h2}</h2>
          <p>{section.body}</p>
        </section>
      ))}
      <h2>সাধারণ প্রশ্ন</h2>
      {page.faqs.map((faq) => (
        <details key={faq.q}><summary>{faq.q}</summary><p>{faq.a}</p></details>
      ))}
      <h2>আরও দেখুন</h2>
      <nav className="seoLinks">
        {page.related.map((path) => {
          const rel = Object.values(pages).find((item) => item.path === path);
          return rel ? <Link key={path} href={path}>{rel.title}</Link> : null;
        })}
        <Link href="/">মেস খুঁজি হোম</Link>
      </nav>
      <footer><p>মেস খুঁজি — রংপুরে মেসের সিট, লিস্টিং আর হিসাব একসাথে।</p></footer>
    </main>
  );
}
