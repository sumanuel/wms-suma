import { notFound } from "next/navigation";
import { EncabezadoFicha } from "@/components/ficha";
import { Tarjeta, formatearFechaHora } from "@/components/ui";
import { requerirPermiso, tienePermiso } from "@/lib/dal";
import { listarPerfilesActivos } from "@/lib/seguridad/servicio";
import { FormularioUsuario, RestablecerContrasena } from "../formularios";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function FichaUsuario({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await requerirPermiso("seguridad", "ver");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const u = await ctx.db.usuario.findUnique({ where: { id } });
  if (!u) notFound();
  const perfiles = await listarPerfilesActivos(ctx.db);
  if (!perfiles.some((p) => p.id === u.perfilId)) {
    const actual = await ctx.db.perfil.findUnique({ where: { id: u.perfilId }, select: { id: true, nombre: true } });
    if (actual) perfiles.push({ id: actual.id, nombre: `${actual.nombre} (inactivo)` });
  }
  const puedeEditar = tienePermiso(ctx, "seguridad", "editar");
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFicha volver="/seguridad" textoVolver="Usuarios" titulo={u.nombre} descripcion={u.email} />
      {puedeEditar ? (
        <Tarjeta className="p-5">
          <FormularioUsuario perfiles={perfiles} usuario={{ id: u.id, email: u.email, nombre: u.nombre, perfilId: u.perfilId, activo: u.activo, propio: u.id === ctx.usuario.id }} />
        </Tarjeta>
      ) : null}
      <Tarjeta className="flex flex-col gap-3 p-5">
        <h3 className="text-base font-semibold">Acceso</h3>
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-xs text-gris-500">Contraseña cambiada</dt><dd className="font-medium">{u.contrasenaCambiadaEn ? formatearFechaHora(u.contrasenaCambiadaEn) : "Nunca"}</dd></div>
          <div><dt className="text-xs text-gris-500">Debe cambiarla al ingresar</dt><dd className="font-medium">{u.debeCambiarContrasena ? "Sí" : "No"}</dd></div>
          <div><dt className="text-xs text-gris-500">Bloqueo por intentos fallidos</dt><dd className="font-medium">{u.bloqueadoHasta && u.bloqueadoHasta > new Date() ? `Hasta ${formatearFechaHora(u.bloqueadoHasta)}` : "No"}</dd></div>
        </dl>
        {puedeEditar && u.id !== ctx.usuario.id ? <RestablecerContrasena id={u.id} /> : null}
      </Tarjeta>
    </div>
  );
}
