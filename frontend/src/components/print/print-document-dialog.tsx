import { Printer } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { useReactToPrint } from 'react-to-print'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export function PrintDocumentDialog({
  open,
  onOpenChange,
  title,
  documentCode,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  documentCode: string
  children: ReactNode
}) {
  const contentRef = useRef<HTMLDivElement>(null)

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: `${documentCode} - KaryaOps`,
    pageStyle: '@page { size: A4; margin: 10mm; }',
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] gap-3 overflow-hidden sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-slate-900">
            {title}
          </DialogTitle>
          <DialogDescription className="font-mono text-xs font-semibold text-indigo-600">
            {documentCode}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[68vh] overflow-auto rounded-lg bg-slate-200 p-3">
          <div ref={contentRef}>{children}</div>
        </div>

        <DialogFooter className="flex-row justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
          <Button type="button" onClick={() => handlePrint()} className="gap-2">
            <Printer className="size-4" />
            Cetak / Simpan PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
