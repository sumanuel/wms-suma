import { notFound } from "next/navigation";
import { EncabezadoFicha, textoAviso } from "@/components/ficha";
import { Tarjeta } from "@/components/ui";
import { requerirPermiso, tienePermiso } from "@/lib/dal";
import { ACCIONES, MODULOS } from "@/lib/nucleo/modulos";
import { FormularioPerfil } from "../../formularios";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function FichaPerfil({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aviso?: string }> }) {
  const ctx = await requerirPermiso("seguridad", "ver");
  const [{ id }, { aviso }] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();
  const p = await ctx.db.perfil.findUnique({ where: { id }, include: { permisos: true } });
  if (!p) notFound();
  const puedeEditar = tienePermiso(ctx, "seguridad", "editar");
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFicha volver="/seguridad/perfiles" textoVolver="Perfiles" titulo={p.nombre} aviso={textoAviso(aviso, { singular: "perfil" })} descripcion={p.esAdministrador ? "Administrador" : undefined} />
      <Tarjeta className="p-5">
        {puedeEditar ? (
          <FormularioPerfil modulos={MODULOS.map((m) => ({ ...m }))} acciones={ACCIONES} perfil={{ id: p.id, nombre: p.nombre, descripcion: p.descripcion ?? "", activo: p.activo, esAdministrador: p.esAdministrador, permisos: p.permisos.map((x) => x.permiso) }} />
        ) : (
          <p className="text-sm text-gris-500">Tienes permiso solo para ver. Permisos: {p.esAdministrador ? "todos" : p.permisos.length}.</p>
        )}
      </Tarjeta>
    </div>
  );
}
