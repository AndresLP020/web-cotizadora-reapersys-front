'use client';

import './panel.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Icono, Sello } from '@/features/marfil/piezas';
import { iniciarSesion, leerSesion, mensajeDe, urlFoto } from './api';

const OJO = 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z';

/** Inicio de sesión del panel, con la marca del negocio. */
export function Acceso({ slug, marca, vencida }: { slug: string; marca: { nombre: string; logo: string | null }; vencida: boolean }) {
  const router = useRouter();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [mantener, setMantener] = useState(true);
  const [ver, setVer] = useState(false);
  const [olvido, setOlvido] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [error, setError] = useState('');
  const panel = `/tienda/${slug}/admin`;

  // Con una sesión abierta no hace falta volver a escribir la contraseña.
  useEffect(() => {
    if (leerSesion(slug)) router.replace(panel);
  }, [slug, panel, router]);

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setEntrando(true);
    try {
      await iniciarSesion(slug, usuario.trim(), password, mantener);
      setPassword('');
      router.replace(panel);
    } catch (err) {
      setError(mensajeDe(err));
      setEntrando(false);
    }
  };

  return (
    <div className="marfil p-acceso">
      <aside className="m-oscuro p-acceso-marca">
        <span aria-hidden className="p-acceso-barrido" />
        <Link href={`/tienda/${slug}`} className="relative flex w-max items-center gap-3 py-1 text-[13px] font-medium"><Icono d="M19 12H5M11 6l-6 6 6 6" tamano={16} grosor={2} />Volver a la tienda</Link>
        <div className="p-acceso-texto">
          <Sello nombre={marca.nombre} logo={marca.logo ? urlFoto(marca.logo) : null} tamano={72} />
          <p className="mt-7 text-[11px] font-semibold tracking-[0.26em] text-[#E6CC98]">ADMINISTRACIÓN</p>
          <h1>{marca.nombre}</h1>
          <p className="mt-4 max-w-[380px] text-[15px] leading-[1.6] text-[#B4B7BD]">Administra el catálogo de tu tienda: productos, precios, fotos y la forma en que te ven tus clientes.</p>
          <ul>
            {['Cambios visibles al instante en tu tienda', 'Fotos, precios y categorías en un solo lugar', 'Funciona desde tu celular'].map((t) => <li key={t}><span aria-hidden className="text-[#B08D57]">◆</span>{t}</li>)}
          </ul>
        </div>
        <p className="relative text-[11px] tracking-[0.18em] text-[#9EA1A8]">TIENDA EN LÍNEA POR REAPERSYS</p>
      </aside>
      <main>
        <form onSubmit={(e) => void entrar(e)}>
          <h2 className="m-serif text-[40px] leading-none">Inicia sesión</h2>
          <p className="m-sub !mt-2.5">Usa el usuario y la contraseña que te entregó ReaperSys.</p>
          {vencida && !error && <p role="status" className="m-aviso m-ok mt-5">Tu sesión terminó. Inicia sesión de nuevo.</p>}
          <label className="mt-[30px] block">
            <span className="m-lbl">Usuario</span>
            <input value={usuario} required maxLength={100} autoComplete="username" autoCapitalize="none" spellCheck={false} onChange={(e) => setUsuario(e.target.value)} />
          </label>
          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="acceso-clave" className="m-lbl">Contraseña</label>
              <button type="button" aria-expanded={olvido} aria-controls="acceso-olvido" className="text-[13px] font-medium text-[#80622F] underline" onClick={() => setOlvido((v) => !v)}>¿La olvidaste?</button>
            </div>
            <div className="relative">
              <input id="acceso-clave" type={ver ? 'text' : 'password'} value={password} required maxLength={128} autoComplete="current-password" className="!pr-14" onChange={(e) => setPassword(e.target.value)} />
              <button type="button" aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={ver} className="absolute top-1 right-1 flex h-11 w-11 items-center justify-center rounded-xl text-[#5D6168]" onClick={() => setVer((v) => !v)}><Icono d={OJO} grosor={2} /></button>
            </div>
          </div>
          {olvido && <p id="acceso-olvido" role="status" className="mt-3 rounded-[14px] bg-[#EFECE5] px-4 py-3 text-[13px] leading-normal">Contacta a ReaperSys y te asignarán una contraseña nueva. Por seguridad no se envía por correo.</p>}
          <label className="mt-4 flex items-center gap-2.5 text-[#3F434A]">
            <input type="checkbox" checked={mantener} className="h-[18px] w-[18px] accent-[#15171B]" onChange={(e) => setMantener(e.target.checked)} />
            Mantener la sesión en este dispositivo
          </label>
          {error && <p role="alert" className="m-aviso m-error mt-4">{error}</p>}
          <button type="submit" disabled={entrando} className="m-boton m-negro mt-[26px] w-full !h-[54px] text-[15px]">
            {entrando && <span aria-hidden className="p-giro" />}
            {entrando ? 'Entrando…' : 'Entrar a la administración'}
          </button>
          <p className="mt-[22px] rounded-[14px] bg-[#EFECE5] px-4 py-3.5 text-xs leading-[1.55] text-[#565A61]">Solo el administrador del negocio puede entrar. Tus clientes ven la tienda sin iniciar sesión.</p>
        </form>
      </main>
    </div>
  );
}
