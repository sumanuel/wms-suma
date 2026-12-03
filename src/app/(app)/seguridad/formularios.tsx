"use client";

import Link from "next/link";
import { KeyRound } from "lucide-react";
import { useState } from "react";
import { BotonConfirmar } from "@/components/boton-confirmar";
import { Aviso, claseControl, clasesBoton } from "@/components/ui";
import { useEnvio } from "@/components/usar-envio";
import { guardarPerfil, guardarUsuario, nuevoPerfil, nuevoUsuario, restablecer, type Estado } from "./acciones";

const Campo = ({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1.5"><label htmlFor={id} className="text-[13px] font-medium">{titulo}</label>{children}</div>
);

function Resultado({ estado }: { estado: Estado }) {
  return (
    <>
      {estado.error ? <Aviso tono="error">{estado.error}</Aviso> : null}
      {estado.aviso ? <Aviso tono="exito">{estado.aviso}</Aviso> : null}
      {estado.temporal ? (
        <div className="rounded-lg border border-linea bg-gris-50 p-3 text-sm">
          Contraseña temporal: <code className="select-all rounded bg-white px-2 py-1 font-mono text-[15px] font-semibold">{estado.temporal}</code>
          <p className="mt-1 text-xs text-gris-500">Solo se muestra ahora. Entrégala por un medio seguro.</p>
        </div>
      ) : null}
    </>
  );
}

type PerfilOpcion = { id: string; nombre: string };

export function FormularioUsuario({ perfiles, usuario }: { perfiles: PerfilOpcion[]; usuario?: { id: string; email: string; nombre: string; perfilId: string; activo: boolean; propio: boolean } }) {
  const { estado, pendiente, enviar } = useEnvio<Estado>(usuario ? guardarUsuario.bind(null, usuario.id) : nuevoUsuario, {}, { limpiarSiExito: !usuario });
  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo id="email" titulo="Correo (es el usuario de ingreso)">
          <input id="email" name="email" type="email" required maxLength={120} defaultValue={usuario?.email} disabled={!!usuario} className={claseControl} />
        </Campo>
        <Campo id="nombre" titulo="Nombre"><input id="nombre" name="nombre" required maxLength={80} defaultValue={usuario?.nombre} className={claseControl} /></Campo>
        <Campo id="perfilId" titulo="Perfil">
          <select id="perfilId" name="perfilId" required defaultValue={usuario?.perfilId ?? ""} className={`${claseControl} pr-9`}>
            {!usuario ? <option value="" disabled>Elige un perfil</option> : null}
            {perfiles.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </Campo>
        {usuario ? (
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" name="activo" defaultChecked={usuario.activo} disabled={usuario.propio} />
            Usuario activo{usuario.propio ? " (no puedes desactivarte)" : ""}
            {usuario.propio ? <input type="hidden" name="activo" value="on" /> : null}
          </label>
        ) : null}
      </div>
      <Resultado estado={estado} />
      <div className="flex gap-2">
        <button type="submit" disabled={pendiente} className={clasesBoton("primario")}>{pendiente ? "Guardando…" : usuario ? "Guardar cambios" : "Crear usuario"}</button>
        <Link href="/seguridad" className={clasesBoton("fantasma")}>Volver</Link>
      </div>
    </form>
  );
}

export function RestablecerContrasena({ id }: { id: string }) {
  const [res, setRes] = useState<Estado | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <div>
        <BotonConfirmar etiqueta="Restablecer contraseña" titulo="Restablecer la contraseña" confirmar="Sí, restablecer" variante="peligro" icono={<KeyRound className="size-4" aria-hidden />}
          accion={async () => { const r = await restablecer(id); setRes(r); return r; }}>
          Se genera una contraseña temporal, se desbloquea al usuario y se cierran sus sesiones abiertas.
        </BotonConfirmar>
      </div>
      {res ? <Resultado estado={res} /> : null}
    </div>
  );
}

export type ModuloVista = { id: string; nombre: string; grupo: string };

export function FormularioPerfil({ modulos, acciones, perfil }: {
  modulos: ModuloVista[]; acciones: readonly string[];
  perfil?: { id: string; nombre: string; descripcion: string; activo: boolean; esAdministrador: boolean; permisos: string[] };
}) {
  const { estado, pendiente, enviar } = useEnvio<Estado>(perfil ? guardarPerfil.bind(null, perfil.id) : nuevoPerfil, {});
  const marcados = new Set(perfil?.permisos ?? []);
  const grupos = [...new Set(modulos.map((m) => m.grupo))];
  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo id="nombre" titulo="Nombre del perfil"><input id="nombre" name="nombre" required maxLength={60} defaultValue={perfil?.nombre} className={claseControl} /></Campo>
        <Campo id="descripcion" titulo="Descripción"><input id="descripcion" name="descripcion" maxLength={200} defaultValue={perfil?.descripcion} className={claseControl} /></Campo>
      </div>
      {perfil ? (
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="activo" defaultChecked={perfil.activo} /> Perfil activo</label>
      ) : null}
      {perfil?.esAdministrador ? (
        <Aviso tono="neutro">Este perfil es administrador: tiene todos los permisos y no se pueden cambiar.</Aviso>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-linea">
          <table className="w-full min-w-max text-left text-[13.5px]">
            <thead><tr className="border-b border-linea text-[12.5px] text-gris-500">
              <th scope="col" className="px-3 py-2.5 font-medium">Módulo</th>
              {acciones.map((a) => <th key={a} scope="col" className="px-3 py-2.5 text-center font-medium capitalize">{a}</th>)}
            </tr></thead>
            <tbody>
              {grupos.map((g) => (
                <GrupoPermisos key={g} grupo={g} modulos={modulos.filter((m) => m.grupo === g)} acciones={acciones} marcados={marcados} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Resultado estado={estado} />
      <div className="flex gap-2">
        <button type="submit" disabled={pendiente} className={clasesBoton("primario")}>{pendiente ? "Guardando…" : perfil ? "Guardar cambios" : "Crear perfil"}</button>
        <Link href="/seguridad/perfiles" className={clasesBoton("fantasma")}>Volver</Link>
      </div>
    </form>
  );
}

function GrupoPermisos({ grupo, modulos, acciones, marcados }: { grupo: string; modulos: ModuloVista[]; acciones: readonly string[]; marcados: Set<string> }) {
  return (
    <>
      <tr className="bg-gris-50"><th colSpan={acciones.length + 1} scope="colgroup" className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-gris-500">{grupo}</th></tr>
      {modulos.map((m) => (
        <tr key={m.id} className="border-b border-linea last:border-0">
          <th scope="row" className="px-3 py-2 font-medium">{m.nombre}</th>
          {acciones.map((a) => (
            <td key={a} className="px-3 py-2 text-center">
              <input type="checkbox" name="permisos" value={`${m.id}.${a}`} defaultChecked={marcados.has(`${m.id}.${a}`)} aria-label={`${m.nombre}: ${a}`} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
