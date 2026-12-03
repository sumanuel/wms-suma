import "server-only";
import { Prisma } from "@/generated/prisma/client";
import type { Db } from "@/lib/tenant";
import { ErrorDeNegocio } from "@/lib/inventario/calidad";
import { generarTemporal, hashear } from "@/lib/nucleo/contrasenas";
import { MODULOS, esPermisoValido } from "@/lib/nucleo/modulos";

// Alta y edición de usuarios y perfiles. Reglas: el correo es único; la contraseña inicial es temporal y se debe cambiar al
// primer ingreso; nadie se desactiva a sí mismo; siempre queda al menos un administrador activo.

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const duplicado = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

function limpiarNombre(v: string, max: number, que: string) {
  const t = v.trim().replace(/\s+/g, " ");
  if (!t) throw new ErrorDeNegocio(`Escribe ${que}.`);
  if (t.length > max) throw new ErrorDeNegocio(`${que[0].toUpperCase()}${que.slice(1)} admite hasta ${max} caracteres.`);
  return t;
}

/** Cuántos administradores activos hay (usuario activo con perfil activo de administrador), sin contar `excepto`. */
async function administradoresActivos(db: Db, excepto?: string) {
  return db.usuario.count({ where: { activo: true, perfil: { activo: true, esAdministrador: true }, ...(excepto ? { id: { not: excepto } } : {}) } });
}

export const listarPerfilesActivos = (db: Db) => db.perfil.findMany({ where: { activo: true }, orderBy: { nombre: "asc" }, select: { id: true, nombre: true } });

export async function crearUsuario(db: Db, d: { email: string; nombre: string; perfilId: string }) {
  const email = d.email.trim().toLowerCase();
  if (!CORREO.test(email) || email.length > 120) throw new ErrorDeNegocio("Escribe un correo válido.");
  const nombre = limpiarNombre(d.nombre, 80, "el nombre");
  const perfil = await db.perfil.findUnique({ where: { id: d.perfilId } });
  if (!perfil || !perfil.activo) throw new ErrorDeNegocio("Elige un perfil activo.");
  const temporal = generarTemporal();
  try {
    const u = await db.usuario.create({ data: { email, nombre, perfilId: perfil.id, hashContrasena: await hashear(temporal), debeCambiarContrasena: true } });
    return { usuario: u, temporal };
  } catch (e) {
    if (duplicado(e)) throw new ErrorDeNegocio("Ya hay un usuario con ese correo.");
    throw e;
  }
}

export async function editarUsuario(db: Db, actorId: string, id: string, d: { nombre: string; perfilId: string; activo: boolean }) {
  const nombre = limpiarNombre(d.nombre, 80, "el nombre");
  const antes = await db.usuario.findUnique({ where: { id }, include: { perfil: true } });
  if (!antes) throw new ErrorDeNegocio("No existe ese usuario.");
  const perfil = await db.perfil.findUnique({ where: { id: d.perfilId } });
  if (!perfil || (!perfil.activo && perfil.id !== antes.perfilId)) throw new ErrorDeNegocio("Elige un perfil activo.");
  if (id === actorId && !d.activo) throw new ErrorDeNegocio("No puedes desactivar tu propio usuario.");
  const seguiraAdmin = d.activo && perfil.activo && perfil.esAdministrador;
  const eraAdmin = antes.activo && antes.perfil.activo && antes.perfil.esAdministrador;
  if (eraAdmin && !seguiraAdmin && (await administradoresActivos(db, id)) === 0) throw new ErrorDeNegocio("Debe quedar al menos un administrador activo.");
  const u = await db.usuario.update({ where: { id }, data: { nombre, perfilId: perfil.id, activo: d.activo } });
  return { antes: { nombre: antes.nombre, perfil: antes.perfil.nombre, activo: antes.activo }, despues: { nombre: u.nombre, perfil: perfil.nombre, activo: u.activo } };
}

/** Pone una contraseña temporal nueva, desbloquea al usuario y cierra sus sesiones abiertas. */
export async function restablecerContrasena(db: Db, id: string) {
  const temporal = generarTemporal();
  const r = await db.usuario.updateMany({
    where: { id },
    data: { hashContrasena: await hashear(temporal), debeCambiarContrasena: true, contrasenaCambiadaEn: new Date(), intentosFallidos: 0, bloqueadoHasta: null },
  });
  if (r.count === 0) throw new ErrorDeNegocio("No existe ese usuario.");
  return temporal;
}

function limpiarPermisos(permisos: string[]) {
  const unicos = [...new Set(permisos)];
  if (unicos.some((p) => !esPermisoValido(p))) throw new ErrorDeNegocio("Hay un permiso que no existe.");
  // Para editar, crear o eliminar hay que poder ver el módulo.
  for (const p of unicos) {
    const [modulo, accion] = p.split(".");
    if (accion !== "ver" && !unicos.includes(`${modulo}.ver`)) throw new ErrorDeNegocio(`En «${MODULOS.find((m) => m.id === modulo)?.nombre ?? modulo}» no se puede ${accion} sin poder ver.`);
  }
  return unicos;
}

export async function crearPerfil(db: Db, d: { nombre: string; descripcion: string; permisos: string[] }) {
  const nombre = limpiarNombre(d.nombre, 60, "el nombre del perfil");
  const permisos = limpiarPermisos(d.permisos);
  try {
    return await db.perfil.create({ data: { nombre, descripcion: d.descripcion.trim().slice(0, 200) || null, permisos: { create: permisos.map((permiso) => ({ permiso })) } } });
  } catch (e) {
    if (duplicado(e)) throw new ErrorDeNegocio("Ya hay un perfil con ese nombre.");
    throw e;
  }
}

export async function editarPerfil(db: Db, id: string, d: { nombre: string; descripcion: string; activo: boolean; permisos: string[] }) {
  const nombre = limpiarNombre(d.nombre, 60, "el nombre del perfil");
  const antes = await db.perfil.findUnique({ where: { id }, include: { permisos: true } });
  if (!antes) throw new ErrorDeNegocio("No existe ese perfil.");
  const permisos = antes.esAdministrador ? [] : limpiarPermisos(d.permisos);
  if (antes.esAdministrador && antes.activo && !d.activo && (await db.perfil.count({ where: { activo: true, esAdministrador: true, id: { not: id } } })) === 0)
    throw new ErrorDeNegocio("Debe quedar al menos un perfil administrador activo.");
  if (!d.activo && antes.activo && (await db.usuario.count({ where: { perfilId: id, activo: true } })) > 0)
    throw new ErrorDeNegocio("Hay usuarios activos con este perfil: cámbiales el perfil antes de desactivarlo.");
  try {
    await db.$transaction(async (tx) => {
      await tx.perfil.update({ where: { id }, data: { nombre, descripcion: d.descripcion.trim().slice(0, 200) || null, activo: d.activo } });
      if (!antes.esAdministrador) {
        await tx.perfilPermiso.deleteMany({ where: { perfilId: id } });
        if (permisos.length) await tx.perfilPermiso.createMany({ data: permisos.map((permiso) => ({ perfilId: id, permiso })) });
      }
    });
  } catch (e) {
    if (duplicado(e)) throw new ErrorDeNegocio("Ya hay un perfil con ese nombre.");
    throw e;
  }
  return { antes: { nombre: antes.nombre, activo: antes.activo, permisos: antes.permisos.length }, despues: { nombre, activo: d.activo, permisos: antes.esAdministrador ? "todos" : permisos.length } };
}
