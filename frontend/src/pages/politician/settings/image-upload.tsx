import { useEffect, useId, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { settings as settingsApi } from '@/api/endpoints'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBanner } from '@/components/app/error-banner'

type Props = { kind: 'letterhead' | 'signature'; label: string; hasFile: boolean; help: string }

/** Choose an image, see it, then upload. The preview is of the chosen file only: the server never sends the signature back. */
export function ImageUpload({ kind, label, hasFile, help }: Props) {
  const qc = useQueryClient()
  const id = useId()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!file) { setPreview(null); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const upload = useMutation({
    mutationFn: (f: File) => (kind === 'letterhead' ? settingsApi.uploadLetterhead(f) : settingsApi.uploadSignature(f)),
    onSuccess: () => { setDone(true); setFile(null); qc.invalidateQueries({ queryKey: ['settings'] }) },
  })
  const notImage = !!file && !file.type.startsWith('image/')

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <p className="text-sm text-muted-foreground">{hasFile || done ? `${label} is on file. Choose another image to replace it.` : `No ${label.toLowerCase()} yet.`} {help}</p>
      <Input id={id} type="file" accept="image/*" className="h-11 py-2" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setDone(false); upload.reset() }} />
      {notImage && <p role="alert" className="text-sm text-destructive">Choose an image file.</p>}
      {preview && !notImage && <img src={preview} alt={`Preview of the chosen ${label.toLowerCase()}`} className="max-h-40 max-w-full self-start border object-contain" />}
      <ErrorBanner error={upload.error} />
      {done && <p role="status" className="text-sm font-medium">{label} uploaded and recorded in the audit log.</p>}
      <div>
        <Button variant="outline" className="h-11" disabled={!file || notImage || upload.isPending} onClick={() => file && upload.mutate(file)}>
          {upload.isPending && <Spinner data-icon="inline-start" />}
          Upload {label.toLowerCase()}
        </Button>
      </div>
    </div>
  )
}
