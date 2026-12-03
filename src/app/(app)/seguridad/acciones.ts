"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requerirPermisoAccion } from "@/lib/dal";
import { registrarCambio } from "@/lib/auditoria";
import { ErrorDeNegocio } from "@/lib/inventario/calidad";
import { crearPerfil, crearUsuario, editarPerfil, editarUsuario, restablecerContrasena } from "@/lib/seguridad/servicio";

export type Estado = { error?: string; aviso?: string; temporal?: string };
const falla = (e: unknown): Estado => { if (e instanceof ErrorDeNegocio) return { error: e.message }; throw e; };
const texto = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function nuevoUsuario(_p: Estado, form: FormData): Promise<Estado> {
  const { db, usuario } = await requerirPermisoAccion("seguridad", "crear");
  try {
    const r = await crearUsuario(db, { email: texto(form, "email"), nombre: texto(form, "nombre"), perfilId: texto(form, "perfilId") });
    await registrarCambio(db, { usuarioId: usuario.id, entidad: "usuario", entidadId: r.usuario.id, accion: "crear", despues: { email: r.usuario.email, nombre: r.usuario.nombre, perfilId: r.usuario.perfilId } });
    revalidatePath("/seguridad");
    return { aviso: `Usuario ${r.usuario.email} creado. Entrégale esta contraseña temporal: la cambiará al ingresar.`, temporal: r.temporal };
  } catch (e) {
    return falla(e);
  }
}

export async function guardarUsuario(id: string, _p: Estado, form: FormData): Promise<Estado> {
  const { db, usuario } = await requerirPermisoAccion("seguridad", "editar");
  try {
    const r = await editarUsuario(db, usuario.id, id, { nombre: texto(form, "nombre"), perfilId: texto(form, "perfilId"), activo: form.get("activo") === "on" });
    await registrarCambio(db, { usuarioId: usuario.id, entidad: "usuario", entidadId: id, accion: "editar", antes: r.antes, despues: r.despues });
  } catch (e) {
    return falla(e);
  }
  revalidatePath("/seguridad");
  return { aviso: "Se guardaron los cambios." };
}

export async function restablecer(id: string): Promise<Estado> {
  const { db, usuario } = await requerirPermisoAccion("seguridad", "editar");
  try {
    const temporal = await restablecerContrasena(db, id);
    await registrarCambio(db, { usuarioId: usuario.id, entidad: "usuario", entidadId: id, accion: "otro", despues: { cambio: "contrasena restablecida" } });
    return { aviso: "Contraseña restablecida. Sus sesiones abiertas se cerraron y deberá cambiarla al ingresar.", temporal };
  } catch (e) {
    return falla(e);
  }
}

function permisosDe(form: FormData) {
  return form.getAll("permisos").map(String);
}

export async function nuevoPerfil(_p: Estado, form: FormData): Promise<Estado> {
  const { db, usuario } = await requerirPermisoAccion("seguridad", "crear");
  let id: string;
  try {
    const p = await crearPerfil(db, { nombre: texto(form, "nombre"), descripcion: texto(form, "descripcion"), permisos: permisosDe(form) });
    await registrarCambio(db, { usuarioId: usuario.id, entidad: "perfil", entidadId: p.id, accion: "crear", despues: { nombre: p.nombre, permisos: permisosDe(form).length } });
    id = p.id;
  } catch (e) {
    return falla(e);
  }
  revalidatePath("/seguridad/perfiles");
  redirect(`/seguridad/perfiles/${id}?aviso=creado`);
}

export async function guardarPerfil(id: string, _p: Estado, form: FormData): Promise<Estado> {
  const { db, usuario } = await requerirPermisoAccion("seguridad", "editar");
  try {
    const r = await editarPerfil(db, id, { nombre: texto(form, "nombre"), descripcion: texto(form, "descripcion"), activo: form.get("activo") === "on", permisos: permisosDe(form) });
    await registrarCambio(db, { usuarioId: usuario.id, entidad: "perfil", entidadId: id, accion: "editar", antes: r.antes, despues: r.despues });
  } catch (e) {
    return falla(e);
  }
  revalidatePath("/seguridad/perfiles");
  revalidatePath("/seguridad");
  return { aviso: "Se guardaron los cambios. Rigen en la próxima página que abra cada usuario." };
}
