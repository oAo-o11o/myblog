// 无文件系统依赖，后台编辑器和前台均可使用。
export const REVERSE_TOPIC = '逆向学习'

export function isReverseEntry(entry: { topics: string[] }) {
  return entry.topics?.includes(REVERSE_TOPIC) && !entry.topics.includes('生活')
}

export function reverseHref(entry: { kind: string; slug: string }) {
  return `/${entry.kind === 'thought' ? 'notes' : 'blog'}/${entry.slug}`
}
