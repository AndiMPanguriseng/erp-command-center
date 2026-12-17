import {
  Briefcase,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  RefreshCw,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { useFieldTasks, useCreateProjectLog } from '@/hooks/use-field'
import { getApiErrorMessage } from '@/lib/api'
import { uploadToBucket } from '@/lib/upload'
import {
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { FieldTask } from '@/types/field'

export function TasksPage() {
  const { data: tasks, isPending, refetch } = useFieldTasks()
  const [openLog, setOpenLog] = useState(false)
  const [selectedTask, setSelectedTask] = useState<FieldTask | null>(null)
  const [progress, setProgress] = useState('')
  const [notes, setNotes] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const createLog = useCreateProjectLog()

  const handleSelectTask = (task: FieldTask) => {
    setSelectedTask(task)
    setProgress(String(task.progressPercent))
    setNotes('')
    setPhoto(null)
    setOpenLog(true)
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setPhoto(file)
  }

  const handleSubmitLog = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTask) return

    let photoUrl: string | null = null
    if (photo) {
      setIsUploading(true)
      try {
        photoUrl = await uploadToBucket('progress', photo)
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Gagal mengunggah foto progres',
        )
        setIsUploading(false)
        return
      }
      setIsUploading(false)
    }

    try {
      await createLog.mutateAsync({
        projectId: selectedTask.projectId,
        progressPercent: Number(progress) || 0,
        notes,
        photoUrl,
      })
      toast.success('Progres berhasil dicatat')
      setOpenLog(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal mencatat progres'))
    }
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat tugas lapangan...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Tugas Saya</h1>
          <p className="text-sm text-slate-500">
            Daftar SPK yang ditugaskan dan catatan progres lapangan.
          </p>
        </div>
        <Button onClick={() => refetch()} variant="outline" size="sm">
          <RefreshCw className="mr-1.5 h-4 w-4" />
          Segarkan
        </Button>
      </div>

      {tasks?.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <Briefcase className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-2 text-sm font-semibold text-slate-900">
              Tidak ada tugas
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Belum ada SPK yang ditugaskan kepada Anda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tasks.map((task) => (
            <Card
              key={task.id}
              className="cursor-pointer hover:border-indigo-100 transition-colors"
              onClick={() => handleSelectTask(task)}
            >
              <CardHeader className="flex flex-row items-center justify-between gap-2 px-4 py-3">
                <CardTitle className="text-sm font-medium">
                  {task.projectCode} — {task.title}
                </CardTitle>
                <span
                  className={cn(
                    'px-2 py-0.5 rounded text-[10px] font-semibold',
                    PROJECT_STATUS_BADGES[task.status],
                  )}
                >
                  {PROJECT_STATUS_LABELS[task.status]}
                </span>
              </CardHeader>
              <CardContent className="px-4 py-3">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="h-3 w-3 text-slate-400" />
                  <p className="text-xs text-slate-500 truncate">
                    {task.locationAddress ?? 'Lokasi belum ditentukan'}
                  </p>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-3 w-3 text-slate-400" />
                  <p className="text-xs font-medium text-slate-900">
                    Progres: {task.progressPercent}%
                  </p>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5">
                  <div
                    className="bg-indigo-600 h-1.5 rounded-full"
                    style={{ width: `${task.progressPercent}%` }}
                  />
                </div>
              </CardContent>
              <CardFooter className="px-4 py-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleSelectTask(task)
                  }}
                >
                  <ChevronRight className="mr-1.5 h-3 w-3" />
                  Catat Progres
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={openLog} onOpenChange={setOpenLog}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Catat Progres</SheetTitle>
            <SheetDescription>
              Isi progres dan unggah foto dari lokasi proyek.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmitLog} className="space-y-4 p-4">
            <div className="space-y-1">
              <Label>Progres (%)</Label>
              <Input
                type="number"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                min="0"
                max="100"
                placeholder="0"
              />
            </div>
            <div className="space-y-1">
              <Label>Catatan</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Ceritakan kondisi lapangan saat ini..."
              />
            </div>
            <div className="space-y-1">
              <Label>Foto Progres</Label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                disabled={isUploading}
                className="block w-full text-sm text-slate-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-indigo-50 file:text-indigo-700
                  hover:file:bg-indigo-100"
              />
              {photo && (
                <p className="text-xs text-slate-500">
                  {photo.name} siap diunggah
                </p>
              )}
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenLog(false)}
                disabled={isUploading}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isUploading || !progress || !notes}
                className="w-48"
              >
                {isUploading ? 'Mengunggah...' : 'Simpan Progres'}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
