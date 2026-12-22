import {
  Calculator,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  ReceiptText,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useExpenses, useCreateExpense, useFieldTasks } from '@/hooks/use-field'
import { getApiErrorMessage } from '@/lib/api'
import { openAttachment } from '@/lib/attachments'
import { isStoragePath } from '@/lib/storage-path'
import { uploadToBucket } from '@/lib/upload'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'

export function ExpensesPage() {
  const { data: expenses, isPending, refetch } = useExpenses()
  const { data: tasks } = useFieldTasks()
  const [openClaim, setOpenClaim] = useState(false)
  const [projectId, setProjectId] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [receipt, setReceipt] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const createExpense = useCreateExpense()

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setReceipt(e.target.files?.[0] ?? null)
  }

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault()

    let receiptUrl: string | null = null
    if (receipt) {
      setIsUploading(true)
      try {
        receiptUrl = await uploadToBucket('receipts', receipt)
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Gagal mengunggah foto struk',
        )
        setIsUploading(false)
        return
      }
      setIsUploading(false)
    }

    try {
      await createExpense.mutateAsync({
        projectId,
        category,
        description,
        amount: Number(amount) || 0,
        receiptUrl,
      })
      toast.success('Klaim biaya berhasil diajukan')
      setOpenClaim(false)
      setProjectId('')
      setCategory('')
      setDescription('')
      setAmount('')
      setReceipt(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal mengajukan klaim biaya'))
    }
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat klaim biaya...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Klaim Biaya</h1>
          <p className="text-sm text-slate-500">
            Ajukan klaim biaya lapangan dengan foto struk pendukung.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="mr-1.5 h-4 w-4" />
            Segarkan
          </Button>
          <Button onClick={() => setOpenClaim(true)} size="sm">
            <Plus className="mr-1.5 h-4 w-4" />
            Ajukan Klaim
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Klaim Aktif</CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Menunggu verifikasi finance
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <Calculator className="h-8 w-8 text-indigo-600" />
            <span className="mt-2 text-2xl font-bold text-slate-900">
              {expenses?.filter((e) => e.status === 'PENDING').length ?? 0}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Disetujui</CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Telah disetujui finance
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <ReceiptText className="h-8 w-8 text-emerald-600" />
            <span className="mt-2 text-2xl font-bold text-slate-900">
              {expenses?.filter((e) => e.status === 'APPROVED').length ?? 0}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Ditolak</CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Tidak disetujui finance
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <FileText className="h-8 w-8 text-rose-600" />
            <span className="mt-2 text-2xl font-bold text-slate-900">
              {expenses?.filter((e) => e.status === 'REJECTED').length ?? 0}
            </span>
          </CardContent>
        </Card>
      </div>

      {expenses?.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <ReceiptText className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-2 text-sm font-semibold text-slate-900">
              Belum ada klaim biaya
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Mulai mengajukan klaim biaya pertama Anda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Tanggal</TableHead>
                <TableHead>Proyek</TableHead>
                <TableHead className="w-24">Kategori</TableHead>
                <TableHead className="w-20 text-right">Jumlah</TableHead>
                <TableHead className="w-20 text-center">Status</TableHead>
                <TableHead className="w-16 text-center">Struk</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="text-sm text-slate-900">
                    {new Date(expense.createdAt).toLocaleDateString('id-ID')}
                  </TableCell>
                  <TableCell className="text-sm text-slate-900">
                    {expense.project.projectCode} — {expense.project.title}
                  </TableCell>
                  <TableCell className="text-sm text-slate-900">
                    {expense.category}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-right text-slate-900">
                    Rp {Number(expense.amount).toLocaleString('id-ID')}
                  </TableCell>
                  <TableCell className="text-sm text-center">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-semibold',
                        EXPENSE_STATUS_BADGES[expense.status],
                      )}
                    >
                      {EXPENSE_STATUS_LABELS[expense.status]}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-center">
                    {isStoragePath(expense.receiptUrl) ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-2"
                        onClick={() => {
                          if (!isStoragePath(expense.receiptUrl)) {
                            return
                          }
                          openAttachment(expense.receiptUrl).catch((error) =>
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : 'Gagal membuka struk',
                            ),
                          )
                        }}
                      >
                        Lihat
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Sheet open={openClaim} onOpenChange={setOpenClaim}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Ajukan Klaim Biaya</SheetTitle>
            <SheetDescription>
              Isi detail biaya dan unggah foto struk sebagai bukti.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmitClaim} className="space-y-4 p-4">
            <div className="space-y-1">
              <Label>Proyek</Label>
              <Select
                value={projectId || null}
                onValueChange={(value) =>
                  setProjectId(typeof value === 'string' ? value : '')
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih proyek..." />
                </SelectTrigger>
                <SelectContent>
                  {tasks?.map((task) => (
                    <SelectItem key={task.projectId} value={task.projectId}>
                      {task.projectCode} — {task.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Kategori Biaya</Label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Contoh: Transport, Akomodasi, Alat"
              />
            </div>
            <div className="space-y-1">
              <Label>Deskripsi</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Jelaskan kebutuhan biaya ini..."
              />
            </div>
            <div className="space-y-1">
              <Label>Jumlah (Rp)</Label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0"
                placeholder="0"
              />
            </div>
            <div className="space-y-1">
              <Label>Foto Struk</Label>
              <input
                type="file"
                accept="image/*"
                onChange={handleReceiptChange}
                disabled={isUploading}
                className="block w-full text-sm text-slate-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-indigo-50 file:text-indigo-700
                  hover:file:bg-indigo-100"
              />
              {receipt && (
                <p className="text-xs text-slate-500">
                  {receipt.name} siap diunggah
                </p>
              )}
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenClaim(false)}
                disabled={isUploading}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={
                  isUploading ||
                  !projectId ||
                  !category ||
                  !description ||
                  !amount ||
                  !receipt
                }
                className="w-48"
              >
                {isUploading ? 'Mengunggah...' : 'Ajukan Klaim'}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
