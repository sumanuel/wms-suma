import { EncabezadoFicha } from "@/components/ficha";
import { Tarjeta } from "@/components/ui";
import { requerirPermiso } from "@/lib/dal";
import { listarPerfilesActivos } from "@/lib/seguridad/servicio";
import { FormularioUsuario } from "../formularios";

export default async function NuevoUsuario() {
  const { db } = await requerirPermiso("seguridad", "crear");
  const perfiles = await listarPerfilesActivos(db);
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFicha volver="/seguridad" textoVolver="Usuarios" titulo="Nuevo usuario" descripcion="Se crea con una contraseña temporal que el usuario debe cambiar al ingresar por primera vez." />
      <Tarjeta className="p-5"><FormularioUsuario perfiles={perfiles} /></Tarjeta>
    </div>
  );
}
