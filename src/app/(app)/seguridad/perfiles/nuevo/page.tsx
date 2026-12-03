import { EncabezadoFicha } from "@/components/ficha";
import { Tarjeta } from "@/components/ui";
import { requerirPermiso } from "@/lib/dal";
import { ACCIONES, MODULOS } from "@/lib/nucleo/modulos";
import { FormularioPerfil } from "../../formularios";

export default async function NuevoPerfil() {
  await requerirPermiso("seguridad", "crear");
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFicha volver="/seguridad/perfiles" textoVolver="Perfiles" titulo="Nuevo perfil" descripcion="Marca qué puede hacer el perfil en cada módulo. Para editar, crear, eliminar o exportar también hay que poder ver." />
      <Tarjeta className="p-5"><FormularioPerfil modulos={MODULOS.map((m) => ({ ...m }))} acciones={ACCIONES} /></Tarjeta>
    </div>
  );
}
