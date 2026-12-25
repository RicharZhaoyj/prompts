import Link from 'next/link'
import { Search, Filter, Star } from 'lucide-react'
import { getPrompts, getCategories } from '@/lib/prompts'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI提示词库：ChatGPT、Midjourney、Claude模板',
  description: '浏览可直接复制的AI提示词库，覆盖ChatGPT、Claude、Midjourney、编程、写作、营销和图像生成，按场景筛选免费与付费Prompt模板。',
  keywords: 'AI提示词库, ChatGPT提示词, Midjourney提示词, Claude提示词, 提示词模板, 免费Prompt',
  alternates: {
    canonical: 'https://prompts.link.cn/prompts',
  },
  openGraph: {
    title: 'AI提示词库：ChatGPT、Midjourney、Claude模板',
    description: '按写作、编程、营销和图像生成场景浏览可复制的免费与付费Prompt模板。',
    url: 'https://prompts.link.cn/prompts',
    type: 'website',
  },
}

export default async function PromptsPage({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string; search?: string; q?: string; price?: string; sort?: string }>
}) {
  const filters = await searchParams
  const category = filters?.category
  const search = filters?.search ?? filters?.q
  const price = filters?.price ?? ''
  const sort = filters?.sort ?? ''
  const [allPrompts, categories] = await Promise.all([getPrompts(category, search), getCategories()])
  const prompts = allPrompts.filter((p) =>
    price === 'free' ? p.price === 0 :
    price === 'under10' ? p.price > 0 && p.price < 10 :
    price === '10to50' ? p.price >= 10 && p.price <= 50 :
    price === 'over50' ? p.price > 50 : true
  )
  if (sort === 'latest') prompts.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  if (sort === 'priceasc') prompts.sort((a, b) => a.price - b.price)
  if (sort === 'pricedesc') prompts.sort((a, b) => b.price - a.price)

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-muted/50 py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-4">浏览AI提示词</h1>
          <p className="text-muted-foreground">
            发现精选高质量提示词，适用于ChatGPT、Midjourney、Claude等主流AI工具
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <form action="/prompts" method="get" className="bg-background border rounded-lg p-6 lg:sticky lg:top-4">
              <div className="mb-6">
                <label htmlFor="prompt-search" className="text-sm font-medium mb-2 block">搜索</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    id="prompt-search"
                    name="search"
                    defaultValue={search || ""}
                    placeholder="搜索提示词..."
                    className="w-full pl-10 pr-4 py-2 border rounded-md text-sm"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="prompt-category" className="text-sm font-medium mb-2 block">分类</label>
                <select id="prompt-category" name="category" defaultValue={category || ""} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                  <option value="">全部分类</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="mb-6">
                <label htmlFor="prompt-price" className="text-sm font-medium mb-2 block">价格范围</label>
                <select id="prompt-price" name="price" defaultValue={price} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                  <option value="">不限</option>
                  <option value="free">免费</option>
                  <option value="under10">$10 以下（付费）</option>
                  <option value="10to50">$10 - $50</option>
                  <option value="over50">$50 以上</option>
                </select>
              </div>
              <div className="mb-6">
                <label htmlFor="prompt-sort" className="text-sm font-medium mb-2 block">排序</label>
                <select id="prompt-sort" name="sort" defaultValue={sort} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                  <option value="">默认</option>
                  <option value="latest">最新</option>
                  <option value="priceasc">价格：低到高</option>
                  <option value="pricedesc">价格：高到低</option>
                </select>
              </div>
              <button type="submit" className="w-full py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">应用筛选</button>
              <Link href="/prompts" className="block text-center text-sm mt-3 text-muted-foreground underline">清除筛选</Link>
            </form>

            {/* 姊妹站点联动卡片 */}
            <div className="mt-8 space-y-3">
              <h3 className="text-sm font-semibold mb-3">🔗 更多AI资源</h3>
              <a
                href="https://tools.link.cn"
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 bg-blue-50 border border-blue-100 rounded-lg hover:border-blue-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">🛠️</span>
                  <span className="font-semibold text-gray-900 text-sm group-hover:text-blue-700">AI工具推荐</span>
                </div>
                <p className="text-xs text-gray-600">精选有评测的AI工具</p>
                <span className="mt-2 text-xs text-blue-600 font-medium">访问 tools.link.cn ↗</span>
              </a>

              <a
                href="https://ai.link.cn"
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 bg-purple-50 border border-purple-100 rounded-lg hover:border-purple-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">📰</span>
                  <span className="font-semibold text-gray-900 text-sm group-hover:text-purple-700">AI热点资讯</span>
                </div>
                <p className="text-xs text-gray-600">了解最新行业动态</p>
                <span className="mt-2 text-xs text-purple-600 font-medium">访问 ai.link.cn ↗</span>
              </a>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground mb-6">显示 {prompts.length} 个结果</p>

            {/* Prompts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {prompts.map((prompt) => (
                <Link
                  key={prompt.id}
                  href={`/prompt/${prompt.id}`}
                  className="bg-background border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="relative h-48">
                    <img
                      src={prompt.image_url}
                      alt={prompt.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 bg-background/90 backdrop-blur-sm rounded-full text-xs font-medium">
                      {prompt.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold mb-2">{prompt.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {prompt.description}
                    </p>
                    <div className="flex items-center justify-between">
                      {prompt.price > 0 ? (
                        <div>
                          <span className="text-lg font-bold">${prompt.price} · 暂不开放</span>
                        </div>
                      ) : (
                        <span className="text-sm font-medium text-green-700 dark:text-green-400">查看免费提示词</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {prompts.length === 0 && <p className="text-center py-12 text-muted-foreground">没有匹配的模板，请调整筛选条件。</p>}
          </main>
        </div>
      </div>
    </div>
  )
}
