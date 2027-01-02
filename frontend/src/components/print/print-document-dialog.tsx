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

const A4_PRINT_PAGE_STYLE = `
  @page {
    size: A4 portrait;
    margin: 10mm;
  }
  @media print {
    html, body {
      background: #ffffff !important;
      background-image: none !important;
      color: #0F172A !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-a4-sheet {
      width: 100% !important;
      max-width: none !important;
      min-height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      border: none !important;
      box-shadow: none !important;
      background: #ffffff !important;
    }
  }
`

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
    pageStyle: A4_PRINT_PAGE_STYLE,
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-3 overflow-hidden rounded-3xl sm:max-w-5xl">
        <DialogHeader className="gap-1.5 pr-8">
          <DialogTitle className="text-base font-extrabold tracking-tight text-ink-primary">
            {title}
          </DialogTitle>
          <DialogDescription className="w-fit rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 font-mono text-xs font-bold text-brand-cyan">
            {documentCode}
          </DialogDescription>
        </DialogHeader>

        {topContent}

        <div className="max-h-[62vh] overflow-auto rounded-2xl border border-slate-200/80 bg-slate-100/90 p-4 shadow-inner">
          <div ref={contentRef}>{children}</div>
        </div>

        <DialogFooter className="flex-row flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-full"
          >
            Tutup
          </Button>
          {extraFooterActions}
          <Button
            type="button"
            onClick={() => handlePrint()}
            className="brand-grad gap-2 rounded-full border-0 font-bold text-white shadow-cta hover:opacity-95"
          >
            <Printer className="size-4" />
            Cetak / Simpan PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
