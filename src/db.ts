import Dexie, { type Table } from "dexie"

export type PromptCard = {
  id?: number
  title: string
  content: string
  tags: string[]
  previewImage?: Blob
  createdAt: number
}

export class AIBotDB extends Dexie {
  prompts!: Table<PromptCard, number>

  constructor() {
    super("aibot-db")

    this.version(1).stores({
      prompts: "++id, createdAt, title, *tags",
    })
  }
}

export const db = new AIBotDB()

export async function getAllPrompts() {
  return await db.prompts.orderBy("createdAt").reverse().toArray()
}

export async function addPrompt(data: Omit<PromptCard, "id">) {
  return await db.prompts.add(data)
}

export async function updatePrompt(id: number, patch: Partial<PromptCard>) {
  return await db.prompts.update(id, patch)
}

export async function deletePrompt(id: number) {
  return await db.prompts.delete(id)
}

export async function getAllTags() {
  const all = await db.prompts.toArray()
  const set = new Set<string>()
  for (const p of all) for (const t of p.tags) if (t.trim()) set.add(t.trim())
  return Array.from(set).sort((a, b) => a.localeCompare(b, "zh-Hans-CN"))
}

