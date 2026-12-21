"use client";

import { Maximize2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { InvitationCanvas } from "../plantillas/canvas";

/** Vista previa en vivo de la invitación (`children`: la plantilla), con botón para verla en pantalla completa. */
export function LivePreview({ name, children }: { name: string; children: ReactNode }) {
  const [full, setFull] = useState(false);
  const label = `Vista previa de tu invitación (${name})`;
  return (
    <div className="space-y-3">
      <div className="mx-auto w-full max-w-[380px] overflow-hidden rounded-2xl shadow-elevated ring-1 ring-border">
        <InvitationCanvas label={label}>{children}</InvitationCanvas>
      </div>
      <Button type="button" variant="outline" className="mx-auto flex" onClick={() => setFull(true)}>
        <Maximize2 data-icon="inline-start" /> Ver en pantalla completa
      </Button>
      <Dialog open={full} onOpenChange={setFull}>
        <DialogContent className="h-[calc(100dvh-1rem)] max-w-[calc(100vw-1rem)] border-0 bg-[#0B0B10] p-3 sm:max-w-[calc(100vw-2rem)]">
          <DialogTitle className="sr-only">Vista previa a pantalla completa</DialogTitle>
          <div className="h-full min-h-0">
            {full && (
              <InvitationCanvas fit="contain" label={label}>
                {children}
              </InvitationCanvas>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
