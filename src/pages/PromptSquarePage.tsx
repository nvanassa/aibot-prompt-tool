import imageCompression from "browser-image-compression"
import { Copy, Pencil, Plus, Trash2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import {
  addPrompt,
  deletePrompt,
  getAllPrompts,
  type PromptCard,
  updatePrompt,
} from "@/db"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { usePromptFilter } from "@/features/prompts/prompt-filter-context"
import { usePromptRefresh } from "@/features/prompts/prompt-refresh-context"
import { useSearchContext } from "@/layout/search-context"
import { cn } from "@/lib/utils"

function parseTags(tagsText: string) {
  const parts = tagsText
    .split(/[,，\n]/g)
    .map((t) => t.trim())
    .filter(Boolean)
  return Array.from(new Set(parts))
}

async function compressToBlob(file: File) {
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 800,
    useWebWorker: true,
  })
  return compressed instanceof Blob ? compressed : new Blob([compressed])
}

function useObjectUrl(blob?: Blob) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!blob) {
      setUrl(null)
      return
    }
    const u = URL.createObjectURL(blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])

  return url
}

function PromptCardView({
  prompt,
  onEdit,
  onDelete,
}: {
  prompt: PromptCard
  onEdit: () => void
  onDelete: () => void
}) {
  const url = useObjectUrl(prompt.previewImage)

  return (
    <Card className="group relative overflow-hidden rounded-xl border p-0 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md dark:hover:shadow-purple-900/20">
      {url ? (
        <div className="max-h-48 overflow-hidden">
          <img
            src={url}
            alt={prompt.title}
            className="h-48 w-full rounded-t-xl object-cover"
            loading="lazy"
          />
        </div>
      ) : null}

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-base font-semibold leading-6">
              {prompt.title}
            </div>
            <div className="mt-1 flex flex-wrap gap-2">
              {prompt.tags.slice(0, 6).map((t) => (
                <Badge
                  key={t}
                  variant="secondary"
                  className="rounded-full px-3 py-1 text-xs font-medium"
                >
                  {t}
                </Badge>
              ))}
              {prompt.tags.length > 6 ? (
                <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs">
                  +{prompt.tags.length - 6}
                </Badge>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 opacity-0 transition-opacity group-hover:opacity-100"
              onClick={async () => {
                await navigator.clipboard.writeText(prompt.content)
              }}
              title="复制提示词"
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 opacity-0 transition-opacity group-hover:opacity-100"
              onClick={onEdit}
              title="编辑"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 opacity-0 transition-opacity group-hover:opacity-100"
              onClick={onDelete}
              title="删除"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">
          {prompt.content}
        </div>
      </div>
    </Card>
  )
}

export function PromptSquarePage() {
  const promptFilter = usePromptFilter()
  const promptRefresh = usePromptRefresh()
  const { query, setPlaceholder } = useSearchContext()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [prompts, setPrompts] = useState<PromptCard[]>([])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<PromptCard | null>(null)

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [tagsText, setTagsText] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)

  useEffect(() => {
    setPlaceholder("搜索提示词标题、正文或标签…")
  }, [setPlaceholder])

  useEffect(() => {
    let cancelled = false
    async function run() {
      try {
        setLoading(true)
        setError(null)
        const all = await getAllPrompts()
        if (!cancelled) setPrompts(all)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "未知错误")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [promptRefresh.refreshKey])

  const normalizedQuery = query.trim().toLowerCase()

  const filteredPrompts = useMemo(() => {
    return prompts.filter((p) => {
      if (promptFilter.selectedTag !== "全部") {
        if (!p.tags.includes(promptFilter.selectedTag)) return false
      }
      if (!normalizedQuery) return true
      const hay = `${p.title}\n${p.content}\n${p.tags.join(" ")}`
      return hay.toLowerCase().includes(normalizedQuery)
    })
  }, [normalizedQuery, promptFilter.selectedTag, prompts])

  function openCreate() {
    setEditing(null)
    setTitle("")
    setContent("")
    setTagsText("")
    setImageFile(null)
    setDialogOpen(true)
  }

  function openEdit(p: PromptCard) {
    setEditing(p)
    setTitle(p.title)
    setContent(p.content)
    setTagsText(p.tags.join(", "))
    setImageFile(null)
    setDialogOpen(true)
  }

  async function onSubmit() {
    const tags = parseTags(tagsText)
    if (!title.trim() || !content.trim()) return

    const previewImage =
      imageFile != null ? await compressToBlob(imageFile) : editing?.previewImage

    if (editing?.id) {
      await updatePrompt(editing.id, {
        title: title.trim(),
        content: content.trim(),
        tags,
        previewImage,
      })
    } else {
      await addPrompt({
        title: title.trim(),
        content: content.trim(),
        tags,
        previewImage,
        createdAt: Date.now(),
      })
    }

    promptFilter.refreshTags()
    promptRefresh.refresh()
    setDialogOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">提示词广场</h1>
          <div className="mt-2 text-sm text-muted-foreground">
            本地保存（IndexedDB），支持图片上传压缩与标签筛选。
          </div>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate} className="rounded-full">
              <Plus className="mr-2 h-4 w-4" />
              新建提示词
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editing ? "编辑提示词" : "新建提示词"}</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="prompt-title">标题</Label>
                <Input
                  id="prompt-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：赛博朋克城市夜景"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="prompt-content">正文</Label>
                <Textarea
                  id="prompt-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="写下你的提示词正文…"
                  className="min-h-40"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="prompt-tags">标签（逗号分隔）</Label>
                <Input
                  id="prompt-tags"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="例如：赛博朋克, 高保真, 霓虹"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="prompt-image">参考图（可选）</Label>
                <Input
                  id="prompt-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                />
                <div className="text-xs text-muted-foreground">
                  上传后会在本地压缩（最长边约 800px，体积 ≤ 0.5MB）。
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  取消
                </Button>
                <Button
                  onClick={onSubmit}
                  disabled={!title.trim() || !content.trim()}
                >
                  保存
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">当前筛选：</span>
        <Badge variant="secondary">{promptFilter.selectedTag}</Badge>
        <Badge variant="secondary">{filteredPrompts.length} 条</Badge>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">正在加载提示词…</div>
      ) : error ? (
        <div className="rounded-lg border bg-card p-4 text-sm">
          <div className="font-medium">加载失败</div>
          <div className="mt-1 text-muted-foreground">{error}</div>
        </div>
      ) : filteredPrompts.length === 0 ? (
        <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
          暂无提示词。点击右上角“新建提示词”开始创建。
        </div>
      ) : (
        <div
          className={cn(
            "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
          )}
        >
          {filteredPrompts.map((p) => (
            <PromptCardView
              key={p.id ?? `${p.title}-${p.createdAt}`}
              prompt={p}
              onEdit={() => openEdit(p)}
              onDelete={async () => {
                if (!p.id) return
                if (!confirm(`确认删除提示词「${p.title}」吗？`)) return
                await deletePrompt(p.id)
                promptFilter.refreshTags()
                promptRefresh.refresh()
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

