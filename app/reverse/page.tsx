import Link from 'next/link'
import { getReverseEntries } from '@/lib/mdx'
import { REVERSE_TOPIC, reverseHref } from '@/lib/reverse'
import { readSite } from '@/lib/site'
import { getTopicIntro } from '@/lib/topics'
import Journal from './Journal'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  const base = readSite().url || 'http://localhost:3000'
  return {
    title: REVERSE_TOPIC,
    description: '从 C 指针到 Windows x64 汇编，记下调试时遇到的问题和实验过程。',
    alternates: { canonical: `${base}/reverse/`, types: { 'application/rss+xml': `${base}/feed.xml` } },
  }
}

export default function ReversePage() {
  const intro = getTopicIntro(REVERSE_TOPIC)
  const records = getReverseEntries().map((entry) => ({
    href: reverseHref(entry),
    date: entry.date,
    topics: entry.topics.filter((topic) => topic !== REVERSE_TOPIC),
    short: entry.kind === 'thought',
    title: entry.kind === 'thought' ? entry.body.slice(0, 160) : entry.title,
    excerpt: entry.kind === 'article' ? entry.excerpt : '',
    mediaCount: entry.media.length,
  }))

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-6 pt-32 pb-24">
      <header className="mb-16">
        <div className="label-rule mb-7">学习记录 <em>reverse engineering</em></div>
        <h1 className="type-display-2">{REVERSE_TOPIC}</h1>
        <p className="epigraph mt-6 whitespace-pre-wrap">
          {intro || '我想从一行 C 代码开始，看看它编译成了什么。调试时遇到看不懂的地方，就先记在这里，等下次再回来。'}
        </p>
      </header>

      {records.length ? <Journal records={records} /> : (
        <section className="border-t border-line/60 pt-8">
          <h2 className="label-rule mb-6">想先弄清的问题</h2>
          <p className="type-title">指针加一，地址到底变了多少？</p>
          <p className="note mt-3">
            我想分别用 char 数组、int 数组和结构体数组试一遍，在调试器里对比 p 和 p + 1 的地址。
          </p>
          <p className="note mt-8">还没有公开的实验记录。</p>
        </section>
      )}

      <div className="mt-20 pt-8 border-t border-line/60">
        <Link href="/" className="type-count hover:text-accent">← 回首页</Link>
      </div>
    </div>
  )
}
