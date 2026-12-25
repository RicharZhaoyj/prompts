import Link from 'next/link'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowLeft, TrendingUp, Star, CheckCircle2, Sparkles, Zap } from 'lucide-react'
import { getPromptsByCategory, getCategories, CATEGORIES, getTrendingPrompts } from '@/lib/prompts'
import { StructuredData } from '@/app/components/structured-data'

type Props = { params: Promise<{ slug: string }> }

// 场景说明：仅提供操作建议，不使用未经证实的案例和效果数字。
const CATEGORY_SEO: Record<string, {
  title: string; description: string; keywords: string; ogTitle: string; ogDesc: string;
  introTitle: string; introH2: string; introPara: string[];
  tipsTitle: string; tips: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
  useCases: { name: string; desc: string; example: string }[];
}> = {}
const topics = [
  ['writing', '写作', '给出主题、受众和可靠素材，再确定篇幅和语气。'],
  ['coding', '编程', '注明语言、输入输出和约束，并独立执行测试与安全检查。'],
  ['image', '图像生成', '描述主体、构图和风格，按图像工具支持的参数调整。'],
  ['marketing', '营销', '提供真实产品信息和受众，不编造评价、销量或效果。'],
  ['business', '商业', '把已确认数据、假设和待核实信息分开整理。'],
  ['education', '教育', '明确学习目标，先独立尝试，再使用提示词获得解释。'],
  ['creative', '创意', '明确主题和表达形式，检查素材使用权限。'],
  ['career', '职场', '用真实工作记录生成周报或行动清单，不虚构成绩。'],
]
for (const [key, name, guidance] of topics) {
  const title = `${name}AI提示词模板 | PromptMarket`
  const description = `按${name}场景浏览提示词模板；免费条目可直接复制，其他条目以详情页为准。`
  CATEGORY_SEO[key] = {
    title, description, keywords: `${name}提示词, AI${name}, Prompt模板`, ogTitle: title, ogDesc: description,
    introTitle: `${name}提示词模板库`, introH2: '使用提示词前先准备任务信息', introPara: [guidance, '模型输出可能有误，使用前请核查。'],
    tipsTitle: '使用建议', tips: [{ title: '说明需求', desc: guidance }, { title: '验证输出', desc: '检查事实、格式和缺失信息，必要时调整提示词。' }],
    faqs: [{ q: '如何使用模板？', a: '打开详情页，免费模板可复制使用。根据实际需求替换信息，人工核查输出。' }],
    useCases: [],
  }
}
// 根据分类名获取CATEGORY_SEO的key
function getSeoKey(categoryName: string): string | null {
  const map: Record<string, string> = {
    '写作': 'writing',
    '编程': 'coding',
    '图像生成': 'image',
    '营销': 'marketing',
    '商业': 'business',
    '教育': 'education',
    '创意': 'creative',
    '职场': 'career',
  }
  return map[categoryName] || null
}

