import { Printer } from 'lucide-react'
import { useState } from 'react'
import { ContractA4 } from '@/components/print/contract-a4'
import { PrintDocumentDialog } from '@/components/print/print-document-dialog'
import { SpkA4 } from '@/components/print/spk-a4'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className="py-8 text-center text-sm text-slate-400"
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
    <div className="flex flex-col gap-4">
      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Riwayat Kontrak
          </CardTitle>
          <CardDescription className="text-xs">
            Kontrak yang sudah diputuskan beserta dokumen cetaknya.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-slate-200">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="text-[11px] font-semibold uppercase">
                    Dokumen
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase">
                    Klien
                  </TableHead>
                  <TableHead className="text-right text-[11px] font-semibold uppercase">
                    Nilai
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase">
                    Status
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase">
                    Tanggal
                  </TableHead>
                  <TableHead className="text-right text-[11px] font-semibold uppercase">
                    Aksi
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <EmptyRow colSpan={6} message="Memuat riwayat kontrak..." />
                ) : contractRows.length === 0 ? (
                  <EmptyRow colSpan={6} message="Belum ada riwayat kontrak." />
                ) : (
                  contractRows.map((contract) => (
                    <TableRow key={contract.id}>
                      <TableCell className="font-mono text-[11px] font-semibold text-indigo-600">
                        {contract.contractNumber}
                      </TableCell>
                      <TableCell className="text-sm text-slate-700">
                        {contract.client.companyName}
                      </TableCell>
                      <TableCell className="text-right text-sm font-semibold tabular-nums text-slate-900">
                        {formatCurrency(contract.totalValue)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            CONTRACT_STATUS_BADGES[contract.status],
                          )}
                        >
                          {CONTRACT_STATUS_LABELS[contract.status]}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(contract.approvedAt ?? contract.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Print ${contract.contractNumber}`}
                          onClick={() => setPrintContract(contract)}
                        >
                          <Printer className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Riwayat SPK
          </CardTitle>
          <CardDescription className="text-xs">
            SPK yang sudah disetujui dan sedang berjalan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-slate-200">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="text-[11px] font-semibold uppercase">
                    Dokumen
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase">
                    Proyek
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase">
                    PIC Lapangan
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase">
                    Status
                  </TableHead>
                  <TableHead className="text-right text-[11px] font-semibold uppercase">
                    Aksi
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <EmptyRow colSpan={5} message="Memuat riwayat SPK..." />
                ) : projectRows.length === 0 ? (
                  <EmptyRow colSpan={5} message="Belum ada riwayat SPK." />
                ) : (
                  projectRows.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-mono text-[11px] font-semibold text-indigo-600">
                        {project.projectCode}
                      </TableCell>
                      <TableCell className="max-w-[240px] truncate text-sm text-slate-700">
                        {project.title}
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {project.fieldLead?.fullName ?? '-'}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            PROJECT_STATUS_BADGES[project.status],
                          )}
                        >
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Print ${project.projectCode}`}
                          onClick={() => setPrintProject(project)}
                        >
                          <Printer className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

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
