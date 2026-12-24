import Link from 'next/link'

export default function ProfilePage() {
  return <div className="container mx-auto px-4 py-12">
    <h1 className="text-2xl font-bold mb-3">个人中心</h1>
    <p className="text-muted-foreground mb-6">此页暂不提供已验证的个人创作统计。可继续浏览提示词或查看已有账户记录。</p>
    <div className="flex gap-4">
      <Link href="/prompts" className="px-4 py-2 border rounded-md">浏览模板</Link>
      <Link href="/dashboard" className="px-4 py-2 border rounded-md">查看账户记录</Link>
    </div>
  </div>
}