export async function generateStaticParams() {
  const cats = await getCategories()
  return cats.map((c) => ({ slug: c.name }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cats = await getCategories()
  const slug = (await params).slug
  const cat = cats.find((c) => c.name === decodeURIComponent(slug))
  if (!cat) return {}

  const seoKey = getSeoKey(cat.name)
  const seo = seoKey ? CATEGORY_SEO[seoKey] : null

  return {
    title: seo?.title || `${cat.name}AI提示词 - PromptMarket`,
    description: seo?.description || `精选${cat.prompt_count}+${cat.name}类AI提示词模板，覆盖ChatGPT、Midjourney、Claude等工具场景，一键复制即用。`,
    keywords: seo?.keywords || `${cat.name}提示词, AI${cat.name}, ${cat.name}Prompt, ${cat.name}模板`,
    alternates: {
      canonical: `https://prompts.link.cn/category/${encodeURIComponent(cat.name)}`,
    },
    openGraph: {
      title: seo?.ogTitle || `${cat.name}类AI提示词模板库 | PromptMarket`,
      description: seo?.ogDesc || `${cat.prompt_count}+精选${cat.name}提示词，复制即用！`,
      type: 'website',
      url: `https://prompts.link.cn/category/${encodeURIComponent(cat.name)}`,
      locale: 'zh_CN',
      siteName: 'PromptMarket - AI提示词免费库',
      images: [{ url: 'https://prompts.link.cn/og-image.png', width: 1200, height: 630, alt: `${cat.name}AI提示词` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo?.ogTitle || `${cat.name}类AI提示词模板库`,
      description: seo?.ogDesc || `${cat.prompt_count}+精选${cat.name}提示词`,
      images: ['https://prompts.link.cn/og-image.png'],
    },
  }
}

export default async function CategoryPage({ params }: Props) {
  const cats = await getCategories()
  const categoryName = decodeURIComponent((await params).slug)
  const cat = cats.find((c) => c.name === categoryName)
  if (!cat) notFound()

  const seoKey = getSeoKey(categoryName)
  const seo = seoKey ? CATEGORY_SEO[seoKey] : null
  const prompts = await getPromptsByCategory(categoryName)
  const trending = await getTrendingPrompts(6)
  const allCats = await getCategories()

  // CollectionPage + FAQPage Schema
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: seo?.title || `${categoryName}AI提示词`,
    description: seo?.description || `${categoryName}类提示词模板集合`,
    url: `https://prompts.link.cn/category/${encodeURIComponent(categoryName)}`,
    numberOfItems: prompts.length,
  }

  const faqSchema = seo && seo.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: seo.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  } : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
      <StructuredData type="collection" data={collectionSchema as any} />
      {faqSchema && <StructuredData type="faq" data={faqSchema as any} />}

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <nav className="flex items-center text-sm text-gray-500 flex-wrap gap-x-2 gap-y-1">
          <Link href="/" className="hover:text-purple-600 transition">首页</Link>
          <span>/</span>
          <Link href="/prompts" className="hover:text-purple-600 transition">全部提示词</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{cat.emoji} {cat.name}</span>
        </nav>
      </div>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-start">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 text-purple-700 px-4 py-1.5 text-sm font-medium mb-4">
              {cat.emoji} {cat.name}类 · 共 {prompts.length} 条精选提示词
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
              {seo?.introTitle || `${cat.name}AI提示词精选模板库`}
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl">
              {seo?.description?.slice(0, 120) || `${prompts.length}条${cat.name}场景AI提示词，覆盖ChatGPT、Claude、Midjourney等工具，按详情页使用。`}
            </p>
            {/* CTA Bar */}
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#list" className="inline-flex items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 font-semibold shadow-lg shadow-purple-200 transition">
                <Zap className="w-5 h-5" /> 立即浏览模板
              </a>
              <Link href="/submit" className="inline-flex items-center gap-2 rounded-xl bg-white border border-gray-200 hover:border-purple-300 hover:bg-purple-50 text-gray-800 px-6 py-3 font-semibold transition">
                <Sparkles className="w-5 h-5 text-purple-500" /> 提交我的{cat.name}提示词
              </Link>
            </div>
            {/* Stats */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl">
              <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
                <div className="text-2xl md:text-3xl font-black text-purple-600">{prompts.length}</div>
                <div className="text-sm text-gray-500 mt-1">精选模板</div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
                <div className="text-2xl md:text-3xl font-black text-purple-600">{prompts.filter(p => p.price === 0).length}</div>
                <div className="text-sm text-gray-500 mt-1">免费模板</div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
                <div className="text-2xl md:text-3xl font-black text-purple-600">1点击</div>
                <div className="text-sm text-gray-500 mt-1">复制即用</div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
                <div className="text-2xl md:text-3xl font-black text-purple-600">按场景</div>
                <div className="text-sm text-gray-500 mt-1">查看适用说明</div>
              </div>
            </div>
          </div>

          {/* Quick Nav: 其他分类跳转 */}
          <aside className="w-full md:w-64 shrink-0">
            <div className="sticky top-6 rounded-2xl bg-white border border-gray-100 shadow-sm p-5">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">浏览其他分类</h3>
              <div className="flex flex-col gap-1.5">
                {allCats.map((c) => (
                  <Link
                    key={c.id}
                    href={`/category/${encodeURIComponent(c.name)}`}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                      c.name === categoryName
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span>{c.emoji} {c.name}</span>
                    <span className="text-xs text-gray-400">{c.prompt_count}</span>
                  </Link>
                ))}
                <Link
                  href="/skills"
                  className="mt-2 flex items-center justify-between rounded-lg px-3 py-2 text-sm bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 hover:from-purple-100 hover:to-pink-100 transition font-medium"
                >
                  <span>🤖 AI技能专区</span>
                  <span className="text-xs">NEW</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* SEO长文内容（核心：避免和其他分类重复） */}
      {seo && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <article className="lg:col-span-2 prose prose-purple max-w-none bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                {seo.introH2}
              </h2>
              {seo.introPara.map((p, i) => (
                <p key={i} className="text-gray-700 leading-8 mb-4 text-base md:text-[17px]">{p}</p>
              ))}

              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mt-10 mb-5 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-purple-500" /> {seo.tipsTitle}
              </h3>
              <div className="space-y-3 not-prose">
                {seo.tips.map((t, i) => (
                  <div key={i} className="flex gap-3 rounded-xl p-4 bg-gradient-to-r from-purple-50/60 to-white border border-purple-100">
                    <div className="shrink-0 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm">
                      {i + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{t.title}</div>
                      <div className="text-sm text-gray-600 mt-1 leading-6">{t.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mt-10 mb-5 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-purple-500" /> 实战案例 & 效果
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 not-prose">
                {seo.useCases.map((u, i) => (
                  <div key={i} className="rounded-xl border border-gray-200 bg-white p-4 hover:shadow-md hover:border-purple-200 transition">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      <div className="font-semibold text-gray-900 text-sm">{u.name}</div>
                    </div>
                    <p className="text-sm text-gray-600 mb-2 leading-6">{u.desc}</p>
                    <p className="text-xs text-purple-600 font-medium bg-purple-50 rounded-md px-2 py-1 inline-block">
                      💡 {u.example}
                    </p>
                  </div>
                ))}
              </div>

              {seo.faqs && seo.faqs.length > 0 && (
                <>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mt-10 mb-5 flex items-center gap-2">
                    <Star className="w-6 h-6 text-purple-500" /> 常见问题 FAQ
                  </h3>
                  <div className="space-y-3 not-prose">
                    {seo.faqs.map((f, i) => (
                      <details key={i} className="group rounded-xl border border-gray-200 bg-white p-5 open:bg-purple-50/30 open:border-purple-200 transition">
                        <summary className="cursor-pointer font-semibold text-gray-900 list-none flex items-center justify-between gap-3">
                          <span>Q{i + 1}. {f.q}</span>
                          <span className="text-purple-500 group-open:rotate-45 transition-transform text-xl leading-none">+</span>
                        </summary>
                        <p className="mt-3 text-gray-700 leading-7 text-[15px]">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </>
              )}
            </article>

            {/* 侧栏：场景推荐+CTA */}
            <aside className="space-y-6">
              <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5">
                <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-orange-500" /> 全站场景推荐
                </h3>
                <div className="space-y-3">
                  {trending.map((p, i) => (
                    <Link
                      key={p.id}
                      href={`/prompt/${p.id}`}
                      className="flex items-start gap-3 rounded-lg p-2 hover:bg-purple-50 transition group"
                    >
                      <div className={`shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-sm font-bold ${
                        i < 3 ? 'bg-gradient-to-br from-orange-400 to-pink-500 text-white' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {i + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-900 group-hover:text-purple-700 line-clamp-2">
                          {p.title.replace(/\[(Trae Skill|.*?)\]\s*/g, '')}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {p.category}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-700 p-6 text-white">
                <div className="text-lg font-bold mb-2">找不到合适的提示词？</div>
                <p className="text-sm text-purple-200 mb-4 leading-6">
                  也可以浏览相关教程，按实际需求调整提示词。
                </p>
                <div className="flex flex-col gap-2">
                  <Link href="/submit" className="bg-white text-purple-700 hover:bg-purple-50 rounded-lg px-4 py-2.5 text-sm font-semibold text-center transition">
                    ✍️ 提交我自己的
                  </Link>
                  <Link href="/blog" className="border border-white/30 text-white hover:bg-white/10 rounded-lg px-4 py-2.5 text-sm font-medium text-center transition">
                    📚 看提示词教程
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Prompt列表 */}
      <section id="list" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{cat.emoji} {cat.name}提示词模板</h2>
            <p className="text-gray-500 mt-1">共 {prompts.length} 条 · 按详情页使用</p>
          </div>
          <Link
            href="/prompts"
            className="inline-flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> 查看全部分类
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {prompts.map((p) => (
            <Link
              key={p.id}
              href={`/prompt/${p.id}`}
              className="group rounded-2xl bg-white border border-gray-100 p-5 hover:shadow-xl hover:-translate-y-1 hover:border-purple-200 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-purple-50 text-purple-700">
                  {p.type === 'skill' ? '🤖 AI技能' : p.category}
                </span>

              </div>
              <h3 className="font-bold text-gray-900 group-hover:text-purple-700 transition mb-2 line-clamp-2 leading-snug">
                {p.title}
              </h3>
              <p className="text-sm text-gray-500 line-clamp-3 leading-6 mb-4">{p.description}</p>
              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <span className="text-xs text-gray-400">{p.price === 0 ? '免费内容' : '暂不开放购买'}</span>
                <span className="text-xs font-semibold text-purple-600 group-hover:translate-x-1 transition-transform">
                  查看详情 →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
