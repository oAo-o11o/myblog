import fs from 'fs'
import path from 'path'

export const TOPICS_META_PATH = path.join(process.cwd(), 'content', 'topics.json')

export type TopicIntros = Record<string, string>

/** 读所有专题引言；文件缺失或坏掉就当没有 */
export function readTopicIntros(): TopicIntros {
  try {
    if (!fs.existsSync(TOPICS_META_PATH)) return {}
    const raw = JSON.parse(fs.readFileSync(TOPICS_META_PATH, 'utf-8'))
    const out: TopicIntros = {}
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'string' && v.trim()) out[k] = v.trim()
    }
    return out
  } catch {
    return {}
  }
}

export function getTopicIntro(name: string): string {
  return readTopicIntros()[name] ?? ''
}
