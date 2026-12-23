"use client";

import { FileSignature } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCan } from "@/features/admin/session";
import type { ContractListItem } from "@/features/admin/types";
import { contractStatusLabels, contractTypeLabels, DuePill, formatCalendarDate, StatusPill } from "@/features/admin/ui";
import { formatMoney } from "@/lib/format";
import { type ContractPreset, CreateContractDialog } from "./create-contract-dialog";

/** Renta o venta de un pedido o una invitación: su estado de cobro, o el botón para registrarla ya con sus datos. */
export function ContractLink({ contract, preset }: { contract: ContractListItem | null; preset: ContractPreset }) {
  const canRead = useCan("billing:read");
  const canWrite = useCan("billing:write");
  const [open, setOpen] = useState(false);
  if (contract) {
    if (!canRead) return null;
    return (
      <div className="space-y-1 text-sm">
        <Link href={`/admin/contratos/${contract.id}`} className="font-medium text-electric hover:underline">
          {contractTypeLabels[contract.type]} {contract.reference}
        </Link>
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {contract.status !== "active" ? (
            <StatusPill status={contract.status} label={contractStatusLabels[contract.status]} />
          ) : contract.remainingCharges === 0 ? (
            <StatusPill status="active" label="Pagada hasta el evento" />
          ) : (
            <DuePill dueState={contract.dueState} daysUntilDue={contract.daysUntilDue} />
          )}
          {contract.status === "active" && contract.chargeCents !== null && contract.nextDueDate && `${formatMoney(contract.chargeCents)} el ${formatCalendarDate(contract.nextDueDate)}`}
        </p>
      </div>
    );
  }
  if (!canWrite) return <p className="text-xs text-muted-foreground">Sin renta ni venta registrada.</p>;
  return (
    <>
      <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
        <FileSignature className="size-4" aria-hidden /> {preset.type === "rental" ? "Registrar renta" : "Registrar venta"}
      </Button>
      <CreateContractDialog open={open} onOpenChange={setOpen} preset={preset} />
    </>
  );
}
