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
  topContent,
  extraFooterActions,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  documentCode: string
  topContent?: ReactNode
  extraFooterActions?: ReactNode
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

        {topContent}

        <div className="max-h-[62vh] overflow-auto rounded-lg bg-slate-200 p-3">
          <div ref={contentRef}>{children}</div>
        </div>

        <DialogFooter className="flex-row flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
          {extraFooterActions}
          <Button
            type="button"
            onClick={() => handlePrint()}
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            <Printer className="size-4" />
            Cetak / Simpan PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
