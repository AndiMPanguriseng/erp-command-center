import { FileSignature, Printer, Wrench } from 'lucide-react'
import { useState } from 'react'
import { ContractA4 } from '@/components/print/contract-a4'
import { PrintDocumentDialog } from '@/components/print/print-document-dialog'
import { SpkA4 } from '@/components/print/spk-a4'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { Contract } from '@/types/contracts'
import type { ProjectSummary } from '@/types/projects'

function EmptyRow({ colSpan, message }: { colSpan: number; message: string }) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell
        colSpan={colSpan}
        className="py-10 text-center text-xs font-medium text-ink-muted"
      >
        {message}
      </TableCell>
    </TableRow>
  )
}

export function ApprovalHistoryTable({
  contracts,
  projects,
  ownerName,
  isLoading,
}: {
  contracts: Contract[]
  projects: ProjectSummary[]
  ownerName: string
  isLoading: boolean
}) {
  const [printContract, setPrintContract] = useState<Contract | null>(null)
  const [printProject, setPrintProject] = useState<ProjectSummary | null>(null)

  const contractRows = contracts.filter(
    (contract) =>
      contract.status === 'APPROVED' ||
      contract.status === 'SIGNED' ||
      contract.status === 'REJECTED',
  )

  const projectRows = projects.filter(
    (project) => project.status !== 'PENDING_APPROVAL',
  )

  return (
    <div className="flex flex-col gap-5">
      <section className="bento-glass flex flex-col gap-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-2xl bg-sky-100/90 text-brand-cyan">
              <FileSignature className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink-primary">
                Riwayat Keputusan Kontrak
              </h2>
              <p className="text-xs text-ink-secondary">
                Kontrak yang sudah diputuskan beserta pratinjau cetak A4.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-sky-200 bg-sky-100/90 px-3 py-1 font-mono text-xs font-bold text-sky-900 tabular-nums">
            {contractRows.length} Kontrak
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/75">
          <Table>
            <TableHeader>
              <TableRow className="bg-white/60 hover:bg-white/60">
                <TableHead className="pl-4">Dokumen</TableHead>
                <TableHead>Klien</TableHead>
                <TableHead className="text-right">Nilai Kontrak</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className="pr-4 text-right">Cetak A4</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <EmptyRow colSpan={6} message="Memuat riwayat kontrak..." />
              ) : contractRows.length === 0 ? (
                <EmptyRow colSpan={6} message="Belum ada riwayat kontrak." />
              ) : (
                contractRows.map((contract) => (
                  <TableRow key={contract.id} className="hover:bg-white/75">
                    <TableCell className="pl-4 font-mono text-xs font-bold text-brand-cyan">
                      {contract.contractNumber}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-ink-primary">
                      {contract.client.companyName}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-ink-primary">
                      {formatCurrency(contract.totalValue)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                          CONTRACT_STATUS_BADGES[contract.status],
                        )}
                      >
                        {CONTRACT_STATUS_LABELS[contract.status]}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums text-ink-muted">
                      {formatDate(contract.approvedAt ?? contract.createdAt)}
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Print ${contract.contractNumber}`}
                        onClick={() => setPrintContract(contract)}
                        className="h-8 gap-1.5 rounded-full bg-white/90 px-3 text-[11px] font-bold"
                      >
                        <Printer className="size-3.5" />
                        A4
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="bento-glass flex flex-col gap-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-2xl bg-emerald-100/90 text-sem-success">
              <Wrench className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink-primary">
                Riwayat Keputusan SPK
              </h2>
              <p className="text-xs text-ink-secondary">
                SPK yang sudah disetujui, berjalan, selesai, atau dibatalkan.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-100/90 px-3 py-1 font-mono text-xs font-bold text-emerald-900 tabular-nums">
            {projectRows.length} SPK
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/75">
          <Table>
            <TableHeader>
              <TableRow className="bg-white/60 hover:bg-white/60">
                <TableHead className="pl-4">Dokumen</TableHead>
                <TableHead>Proyek &amp; Klien</TableHead>
                <TableHead>PIC Lapangan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-4 text-right">Cetak A4</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <EmptyRow colSpan={5} message="Memuat riwayat SPK..." />
              ) : projectRows.length === 0 ? (
                <EmptyRow colSpan={5} message="Belum ada riwayat SPK." />
              ) : (
                projectRows.map((project) => (
                  <TableRow key={project.id} className="hover:bg-white/75">
                    <TableCell className="pl-4 font-mono text-xs font-bold text-brand-cyan">
                      {project.projectCode}
                    </TableCell>
                    <TableCell className="max-w-[280px]">
                      <p className="truncate text-xs font-bold text-ink-primary">
                        {project.title}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {project.client.companyName}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs font-medium text-ink-secondary">
                      {project.fieldLead?.fullName ?? '-'}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                          PROJECT_STATUS_BADGES[project.status],
                        )}
                      >
                        {PROJECT_STATUS_LABELS[project.status]}
                      </span>
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Print ${project.projectCode}`}
                        onClick={() => setPrintProject(project)}
                        className="h-8 gap-1.5 rounded-full bg-white/90 px-3 text-[11px] font-bold"
                      >
                        <Printer className="size-3.5" />
                        A4
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      <PrintDocumentDialog
        open={Boolean(printContract)}
        onOpenChange={(open) => {
          if (!open) {
            setPrintContract(null)
          }
        }}
        title="Pratinjau Cetak Kontrak (A4)"
        documentCode={
          printContract
            ? `${printContract.contractNumber} • ${printContract.client.companyName}`
            : ''
        }
      >
        {printContract ? (
          <ContractA4 contract={printContract} ownerName={ownerName} />
        ) : null}
      </PrintDocumentDialog>

      <PrintDocumentDialog
        open={Boolean(printProject)}
        onOpenChange={(open) => {
          if (!open) {
            setPrintProject(null)
          }
        }}
        title="Pratinjau Cetak SPK (A4)"
        documentCode={
          printProject
            ? `${printProject.projectCode} • ${printProject.client.companyName}`
            : ''
        }
      >
        {printProject ? (
          <SpkA4 project={printProject} ownerName={ownerName} />
        ) : null}
      </PrintDocumentDialog>
    </div>
  )
}
