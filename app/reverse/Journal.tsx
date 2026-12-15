'use client'

import { useState } from 'react'
import Link from 'next/link'

interface RecordItem {
  href: string
  date: string
  topics: string[]
  short: boolean
  title: string
  excerpt: string
  mediaCount: number
}

export default function Journal({ records }: { records: RecordItem[] }) {
  const [topic, setTopic] = useState<string | null>(null)
  const [oldestFirst, setOldestFirst] = useState(false)
  const topics = Array.from(new Set(records.flatMap((item) => item.topics)))
  const selected = records.filter((item) => !topic || item.topics.includes(topic))
  if (oldestFirst) selected.reverse()

  return (
    <section aria-label="学习记录列表">
      <div className="flex flex-wrap items-baseline justify-between gap-5 pb-4 border-b border-line/60">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-3">
          {topics.length > 0 && [null, ...topics].map((name) => (
            <button key={name === null ? 'all' : 'topic-' + name} type="button"
              className="filter-term [overflow-wrap:anywhere]" data-active={topic === name}
              aria-pressed={topic === name} onClick={() => setTopic(name)}>
              {name ?? '全部'}
            </button>
          ))}
          <span className="type-count" aria-live="polite">{selected.length} 条记录</span>
        </div>
        {selected.length > 1 && (
          <button type="button" className="filter-term" onClick={() => setOldestFirst(!oldestFirst)}>
            {oldestFirst ? '看最新 ↓' : '从头读 ↑'}
          </button>
        )}
      </div>

      <ol className="divide-y divide-line/50">
        {selected.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="group grid sm:grid-cols-[7rem_minmax(0,1fr)] gap-3 sm:gap-8 items-baseline py-8">
              <time className="type-count" dateTime={item.date}>{item.date}</time>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <div className="meta-line mb-2">
                  <span className={item.short ? 'kind-mark thought' : 'kind-mark article'}>
                    {item.short ? '随记' : '实验记录'}
                  </span>
                  {item.topics.map((name) => <span key={name}>#{name}</span>)}
                  {item.mediaCount > 0 && <span>附件 {item.mediaCount}</span>}
                </div>
                <h2 className={`${item.short ? 'body-text line-clamp-3' : 'type-title'} group-hover:text-accent`}>
                  {item.title || '查看记录'}
                </h2>
                {item.excerpt && <p className="note mt-2 line-clamp-2">{item.excerpt}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
