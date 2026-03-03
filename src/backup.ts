import { addPrompt, db, getAllPrompts, type PromptCard } from "@/db"

export type PromptBackupItem = {
  title: string
  content: string
  tags: string[]
  previewImageDataUrl?: string
  createdAt: number
}

export type PromptBackupFile = {
  version: string
  exportedAt: number
  items: PromptBackupItem[]
}

const BACKUP_VERSION = "1.0.0"

function formatYYYYMMDD(ts: number) {
  const d = new Date(ts)
  const yyyy = String(d.getFullYear())
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${yyyy}${mm}${dd}`
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("读取图片失败"))
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(blob)
  })
}

function dataUrlToBlob(dataUrl: string) {
  const [meta, base64] = dataUrl.split(",", 2)
  if (!meta || !base64) throw new Error("非法的图片 Data URL")

  const match = /data:(.*?);base64/.exec(meta)
  const mime = match?.[1] ?? "application/octet-stream"

  const binary = atob(base64)
  const len = binary.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

export async function exportPromptsToBackup(): Promise<void> {
  const prompts = await getAllPrompts()

  const items: PromptBackupItem[] = []
  for (const p of prompts) {
    const previewImageDataUrl = p.previewImage
      ? await blobToDataUrl(p.previewImage)
      : undefined

    items.push({
      title: p.title,
      content: p.content,
      tags: p.tags,
      previewImageDataUrl,
      createdAt: p.createdAt,
    })
  }

  const backup: PromptBackupFile = {
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    items,
  }

  const fileName = `aibot-backup-${formatYYYYMMDD(backup.exportedAt)}.json`
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  })

  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function softKey(p: { title: string; createdAt: number }) {
  return `${p.title.trim()}::${p.createdAt}`
}

export async function importPromptsFromBackup(
  file: File,
): Promise<{ added: number; skipped: number }> {
  const text = await file.text()
  const json = JSON.parse(text) as PromptBackupFile

  if (!json || typeof json !== "object") throw new Error("备份文件格式不正确")
  if (!("version" in json) || typeof json.version !== "string") {
    throw new Error("备份文件缺少 version 字段")
  }
  if (!Array.isArray(json.items)) throw new Error("备份文件 items 字段不正确")

  const existing = await getAllPrompts()
  const existingKeys = new Set(existing.map((p) => softKey(p)))

  let added = 0
  let skipped = 0

  // 使用事务保证批量导入过程的一致性
  await db.transaction("rw", db.prompts, async () => {
    for (const it of json.items) {
      if (!it?.title || !it?.content || typeof it.createdAt !== "number") {
        continue
      }
      const key = softKey(it)
      if (existingKeys.has(key)) {
        skipped++
        continue
      }

      const previewImage = it.previewImageDataUrl
        ? dataUrlToBlob(it.previewImageDataUrl)
        : undefined

      const prompt: Omit<PromptCard, "id"> = {
        title: String(it.title),
        content: String(it.content),
        tags: Array.isArray(it.tags) ? it.tags.map(String) : [],
        previewImage,
        createdAt: it.createdAt,
      }

      await addPrompt(prompt)
      existingKeys.add(key)
      added++
    }
  })

  return { added, skipped }
}

