import qrcode from 'qrcode-generator';

const MARGEN = 4;

function matriz(url: string) {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  return qr;
}

export function CodigoQr({ url, tamano }: { url: string; tamano: number }) {
  const qr = matriz(url);
  const n = qr.getModuleCount();
  let d = '';
  for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (qr.isDark(f, c)) d += `M${c} ${f}h1v1h-1z`;
  return (
    <svg role="img" aria-label="Código QR de la tienda" className="m-qr" width={tamano} height={tamano} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges">
      <path d={d} fill="#15171B" />
    </svg>
  );
}

/** PNG para imprimir, con el margen blanco que necesitan los lectores. */
export function descargarQr(url: string, nombre: string) {
  const qr = matriz(url);
  const n = qr.getModuleCount();
  const px = 24;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = (n + MARGEN * 2) * px;
  const ctx = lienzo.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.fillStyle = '#000000';
  for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (qr.isDark(f, c)) ctx.fillRect((c + MARGEN) * px, (f + MARGEN) * px, px, px);
  const a = document.createElement('a');
  a.href = lienzo.toDataURL('image/png');
  a.download = `qr-${nombre}.png`;
  a.click();
}
