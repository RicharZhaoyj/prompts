import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  if (process.env.NEXT_PUBLIC_PROMPTS_PREVIEW_ONLY === "1") return { rules: { userAgent: "*", disallow: "/" } }
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/dashboard/', '/api/'],
    },
    sitemap: 'https://prompts.link.cn/sitemap.xml',
  }
}
