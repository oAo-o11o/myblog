import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'
import { revalidatePath } from 'next/cache'
import fs from 'fs'
import path from 'path'
import { readTopicIntros, TOPICS_META_PATH } from '@/lib/topics'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'change-this-secret-in-production'
)

async function verifyAdmin(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  if (!token) return false
  try {
    await jwtVerify(token, SECRET)
    return true
  } catch {
    return false
  }
}

/** PUT /api/topics/intro — 保存某个题目的引言（传空字符串＝清空） */
export async function PUT(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ error: '未授权' }, { status: 401 })
  }

  const { name, intro } = (await req.json()) as { name?: string; intro?: string }
  if (!name || !name.trim()) {
    return NextResponse.json({ error: '缺少题目名' }, { status: 400 })
  }

  const all = readTopicIntros()
  const key = name.trim()
  const text = (intro ?? '').trim()

  if (text) all[key] = text
  else delete all[key]

  const dir = path.dirname(TOPICS_META_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(TOPICS_META_PATH, JSON.stringify(all, null, 2) + '\n', 'utf-8')

  revalidatePath('/topics')
  revalidatePath(`/topics/${encodeURIComponent(key)}`)

  return NextResponse.json({ ok: true, intro: text })
}

/** GET /api/topics/intro — 后台读取全部引言 */
export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ error: '未授权' }, { status: 401 })
  }
  return NextResponse.json(readTopicIntros())
}
