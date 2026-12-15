import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPostBySlug, getAllEntries, isLifeEntry } from '@/lib/mdx'
import { isReverseEntry } from '@/lib/reverse'
import MediaStrip from '@/components/content/MediaStrip'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getAllEntries().filter((e) => e.kind === 'thought' && !isLifeEntry(e)).map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const t = getPostBySlug(slug)
  if (!t) return {}
  return {
    title: t.body.trim().slice(0, 24) || '一条想法',
    description: t.body.trim().slice(0, 120),
  }
}

export default async function ThoughtPage({ params }: Props) {
  const { slug } = await params
  const thought = getPostBySlug(slug)

  if (!thought || thought.kind !== 'thought') notFound()

  const reverse = isReverseEntry(thought)
  const formattedDate = new Date(thought.date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-6 pt-32 pb-24">
      <div className="mb-14">
        <Link href={reverse ? '/reverse' : '/notes'} className="type-count hover:text-accent transition-colors">
          ← {reverse ? '回逆向学习' : '回想法'}
        </Link>
      </div>

      <article className="thought-rail">
        <div className="meta-line mb-4">
          <time>{formattedDate}</time>
          {thought.topics.length > 0 && <span className="sep">·</span>}
          {thought.topics.map((topic) => (
            <Link
              key={topic}
              href={`/topics/${encodeURIComponent(topic)}`}
              className="term"
            >
              {topic}
            </Link>
          ))}
        </div>

        <p className="body-text whitespace-pre-wrap [overflow-wrap:anywhere]">{thought.body}</p>

        <MediaStrip media={thought.media} />
      </article>

      <div className="mt-20 pt-8 border-t border-line/60 flex items-center gap-8">
        <Link href={reverse ? '/reverse' : '/notes'} className="type-count hover:text-accent transition-colors">
          ← {reverse ? '回逆向学习' : '回想法'}
        </Link>
        <Link href="/" className="type-count hover:text-accent transition-colors">
          回首页
        </Link>
      </div>
    </div>
  )
}
