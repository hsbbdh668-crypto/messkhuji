import { seoPaths } from "./_seo/data";

export default function sitemap() {
  const base = "https://messkhujii.vercel.app";
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    ...seoPaths.map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly", priority: 0.8 }))
  ];
}
