'use client';

import { useId, useState } from 'react';
import { preparePhoto } from '@/features/digital/tarjetas/photos';
import { TRAZOS, Trazo } from './Arte';

const MAX_PDF = 8_000_000;

/** Foto (reducida en el navegador y sin datos de ubicación) o PDF. */
async function preparar(archivo: File): Promise<Blob> {
  if (archivo.type !== 'application/pdf') return preparePhoto(archivo, { maxSide: 2000 });
  if (archivo.size > MAX_PDF) throw new Error('El PDF pesa más de 8 MB.');
  return archivo;
}

export type ArchivoListo = { nombre: string; contenido: Blob };

export function SubirArchivo({ texto, archivo, onArchivo, ocupado }: { texto: string; archivo?: ArchivoListo | null; onArchivo: (a: ArchivoListo) => void; ocupado?: boolean }) {
  const id = useId();
  const [error, setError] = useState('');
  const [leyendo, setLeyendo] = useState(false);
  const elegir = async (f: File | undefined) => {
    if (!f) return;
    setError('');
    setLeyendo(true);
    try {
      onArchivo({ nombre: f.name, contenido: await preparar(f) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    } finally {
      setLeyendo(false);
    }
  };
  return (
    <div className="[&:has(input:focus-visible)>label]:outline-2 [&:has(input:focus-visible)>label]:outline-offset-2">
      <input id={id} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" disabled={ocupado || leyendo} onChange={(e) => { void elegir(e.target.files?.[0]); e.target.value = ''; }} />
      {archivo ? (
        <label htmlFor={id} className="t-subido cursor-pointer">
          <Trazo d={TRAZOS.palomita} tamano={20} grosor={2.4} />
          <span className="min-w-0 grow truncate">{archivo.nombre}</span>
          <span className="text-[13px] font-semibold underline">Cambiar</span>
        </label>
      ) : (
        <label htmlFor={id} className="t-subir cursor-pointer">
          <Trazo d={TRAZOS.subir} /> {ocupado ? 'Enviando…' : leyendo ? 'Preparando…' : texto}
        </label>
      )}
      {error && <p role="alert" className="t-error mt-2">{error}</p>}
    </div>
  );
}
