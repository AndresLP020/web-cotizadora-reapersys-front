'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Icono, ICONOS } from '@/features/marfil/piezas';
import { Ventana } from '@/features/tienda/Ventana';
import { mensajeDe } from './api';
import { usePanel } from './contexto';
import { descargarPlantilla, leerArchivo, type FilaImportada } from './importar';

const POR_LOTE = 50;

export function Importar({ onCerrar }: { onCerrar: () => void }) {
  const { api } = usePanel();
  const consultas = useQueryClient();
  const [filas, setFilas] = useState<FilaImportada[] | null>(null);
  const [archivo, setArchivo] = useState('');
  const [error, setError] = useState('');
  const [avance, setAvance] = useState<number | null>(null);
  const [resultado, setResultado] = useState<{ creados: number; actualizados: number; errores: { renglon: number; error: string }[] } | null>(null);

  const elegir = async (f: File | undefined) => {
    if (!f) return;
    setError('');
    setResultado(null);
    setFilas(null);
    setArchivo(f.name);
    try {
      setFilas(await leerArchivo(f));
    } catch (err) {
      setError(mensajeDe(err));
    }
  };

  const validas = filas?.filter((f) => !f.error) ?? [];
  const conError = filas?.filter((f) => f.error) ?? [];

  const importar = async () => {
    const total = { creados: 0, actualizados: 0, errores: conError.map((f) => ({ renglon: f.renglon, error: f.error! })) };
    setError('');
    setAvance(0);
    try {
      for (let i = 0; i < validas.length; i += POR_LOTE) {
        const lote = validas.slice(i, i + POR_LOTE);
        const r = await api.importar(lote.map((f) => f.datos));
        total.creados += r.creados;
        total.actualizados += r.actualizados;
        total.errores.push(...r.errores.map((e) => ({ renglon: lote[e.fila]!.renglon, error: e.error })));
        setAvance(Math.min(validas.length, i + POR_LOTE));
      }
      setResultado(total);
      setFilas(null);
    } catch (err) {
      setError(`${mensajeDe(err)} Se guardaron ${total.creados + total.actualizados} productos; puedes volver a importar el mismo archivo sin duplicarlos.`);
    } finally {
      setAvance(null);
      void consultas.invalidateQueries();
    }
  };

  const errores = resultado?.errores ?? conError.map((f) => ({ renglon: f.renglon, error: f.error! }));
  const ocupado = avance !== null;
  return (
    <Ventana titulo="Importar desde Excel" className="m-ventana" onCerrar={() => !ocupado && onCerrar()}>
      <div className="p-7 max-sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div><p className="m-ante">Catálogo</p><h2 className="m-serif mt-1.5 text-[36px] leading-none">Importar desde Excel</h2></div>
          <button type="button" className="m-circulo" aria-label="Cerrar" disabled={ocupado} onClick={onCerrar}><Icono d={ICONOS.cerrar} tamano={15} grosor={2} /></button>
        </div>
        <p className="m-sub">Una fila por producto. Columnas: nombre, categoría, precio, precio anterior, descripción, etiqueta, tallas, colores y visible. Solo nombre y precio son obligatorias.</p>
        <p className="m-tenue mt-2 text-[13px]">Si ya tienes un producto con el mismo nombre, se actualiza y conserva sus fotos.</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <label className={`m-boton ${filas ? '' : 'm-negro'} ${ocupado ? 'pointer-events-none opacity-55' : ''}`}>
            {archivo ? 'Elegir otro archivo' : 'Elegir archivo'}
            <input type="file" accept=".xlsx,.csv" className="sr-only" disabled={ocupado} onChange={(e) => { void elegir(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <button type="button" className="m-boton" onClick={descargarPlantilla}>Descargar plantilla</button>
        </div>
        {error && <p role="alert" className="m-aviso m-error mt-5">{error}</p>}
        <div role="status">
          {filas && <p className="m-tarjeta mt-5 !p-4"><strong className="block truncate">{archivo}</strong><span className="m-tenue">{validas.length} {validas.length === 1 ? 'producto listo' : 'productos listos'} para importar{conError.length > 0 && ` · ${conError.length} con errores, que se omitirán`}</span></p>}
          {resultado && <p className="m-aviso m-ok mt-5">Listo: {resultado.creados} {resultado.creados === 1 ? 'producto nuevo' : 'productos nuevos'} y {resultado.actualizados} {resultado.actualizados === 1 ? 'actualizado' : 'actualizados'}.</p>}
        </div>
        {errores.length > 0 && (
          <div className="mt-4">
            <p className="text-[13px] font-semibold">Filas que no se {resultado ? 'importaron' : 'importarán'}</p>
            <ul tabIndex={0} aria-label="Errores del archivo" className="mt-2 max-h-40 overflow-y-auto rounded-xl border border-[#E7E3DA] bg-white px-4 py-2 text-[13px]">
              {errores.map((e, i) => <li key={i} className="py-1"><strong>Fila {e.renglon}:</strong> {e.error}</li>)}
            </ul>
          </div>
        )}
        <div className="mt-6 flex justify-end gap-2.5">
          <button type="button" className={`m-boton ${resultado ? 'm-negro' : ''}`} disabled={ocupado} onClick={onCerrar}>{resultado ? 'Listo' : 'Cancelar'}</button>
          {validas.length > 0 && <button type="button" className="m-boton m-negro" disabled={ocupado} onClick={() => void importar()}>{ocupado ? `Importando ${avance} de ${validas.length}…` : `Importar ${validas.length} ${validas.length === 1 ? 'producto' : 'productos'}`}</button>}
        </div>
      </div>
    </Ventana>
  );
}
