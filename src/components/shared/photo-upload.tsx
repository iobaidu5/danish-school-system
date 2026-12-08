"use client"

import { ImageUpIcon, Trash2Icon, UserRoundIcon } from "lucide-react"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

type Result = { ok: true } | { ok: false; error: string }

const MAX_SIDE = 800

/** Shrinks the picture in the browser so uploads stay small on slow connections. */
async function resize(file: File, type: "image/jpeg" | "image/png"): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas not supported")
  if (type === "image/jpeg") {
    ctx.fillStyle = "#fff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Resize failed"))), type, 0.85)
  )
}

/**
 * Uploads a photo to the private `photos` bucket, then hands the stored path to `onUploaded`
 * (a Server Action that saves it on the record).
 * `path` has no extension, e.g. `students/<id>` or `school/logo`.
 */
export function PhotoUpload({
  path,
  currentUrl,
  format = "jpeg",
  shape = "square",
  label = "Photo",
  hint = "JPG or PNG, up to 5 MB.",
  onUploaded,
  onRemove,
}: {
  path: string
  currentUrl: string | null
  format?: "jpeg" | "png"
  shape?: "square" | "circle" | "wide"
  label?: string
  hint?: string
  onUploaded: (storedPath: string) => Promise<Result>
  onRemove?: () => Promise<Result>
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(currentUrl)
  const [pending, startTransition] = useTransition()

  function upload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a picture file.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("That picture is larger than 5 MB.")
      return
    }

    startTransition(async () => {
      try {
        const type = format === "png" ? "image/png" : "image/jpeg"
        const blob = await resize(file, type)
        const storedPath = `${path}.${format === "png" ? "png" : "jpg"}`
        const { error } = await createClient()
          .storage.from("photos")
          .upload(storedPath, blob, { contentType: type, upsert: true, cacheControl: "60" })
        if (error) {
          toast.error(error.message)
          return
        }
        const result = await onUploaded(storedPath)
        if (!result.ok) {
          toast.error(result.error)
          return
        }
        setPreview(URL.createObjectURL(blob))
        toast.success(`${label} updated`)
      } catch {
        toast.error("Couldn't read that picture. Try a different file.")
      }
    })
  }

  function remove() {
    if (!onRemove) return
    startTransition(async () => {
      const result = await onRemove()
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setPreview(null)
      toast.success(`${label} removed`)
    })
  }

  return (
    <div className="flex items-center gap-5">
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden border-2 border-dashed border-border bg-muted",
          shape === "circle" && "size-24 rounded-full",
          shape === "square" && "size-24 rounded-xl",
          shape === "wide" && "h-24 w-32 rounded-xl bg-white"
        )}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed/blob URLs, not optimisable
          <img
            src={preview}
            alt={label}
            className={cn("size-full", shape === "wide" ? "object-contain p-1.5" : "object-cover")}
          />
        ) : (
          <UserRoundIcon className="size-9 text-muted-foreground/60" />
        )}
        {pending && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <Spinner className="size-5" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => inputRef.current?.click()}
          >
            <ImageUpIcon data-icon="inline-start" />
            {preview ? "Change" : "Upload"} {label.toLowerCase()}
          </Button>
          {preview && onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={pending}
              onClick={remove}
            >
              <Trash2Icon data-icon="inline-start" />
              Remove
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{hint}</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) upload(file)
            e.target.value = ""
          }}
        />
      </div>
    </div>
  )
}
