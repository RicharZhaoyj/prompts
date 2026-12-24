import { Metadata } from 'next'
import SubmitClient from './submit-client'

export const metadata: Metadata = {
  title: '提交AI提示词/技能 - PromptMarket | 草稿预览',
  description: '提交您的AI提示词或AI技能到PromptMarket，仅作本地草稿准备，不会提交或承诺收益。支持ChatGPT提示词、TRAE技能、Claude Code技能、Cursor技能等。',
  keywords: '提交提示词,提交AI技能,TRAE技能上传,Claude技能,AI创作者,SKILL.md',
  openGraph: {
    title: '提交AI提示词/技能 - PromptMarket',
    description: '提交您的AI提示词或AI技能(SKILL.md)，仅作本地草稿准备。',
    type: 'website',
    url: 'https://prompts.link.cn/submit',
    siteName: 'PromptMarket',
  },
  alternates: {
    canonical: 'https://prompts.link.cn/submit',
  },
}

export default function SubmitPage() {
  return <SubmitClient />
}