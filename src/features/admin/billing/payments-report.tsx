"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi } from "@/features/admin/admin-api";
import type { PaymentReport } from "@/features/admin/types";
import { contractProductLabels, contractTypeLabels, ErrorState, formatCalendarDate, Panel, paymentMethodLabels, TableSkeleton, todayInput } from "@/features/admin/ui";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

const ALL = "all";
/** Renglones en pantalla; el archivo CSV lleva todos. */
const VISIBLE = 50;

/** Celda de CSV: entre comillas y sin que Excel la tome como fórmula. */
function cell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(report: PaymentReport) {
  const rows = [
    ["Fecha", "Referencia", "Cliente", "Producto", "Concepto", "Tipo", "Importe (MXN)", "Forma de pago", "Referencia del pago"].map(cell),
    ...report.items.map((p) => [
      ...[p.paidAt.slice(0, 10), p.reference, p.client, contractProductLabels[p.product], p.concept, contractTypeLabels[p.type]].map(cell),
      (p.amountCents / 100).toFixed(2),
      ...[paymentMethodLabels[p.method], p.paymentReference].map(cell),
    ]),
  ];
  const url = URL.createObjectURL(new Blob([`\uFEFF${rows.map((r) => r.join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `ingresos-${report.from}-a-${report.to}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Informe de dinero cobrado entre dos fechas: totales por producto y forma de pago, movimientos y descarga. */
export function PaymentsReport() {
  const [from, setFrom] = useState(() => `${todayInput().slice(0, 7)}-01`);
  const [to, setTo] = useState(todayInput);
  const [product, setProduct] = useState(ALL);
  const valid = from !== "" && to !== "" && from <= to;
  const { data, isPending, error, isPlaceholderData } = useQuery({
    queryKey: ["admin", "billing-payments", from, to, product],
    queryFn: () => adminApi.get<PaymentReport>("/admin/billing/payments", { from, to, ...(product === ALL ? {} : { product }) }),
    enabled: valid,
    placeholderData: keepPreviousData,
  });

  return (
    <Panel
      title="Informe de pagos"
      actions={
        <Button type="button" size="sm" variant="outline" disabled={!data || data.count === 0 || !valid || isPlaceholderData} onClick={() => data && downloadCsv(data)}>
          <Download /> Descargar para Excel
        </Button>
      }
    >
      <div className="flex flex-wrap items-end gap-3 border-b border-border p-4">
        <div className="space-y-1.5">
          <Label htmlFor="rep-from">Desde</Label>
          <Input id="rep-from" type="date" className="w-40" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="rep-to">Hasta</Label>
          <Input id="rep-to" type="date" className="w-40" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        </div>
        <Select value={product} onValueChange={setProduct}>
          <SelectTrigger className="w-52" aria-label="Producto"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos los productos</SelectItem>
            {Object.entries(contractProductLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {!valid ? (
        <p role="alert" className="px-5 py-8 text-center text-sm text-magenta">Elige una fecha inicial que no sea posterior a la final.</p>
      ) : error ? (
        <ErrorState error={error} className="m-4" />
      ) : isPending ? (
        <TableSkeleton rows={4} />
      ) : (
        <div className={cn(isPlaceholderData && "opacity-60")}>
          <div className="grid gap-5 border-b border-border p-5 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Total cobrado</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{formatMoney(data.totalCents)}</p>
              <p className="text-xs text-muted-foreground">{data.count} {data.count === 1 ? "pago" : "pagos"}</p>
            </div>
            <Breakdown title="Por producto" rows={data.byProduct.map((r) => ({ ...r, label: contractProductLabels[r.key] }))} />
            <Breakdown title="Por forma de pago" rows={data.byMethod.map((r) => ({ ...r, label: paymentMethodLabels[r.key] }))} />
          </div>
          {data.items.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No hay pagos en este periodo.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="hidden md:table-cell">Producto</TableHead>
                  <TableHead className="hidden lg:table-cell">Forma</TableHead>
                  <TableHead className="text-right">Importe</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.slice(0, VISIBLE).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="whitespace-nowrap">{formatCalendarDate(p.paidAt)}</TableCell>
                    <TableCell className="max-w-56">
                      <span className="block truncate font-medium">{p.client || "—"}</span>
                      <Link href={`/admin/contratos/${p.contractId}`} className="font-mono text-xs text-electric hover:underline">{p.reference}</Link>
                    </TableCell>
                    <TableCell className="hidden max-w-64 md:table-cell">
                      <span className="block">{contractProductLabels[p.product]}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.concept}</span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{paymentMethodLabels[p.method]}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatMoney(p.amountCents)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {data.items.length > VISIBLE && <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">Se muestran los {VISIBLE} más recientes; la descarga incluye {data.truncated ? `los ${data.items.length} más recientes: acorta el periodo para llevarlos todos` : "todos"}.</p>}
        </div>
      )}
    </Panel>
  );
}

function Breakdown({ title, rows }: { title: string; rows: { key: string; label: string; count: number; amountCents: number }[] }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{title}</p>
      {rows.length === 0 ? (
        <p className="mt-1 text-sm">—</p>
      ) : (
        <dl className="mt-1 space-y-1 text-sm">
          {rows.map((r) => (
            <div key={r.key} className="flex justify-between gap-3">
              <dt>{r.label} <span className="text-xs text-muted-foreground">({r.count})</span></dt>
              <dd className="font-medium tabular-nums">{formatMoney(r.amountCents)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
