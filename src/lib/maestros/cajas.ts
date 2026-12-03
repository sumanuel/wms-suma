import type { Delegado, Maestro } from "./tipos";

export const cajas: Maestro = {
  id: "cajas",
  modulo: "cajas",
  ruta: "/cajas",
  entidad: "tiposdecaja",
  singular: "tipo de caja",
  plural: "tipos de caja",
  genero: "el",
  delegado: (db) => db.tiposdecaja as unknown as Delegado,
  clave: { campo: "tipo_caja" },
  campos: [
    { nombre: "tipo_caja", etiqueta: "Código del tipo de caja", tipo: "texto", max: 50, requerido: true, soloCrear: true, ayuda: "No se puede cambiar después." },
    { nombre: "descripcioncaja", etiqueta: "Descripción", tipo: "texto", max: 100, ancho: 2 },
    { nombre: "largo", etiqueta: "Largo", tipo: "decimal" },
    { nombre: "ancho", etiqueta: "Ancho", tipo: "decimal" },
    { nombre: "alto", etiqueta: "Alto", tipo: "decimal" },
    { nombre: "volumen", etiqueta: "Volumen", tipo: "decimal" },
    { nombre: "peso", etiqueta: "Peso", tipo: "decimal" },
    { nombre: "factor", etiqueta: "Factor", tipo: "entero" },
  ],
  columnas: [
    { id: "tipo", titulo: "Tipo de caja", campo: "tipo_caja", fija: true },
    { id: "descripcion", titulo: "Descripción", campo: "descripcioncaja" },
    { id: "largo", titulo: "Largo", campo: "largo", alinear: "derecha" },
    { id: "ancho", titulo: "Ancho", campo: "ancho", alinear: "derecha" },
    { id: "alto", titulo: "Alto", campo: "alto", alinear: "derecha" },
    { id: "volumen", titulo: "Volumen", campo: "volumen", alinear: "derecha" },
    { id: "peso", titulo: "Peso", campo: "peso", alinear: "derecha" },
    { id: "factor", titulo: "Factor", campo: "factor", alinear: "derecha", oculta: true },
  ],
  busqueda: { texto: "Buscar por tipo o descripción", campos: ["tipo_caja", "descripcioncaja"] },
  orden: { columna: "tipo", dir: "asc" },
  titulo: (f) => String(f.tipo_caja),
  descripcion: (f) => String(f.descripcioncaja ?? ""),
  mensajeDependientes: "No se puede eliminar: hay cajas o valores logísticos que usan este tipo.",
};

// Costos fijos por tipo de caja y transportador (t_ins_valoresfijosxempaque): lo que cuesta empacar y enviar en cada caja.
export const costosEmpaque: Maestro = {
  id: "costos-empaque",
  modulo: "cajas",
  ruta: "/cajas/costos",
  entidad: "t_ins_valoresfijosxempaque",
  singular: "costo por empaque",
  plural: "costos por empaque",
  genero: "el",
  delegado: (db) => db.insValoresfijosxempaque as unknown as Delegado,
  clave: { campo: "id", numerica: true, autogenerada: true },
  campos: [
    { nombre: "tipodecaja", etiqueta: "Tipo de caja", tipo: "texto", max: 50, requerido: true, ayuda: "Código de un tipo de caja existente." },
    { nombre: "transportadora", etiqueta: "Transportador", tipo: "texto", max: 50, ayuda: "Nombre exacto del transportador; vacío si vale para todos." },
    { nombre: "componentecosto", etiqueta: "Componente de costo", tipo: "decimal" },
    { nombre: "costo", etiqueta: "Costo", tipo: "decimal", requerido: true },
  ],
  columnas: [
    { id: "caja", titulo: "Tipo de caja", campo: "tipodecaja", fija: true },
    { id: "transportador", titulo: "Transportador", campo: "transportadora" },
    { id: "componente", titulo: "Componente", campo: "componentecosto", alinear: "derecha" },
    { id: "costo", titulo: "Costo", campo: "costo", alinear: "derecha" },
  ],
  busqueda: { texto: "Buscar por tipo de caja o transportador", campos: ["tipodecaja", "transportadora"] },
  orden: { columna: "caja", dir: "asc" },
  titulo: (f) => `${f.tipodecaja}${f.transportadora ? ` · ${f.transportadora}` : ""}`,
  descripcion: (f) => `Costo ${f.costo ?? "—"}`,
  validar: async (db, datos) => {
    const errores: Record<string, string> = {};
    const caja = String(datos.tipodecaja ?? "");
    if (caja && !(await db.tiposdecaja.findUnique({ where: { tipo_caja: caja }, select: { tipo_caja: true } }))) errores.tipodecaja = "No existe un tipo de caja con ese código.";
    const t = datos.transportadora ? String(datos.transportadora) : "";
    if (t && !(await db.transportador.findUnique({ where: { transportador: t }, select: { transportador: true } }))) errores.transportadora = "No existe un transportador con ese nombre.";
    return Object.keys(errores).length ? errores : null;
  },
};
