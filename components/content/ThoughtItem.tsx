import Link from 'next/link'
import MediaStrip from '@/components/content/MediaStrip'

/** 列表里最多显示这么多字，超出的进详情页看 */
const LIMIT = 140

interface Props {
  slug: string
  date: string
  topics: string[]
  body: string
  media: string[]
}

export default function ThoughtItem({ slug, date, topics, body, media }: Props) {
  const text = body.trim()
  const isLong = text.length > LIMIT

  // 截断时避免把最后一个词切成半截
  const shown = isLong ? text.slice(0, LIMIT).replace(/\s+\S*$/, '') + '…' : text

  return (
    <article className="thought-rail">
      <div className="meta-line mb-3">
        <time>{date}</time>
        {topics.length > 0 && <span className="sep">·</span>}
        {topics.map((topic) => (
          <Link
            key={topic}
            href={`/topics/${encodeURIComponent(topic)}`}
            className="term"
          >
            {topic}
          </Link>
        ))}
      </div>

      <p className="body-text whitespace-pre-wrap">{shown}</p>

      {isLong && (
        <div className="mt-3">
          <Link
            href={`/notes/${slug}`}
            className="type-count hover:text-accent transition-colors"
          >
            读全文（{text.length} 字）→
          </Link>
        </div>
      )}

      <MediaStrip media={media} />
    </article>
  )
}
