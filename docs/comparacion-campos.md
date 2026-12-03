# Comparación de campos: sistema original vs. WMS web

> Generado el 2026-12-02. Compara, por módulo, los campos de las pantallas del WMS de escritorio (VB.NET, `ProyectoHumax`) con los de las pantallas migradas (`wms-web`).

## Cómo se hizo

- **Origen:** se leyeron los 134 formularios (`*.Designer.vb` y el código de cada uno): etiquetas, casillas, columnas de cuadrículas y controles de captura. Los ~40 formularios `frmC*` son listas genéricas cuyo contenido sale de un procedimiento almacenado; en esos casos se compararon las **columnas de la tabla** que respalda la lista.
- **Web:** se leyeron las definiciones de campos y columnas (`campos.ts`, maestros, listados, fichas y formularios) y el esquema Prisma, que conserva las tablas y columnas del sistema original.
- **Alcance:** campos que el usuario ve o captura. No se comparan botones de navegación, mapas gráficos ni formularios de prueba (`frmPrueba`, `frmStartHiden`, `MDIParent1`).
- **Límite:** la comparación es de campos, no de reglas de negocio; esas están en `docs/mapa-sps.md` y `PLAN-MIGRACION.md`.

**Leyenda:** ✅ migrado · ⚠️ parcial o distinto · ❌ falta en la web · ➖ no aplica (ERP, hardware, herencia de fábrica o decisión de diseño).

## Resumen por módulo

| Módulo | ✅ | ⚠️ | ❌ | ➖ | Cobertura* |
|---|---:|---:|---:|---:|---:|
| [Artículos, referencias y datos logísticos del artículo](#articulos) | 20 | 0 | 9 | 3 | 69 % |
| [Bodegas, zonas y ubicaciones](#ubicaciones) | 19 | 4 | 7 | 2 | 70 % |
| [Clientes, sedes, proveedores, ciudades y empleados](#terceros) | 6 | 2 | 3 | 2 | 64 % |
| [Tipos de caja, costos fijos y transporte](#cajas) | 7 | 0 | 4 | 0 | 64 % |
| [Inventario, lotes y calidad](#inventario) | 15 | 5 | 11 | 2 | 56 % |
| [Recepción y órdenes de compra](#recepcion) | 6 | 2 | 2 | 1 | 70 % |
| [Pedidos](#pedidos) | 13 | 1 | 5 | 3 | 71 % |
| [Planeación de picking y prepacking](#picking) | 13 | 4 | 9 | 2 | 58 % |
| [Aduana (empaque de salida)](#aduana) | 10 | 3 | 7 | 2 | 58 % |
| [Despacho y guías de transporte](#despacho) | 12 | 3 | 6 | 1 | 64 % |
| [Pallets, SSCC y etiquetas](#pallets) | 8 | 2 | 2 | 0 | 75 % |
| [Conteo de inventario](#conteo) | 10 | 0 | 5 | 1 | 67 % |
| [Indicadores, reportes y consultas dinámicas](#indicadores) | 7 | 3 | 1 | 2 | 77 % |
| [Seguridad y administración](#seguridad) | 5 | 2 | 6 | 0 | 46 % |
| [Terminal móvil (lector)](#movil) | 4 | 3 | 0 | 0 | 79 % |
| **Total** | **155** | **34** | **77** | **21** | **65 %** |

\* Cobertura = (✅ + ½·⚠️) ÷ (✅ + ⚠️ + ❌); no cuenta ➖. Es un indicador de orden de magnitud, no una medida exacta: cada fila pesa igual aunque unas sean más importantes que otras.

## Lo más importante que falta

Ordenado por el efecto en la operación diaria (a mi criterio; conviene validarlo con quien usa el sistema):

1. ~~**Alta y edición de usuarios y perfiles en pantalla**~~ — **Hecho** (plan 11.30). _(Seguridad)_
2. **Maestros sin pantalla** — **Hecho el 2026-12-02 (plan 11.31):** ciudades DANE, empleados, costos por empaque, orden de ruta y bloqueo de ubicación. **Pendiente:** zonas y zonas por empleado (clave compuesta, sin maestro propio) y motivos de rechazo (no hay tabla de motivos; va con la calidad del lote). _(Bodegas, Terceros, Cajas)_
3. **Calidad del lote** — **Hecho el 2026-12-03 (plan 11.32):** quién autorizó y motivo del rechazo. **Pendiente:** falta liberar por rango de cajas y el alta/edición manual de un lote. _(Inventario)_
4. **Trazabilidad de una caja** — El movimiento se registra pero no se puede consultar la historia de una caja ni de un lote por referencia. _(Inventario)_
5. **Registro sanitario, vigencia (días proveedor/CEDI) y volumetría del artículo** — Existen las columnas; no hay pantalla. Afectan el recibo (vida útil mínima) y la capacidad de las cajas. _(Artículos)_
6. **Picking: método de asignación, varios pedidos por picking, meses límite y hoja impresa** — El original permitía elegir cómo asignar, consolidar pedidos y exigir vigencia mínima al cliente. _(Picking)_
7. **Aduana: seriales, manifiestos/garantías, peso real de la caja y edición de cajas cerradas** — Para clientes que controlan por serial o entregan documentos con la caja. _(Aduana)_
8. **Guía de transporte: código DANE, e-mail, medidas, «dice contener» y liquidación del flete con tarifas** — La guía queda incompleta para enviar a un transportador sin captura manual; el flete se escribe a mano. _(Despacho)_
9. **Correo saliente (avisos de despacho, guías, enlaces)** — El original enviaba correos; la web no tiene correo. _(Seguridad y administración)_
10. **Equivalencias de caja master y recepción por archivo EDI** — Sin ellas no se recibe ni se pickea por caja contenedora. _(Recepción, Picking)_

## No migrado por diseño

- **Hardware:** aduana por PLC y lectura de montacargas → agente local aparte (plan, fase 9).
- **Integraciones externas:** Servientrega, Pricat, ERP (SIESA: pedido ERP, comparativos, llevar lotes), facturación y contabilidad.
- **Herencia de fábrica de calzado:** tallas/colores, órdenes de producción, numeración de lotes.
- **SQL libre:** consultas dinámicas y procesos extendidos por formulario (riesgo de seguridad); se reemplazan por Indicadores y exportación a Excel.
- **Mapa gráfico y simuladores** (modelo de colas, simulador de picking).

## Detalle por módulo

<a id="articulos"></a>
### Artículos, referencias y datos logísticos del artículo

**Originales:** `frmCArticulos`, `FrmCReferencias`, `frmVigenciaArticulos`, `FrmMRegistroSanitario`, `frmRegistroSanitarioxLote`, `frmMCalculoVolumen`, `FrmMLogisticasXCaja` · tablas `t_detalle_referencia`, `t_ins_referencias`, `t_ins_registo_sanitario`, `t_ins_volumenesxean`, `t_vbles_logisticasxcaja`  
**Migrado en:** Web: `/articulos` (ficha, alta, edición, referencias) e importación por planilla.  
**Conteo:** ✅ 20 · ⚠️ 0 · ❌ 9 · ➖ 3

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmCArticulos (t_detalle_referencia) | Código de barras (productoean) | Código de barras (EAN) | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Descripción | Descripción | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Referencia (codigoreferencia) | Referencia | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Presentación | Presentación | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Nombre comercial / Laboratorio / Registro INVIMA | Nombre comercial · Laboratorio · Registro INVIMA | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Unidades de medida 1 y 2 | Unidad de medida 1 y 2 | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Cantidad por empaque | Cantidad por empaque | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Tipo de empaque / Tipo de mercado / Dimensión | Tipo de empaque · Tipo de mercado · Dimensión | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Peso y volumen (hrpeso, hrvolumen) | Peso · Volumen | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Costo / IVA | Costo · IVA (%) | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Stock mínimo y máximo | Stock mínimo · Stock máximo | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Categoría / Clase / Tipo | Categoría · Clase · Tipo | ✅ |  |
| frmCArticulos (t_detalle_referencia) | Bodega, Inventariable, Estado, Facturable | Bodega · Inventariable · Estado · Se puede facturar | ✅ |  |
| frmCArticulos | Prioridad de rotación del artículo (prioridadrotacion) | — | ❌ | El campo existe en la tabla; hoy la rotación se define por ubicación. |
| frmCArticulos | Foto del artículo (img_articulo) | — | ❌ |  |
| frmCArticulos | Pedido automático, Fracción, Compuesto, Descuento distribuidor, Costo inicial/promedio, Campo1/2, Código panorama contable, PUC | — | ➖ | Heredados del ERP/contabilidad; no los usa ninguna operación del WMS. |
| frmCArticulos | Descripción de talla / color (descripciontalla, descripcioncolor) | — | ➖ | Herencia de calzado. |
| FrmCReferencias (t_ins_referencias) | Código y nombre de la referencia | Código de la referencia · Nombre | ✅ |  |
| FrmCReferencias (t_ins_referencias) | Línea, Colección, Categoría, Tipo de producto | Línea · Colección · Categoría · Tipo de producto | ✅ |  |
| FrmCReferencias (t_ins_referencias) | Grupo terapéutico, Principio activo | Grupo terapéutico · Principio activo | ✅ |  |
| FrmCReferencias (t_ins_referencias) | Tallas, Dimensión, Posición arancelaria, Código de muestra | Tallas · Dimensión · Posición arancelaria · Código de muestra | ✅ |  |
| FrmCReferencias (t_ins_referencias) | Tipo de referencia, Vida útil (meses), Precio de venta, Observaciones | Tipo de referencia · Vida útil (meses) · Precio de venta · Observaciones | ✅ |  |
| FrmCReferencias (t_ins_referencias) | Referencia del fabricante | Referencia del fabricante | ✅ |  |
| FrmCReferencias | Foto / hiperfoto | — | ❌ |  |
| FrmCReferencias | Lote y año próximos, ceros, abuelo, unido, confirmar | — | ➖ | Numeración de lotes de fábrica; no se usa. |
| frmVigenciaArticulos | Cantidad por empaque · Peso · Volumen | Campos del artículo | ✅ |  |
| frmVigenciaArticulos | Días de vigencia del proveedor (diasvigenciaproveedor) | — | ❌ | Columna existente (`t_detalle_refencia_cv`); sin pantalla. Sirve para rechazar recibos con poca vida útil. |
| frmVigenciaArticulos | Días de vigencia en el CEDI (diasvigenciacedi) | — | ❌ | Idem: vida útil mínima al despachar. |
| FrmMRegistroSanitario | Registro sanitario, referencia, país, fecha de registro, fecha de vencimiento, estado | Solo el texto «Registro INVIMA» en el artículo | ❌ | Falta el maestro con vigencia y país (`t_ins_registo_sanitario`). |
| frmRegistroSanitarioxLote | Lote (num. control) ↔ registro sanitario | — | ❌ | Trazabilidad sanitaria por lote. |
| frmMCalculoVolumen | EAN, figura geométrica, longitud de arista, altura, radio, ancho, largo, % desperdicio, área base, área total, volumen | Volumen escrito a mano en el artículo | ❌ | Falta la calculadora de volumetría (`t_ins_volumenesxean`). |
| FrmMLogisticasXCaja | Número de control + 5 variables logísticas por caja (vbl1…vbl5) | — | ❌ | Variables libres por caja (`t_vbles_logisticasxcaja`). |

<a id="ubicaciones"></a>
### Bodegas, zonas y ubicaciones

**Originales:** `frmCBodegas`, `frmCBodegasEnMapas`, `DatosZona`, `frmCoordenadasUbicacion`, `frmMUbicacionesEan`, `FrmUbicarEan`, `frmAsignacionUbicacionxCaja`, `frmMostrarElementosEnUbicacion`, `FrmInventarioUbicaciones`, `FrmMZonasEmpleado` · tablas `t_ins_bodega`, `t_ins_coordenadas`, `t_ins_mapas_wms`, `t_pic_ubicacionesfijasxean`, `t_ins_zona_empleado`  
**Migrado en:** Web: `/bodegas`, `/ubicaciones` (ubicaciones, ubicaciones fijas, existencias por ubicación).  
**Conteo:** ✅ 19 · ⚠️ 4 · ❌ 7 · ➖ 2

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmCBodegas (t_ins_bodega) | Bodega (código) | Código de la bodega | ✅ |  |
| frmCBodegas (t_ins_bodega) | Descripción | Descripción | ✅ |  |
| frmCBodegas (t_ins_bodega) | Ubicación física (ubicacionf_c) | Ubicación física | ✅ |  |
| frmCBodegas (t_ins_bodega) | Regional, Centro de costo, Tipo de bodega | Regional · Centro de costo · Tipo de bodega | ✅ |  |
| frmCBodegas (t_ins_bodega) | Cerrada (prcierre) | Cerrada para movimientos | ✅ |  |
| frmCBodegas | Imagen del mapa (imgmapa) | — | ➖ | El mapa gráfico no se migró. |
| frmCoordenadasUbicacion (t_ins_coordenadas) | Ubicación | Código de la ubicación | ✅ |  |
| frmCoordenadasUbicacion (t_ins_coordenadas) | Bodega, Zona, Fila, Columna, Piso | Bodega · Zona · Fila · Columna · Piso o nivel | ✅ |  |
| frmCoordenadasUbicacion (t_ins_coordenadas) | Posición X y Z | Posición X · Posición Z | ✅ |  |
| frmCoordenadasUbicacion (t_ins_coordenadas) | Capacidad cúbica y de peso | Capacidad cúbica · Capacidad de peso | ✅ |  |
| frmCoordenadasUbicacion (t_ins_coordenadas) | Distancia al punto de referencia, Prioridad de rotación, Tipo de producto | Distancia al punto · Prioridad de rotación · Tipo de producto | ✅ |  |
| frmCoordenadasUbicacion | Orden de ruta de picking (`nro`, `orden`) | Campo «Orden en la ruta de picking» de la ubicación | ✅ | Hecho el 2026-12-02. |
| frmAsignacionUbicacionxCaja | Bloquear ubicación (`seleccion`) | Campo «Bloqueada» de la ubicación | ✅ | Hecho el 2026-12-02. |
| frmCoordenadasUbicacion | Cara, centro, túnel, SLT, ocupación (campos del mapa 3D) | — | ➖ | Solo los usa el mapa gráfico. |
| DatosZona / t_ins_mapas_wms | Zona: bodega, código de zona, descripción, imagen, «es zona final» | La zona es solo un texto de la ubicación | ❌ | No hay maestro de zonas. |
| frmMUbicacionesEan / frm_Movil_AlmacenaUbicacionesFijas | EAN y ubicaciones fijas 1 a 5 | Código de barras del artículo · Ubicación 1…5 | ✅ |  |
| frmMUbicacionesEan / frm_Movil_AlmacenaUbicacionesFijas | Bodega | Bodega | ✅ |  |
| frmMUbicacionesEan / frm_Movil_AlmacenaUbicacionesFijas | Saldo, entradas, salidas, reservas por ubicación | Existencias por ubicación (Entradas · Salidas · Reservas · Saldo) | ✅ |  |
| frm_Movil_AlmacenaUbicacionesFijas | Asignar ubicaciones fijas desde el lector | Solo en escritorio | ⚠️ | En el lector hay «almacenar» dirigido, no la asignación de ubicaciones fijas. |
| frmMostrarElementosEnUbicacion | Caja | Caja | ✅ |  |
| frmMostrarElementosEnUbicacion | Descripción, EAN | Artículo · Código de barras | ✅ |  |
| frmMostrarElementosEnUbicacion | Lote | Lote | ✅ |  |
| frmMostrarElementosEnUbicacion | Saldo | Saldo | ✅ |  |
| frmMostrarElementosEnUbicacion | Fecha de vencimiento | Vence | ✅ |  |
| frmMostrarElementosEnUbicacion | Ubicación | Ubicación | ✅ |  |
| frmMostrarElementosEnUbicacion | Fecha de ingreso | — | ❌ |  |
| frmMostrarElementosEnUbicacion | Proveedor | — (solo en lotes) | ⚠️ |  |
| frmMostrarElementosEnUbicacion | Unidad de medida | — | ❌ |  |
| frmMostrarElementosEnUbicacion | Días por vencer | Filtro «Vencen en 30 días» (no la cifra) | ⚠️ |  |
| FrmInventarioUbicaciones | Inicializar zona/ubicación · Reconstruir saldos de cajas · Conteos aleatorios (tipo, bodega, código, autoriza) | — | ❌ | Herramientas de mantenimiento; el conteo programado (ver Conteo) cubre parte. |
| FrmMZonasEmpleado | Empleado, turno, zona, estado (zonas por empleado) | — | ❌ | Asignación de pickeadores por zona; el picking web no la usa. |
| VisorEstadisticoZona / FrmEstadisticasZona | Ubicaciones ocupadas/reservadas/libres, unidades, %, capacidad cúbica y de peso por zona | Indicador «Ocupación por zona» (ubicaciones, ocupadas, libres, %, cajas, unidades) | ⚠️ | Faltan reservadas y la capacidad cúbica/peso ocupada. |

<a id="terceros"></a>
### Clientes, sedes, proveedores, ciudades y empleados

**Originales:** `frmCProveedores`, `frmCProvedores`, `frmCProveedoresActivos`, `frmCCiudades`, `frmCEmpleados`, `FrmCusuarios` · tablas `t_clientes`, `t_clientes_direcciones`, `t_codigos_ciudad_dane`, `templeados`  
**Migrado en:** Web: `/terceros` (clientes; sedes y proveedores).  
**Conteo:** ✅ 6 · ⚠️ 2 · ❌ 3 · ➖ 2

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| t_clientes | NIT, nombre/razón social, nombre corto, tipo, canal, actividad económica, nombres y apellidos | NIT · Razón social · Nombre corto · Tipo · Canal · Actividad · Primer/segundo nombre y apellido | ✅ |  |
| t_clientes | Teléfono 1 y 2, celular, correo, dirección, ciudad, departamento, país | Teléfono · Teléfono 2 · Celular · Correo · Dirección · Ciudad · Departamento · País | ✅ |  |
| t_clientes | Vendedor, cupo asignado, plazo de pago, activo, bloqueado, observaciones | Vendedor · Cupo asignado · Plazo de pago · Activo · Bloqueado · Observaciones | ✅ |  |
| t_clientes | Contacto 1 (nombre, teléfono, correo) | Contacto principal · Teléfono · Correo del contacto | ✅ |  |
| t_clientes | Contactos 2 a 7 (nombre, cargo, teléfono, dirección, correo) | — | ❌ | Solo se maneja un contacto. |
| t_clientes | Teléfono 3, fax, mercado, zona del cliente, tipo de documento, imagen | — | ⚠️ | Campos menores sin pantalla. |
| t_clientes | Descuentos y plazos 1–3 (dto1/2/3, plazo2/3) | — | ➖ | Condiciones comerciales de facturación (ERP). |
| t_clientes_direcciones | Sede: nombre, dirección, ciudad, teléfono, contacto, zona, ruta, transportadora, vendedor, activa | Sede · Dirección · Ciudad · Teléfono · Contacto · Zona · Ruta · Transportadora · Vendedor · Activa | ✅ |  |
| t_clientes_direcciones | Es proveedor activo, se puede facturar, observaciones | Es proveedor activo · Se puede facturar · Observaciones | ✅ |  |
| t_clientes_direcciones | Preferencia de despacho (prefdespacho), tipo de proveedor (tipoprov), promotor, requiere orden de compra, cobra seguro de transporte | — | ⚠️ | Algunos afectan el despacho; no hay pantalla. |
| t_clientes_direcciones | Impuestos, retenciones, lista de precios, cuenta contable, moneda de facturación (ivac, rtfte, lprecio, puc…) | — | ➖ | Contabilidad/ERP. |
| frmCCiudades | Ciudades y departamentos DANE (código, nombre) | Maestro «Ciudades» (código DANE, ciudad, departamento) | ⚠️ | Hecho el 2026-12-02; la guía aún no toma el código DANE de este maestro. |
| frmCEmpleados / templeados | Empleado: nombre, apellidos, cédula, teléfono, turno, área, estado… | Maestro «Empleados» (nombre, apellidos, cédula, teléfono, dirección, área, turno, ingreso, activo) | ⚠️ | Hecho el 2026-12-02; nómina y salud no se migran. El pickeador sigue siendo texto en el picking. |

<a id="cajas"></a>
### Tipos de caja, costos fijos y transporte

**Originales:** `FrmMTiposDeCaja`, `frmCTipoDeCaja`, `frmMvaloresFijosxEmpaque`, `frmCajaPOD`, `frmCTransportadores`, `frmMtarifasTransportexTransportador`, `frmCTarifasTransportexTransportador` · tablas `tiposdecaja`, `t_ins_valoresfijosxempaque`, `t_transportador`, `t_ins_tarifasdetransporte`  
**Migrado en:** Web: `/cajas`, `/transporte` (transportadores y tarifas).  
**Conteo:** ✅ 7 · ⚠️ 0 · ❌ 4 · ➖ 0

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| FrmMTiposDeCaja | Tipo de caja, descripción, peso, alto, ancho, largo, volumen | Código · Descripción · Peso · Alto · Ancho · Largo · Volumen (y Factor) | ✅ |  |
| FrmMTiposDeCaja | Asociar imagen | — | ❌ |  |
| frmMvaloresFijosxEmpaque | Tipo de caja, transportadora, componente de costo, costo | Maestro «Costos por empaque» | ⚠️ | Hecho el 2026-12-02; falta usarlo en la liquidación del envío. |
| frmCajaPOD | Cajas POD: pisos, columnas, número de caja (crear e imprimir) | — | ❌ | Estructuras tipo estantería móvil (`t_ins_coordenadas_pods`). |
| t_transportador | Transportador, NIT, estado, dirección, bodega, teléfonos 1 y 2 | Nombre · NIT · Activo · Dirección · Bodega · Teléfono 1 y 2 | ✅ |  |
| t_transportador | Código de cuenta cliente, valor del acuerdo | Código de cuenta cliente · Valor del acuerdo | ✅ |  |
| t_transportador | Peso máximo 1 y 2, peso volumétrico 1 y 2, restricción de carga | Peso máximo 1/2 · Peso volumétrico 1/2 · Restricción de carga | ✅ |  |
| t_transportador | Último número de guía, reporte, usuario del servicio web, vínculo de rastreo | Último número de guía · Reporte · Usuario del servicio · Vínculo de rastreo | ✅ |  |
| frmMtarifasTransportexTransportador | Ciudad origen, ciudad destino, transportadora, tipo de población, valor | Transportador · Ciudad de origen · Ciudad de destino · Tipo de población · Valor | ✅ |  |
| frmMtarifasTransportexTransportador | Importar tarifas desde archivo plano | Importar maestros (planilla .xlsx/.csv) | ✅ | Cambia el formato (planilla en vez de texto delimitado). |
| FrmLiquidacionEnvioPicking | Liquidación del envío: picking, transportador, costo calculado | Flete escrito a mano al despachar | ❌ | No se calcula el costo con tarifas y costos fijos (`t_aduana_envio_liquidado`). |

<a id="inventario"></a>
### Inventario, lotes y calidad

**Originales:** `frmMLotes`, `frmCLotes*`, `frmStatusMaterial`, `frmLotesProductosVencer`, `frmInventariosxEAN`, `frmAjusteDeReservas`, `frmCantidadesxCaja`, `frmMovimientoCaja`, `frmMovimientoArticuloDialog`, `frmMCajas`, `frmCajaContenedora`, `frmGenerarCajas`, `frmGenerarLotes` · tablas `t_maestro_lote_pt`, `t_historia_status_calidad`, `t_historia_status_rechazo`, `t_pic`, `t_entradas_ras`  
**Migrado en:** Web: `/inventario` (existencias, cajas, lotes, ajustes, carga inicial).  
**Conteo:** ✅ 15 · ⚠️ 5 · ❌ 11 · ➖ 2

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmMLotes | Num. control (id del lote) | Lote (id) | ✅ |  |
| frmMLotes | Artículo | Artículo · Código de barras | ✅ |  |
| frmMLotes | Proveedor | Proveedor (NIT) | ✅ |  |
| frmMLotes | Fecha ingreso / Fecha vence | Ingreso · Vence | ✅ |  |
| frmMLotes | Lote proveedor | Lote | ✅ |  |
| frmMLotes | Pedido del proveedor | Pedido del proveedor | ✅ |  |
| frmMLotes | Documento origen (orden) | Orden | ✅ |  |
| frmMLotes | N° control de liberación | Control de liberación | ✅ |  |
| frmMLotes | Estado de calidad (Aprobado/Cuarentena/Rechazado) | Calidad + cambiar estado | ✅ |  |
| frmMLotes | Lote sin control de vencimiento (confirmacertif) | Solo se asigna sin mostrarlo | ⚠️ | Recepción y carga lo marcan solos; no se ve ni se cambia. |
| frmMLotes | Usuario autorizado del cambio de estado | Historial: columna «Autorizó» | ✅ | Hecho el 2026-12-03 (plan 11.32). |
| frmMLotes | Motivo de rechazo (`t_historia_status_rechazo`) | Motivo obligatorio al rechazar | ⚠️ | Texto libre (hasta 100); no hay maestro de motivos. |
| frmMLotes | Agregar / modificar / borrar un lote a mano | Los lotes nacen en recepción o carga inicial | ⚠️ | No hay alta ni edición manual (p. ej. corregir vencimiento). |
| frmMLotes | Imprimir status del lote | — | ❌ |  |
| frmMLotes | Descriptores del lote | — | ❌ |  |
| frmMLotes | Registro sanitario del lote | — | ❌ | Ver Artículos. |
| frmStatusMaterial | Establecer estado por rango de cajas (inicial–final), autoriza cuarentena / definitivo, imprimir | Estado por lote completo | ⚠️ | No se puede liberar o poner en cuarentena un rango de cajas. |
| frmCajasxLote / listado de cajas | Caja, lote, ubicación, bodega, saldo | Caja · Lote · Ubicación · Bodega · Saldo | ✅ |  |
| frmCajasxLote / listado de cajas | Reservado, vence, calidad | Reservado · Vence · Calidad | ✅ |  |
| frmInventariosxEAN | Existencia consolidada por EAN (cajas, saldo) | Existencias: cajas · lotes · saldo · reservado · disponible | ✅ |  |
| frmInventariosxEAN | Filtro por bodega | Bodega | ✅ |  |
| frmInventariosxEAN | Consolidado por referencia | — | ❌ | Solo se ve por artículo. |
| frmInventariosxEAN | Pendientes por EAN (pedidos que lo requieren, fechas) | — | ❌ |  |
| frmInventariosxEAN | Comparativo WMS vs ERP | — | ➖ | Requiere conexión con el ERP. |
| frmAjusteDeReservas | EAN, bodega, reserva actual, nueva reserva, quién autoriza | Reservar existencias por pedido (otra mecánica) | ❌ | No hay ajuste manual de la reserva de un artículo. |
| frmCantidadesxCaja | Cargar / descargar cantidad de una caja (caja, lote, saldo, ubicación, quién) | Ajustes (nuevo, por aprobar, en bloque, anular) + lector | ✅ | Mejorado: con motivo, aprobación y auditoría. |
| frmMovimientoCaja | Trazabilidad de cajas: traza de movimientos y posiciones | Se registra en `tgg_t_reg_movimientosdecaja` pero no hay pantalla | ❌ | Falta consultar la historia de una caja. |
| frmLotesProductosVencer | Trazabilidad por lote/referencia: cantidad, cajas, salidas, saldo | Ficha del lote: cajas y saldo | ⚠️ | Faltan salidas por lote y la búsqueda por referencia. |
| frmMovimientoArticuloDialog | Transferir cantidad entre cajas (caja destino, contenedora, cantidad) | — | ❌ | Anotado como pendiente en el plan (recarga parcial). |
| frmMCajas | Identificar cajas: bodega, descripción, #control-lote, cantidad por caja, EAN, proveedor, status, peso, N° caja, imprimir rango | Recepción genera las cajas; Etiquetas por rango de cajas | ⚠️ | Falta el peso por caja y generar cajas sueltas sin recepción. |
| frmCajaContenedora | Generar unitarizadores / contenedores (tipo pallet, estiba, caja; cantidad; empleado) e imprimirlos | Pallets con número manual | ❌ | No hay generación masiva de pallets/contenedores con etiqueta. |
| frmGenerarCajas / frmGenerarLotes | Recepciones pendientes por rotular, orden de producción, rango, costo, enviar a Excel | Recepción + etiquetas | ➖ | Dependen de órdenes de producción de fábrica. |
| Inventario inicial | Carga de inventario inicial desde planilla | Carga inicial (planilla) | ✅ | Nuevo respecto al original. |

<a id="recepcion"></a>
### Recepción y órdenes de compra

**Originales:** `FrmAduanaDeRecepcion` (+ EDI), `frmMLotes`, `frmGenerarLotes` · tablas `t_aduana_recepcion`, `t_aduana_recepcion_archivoedi`, `t_orden_compra`, `t_detalle_orden_compra`, `t_importa_recibo_ciego`  
**Migrado en:** Web: `/inventario/recepcion`, `/inventario/ordenes`, `/inventario/recibos`, y `/movil/recepcion`.  
**Conteo:** ✅ 6 · ⚠️ 2 · ❌ 2 · ➖ 1

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| FrmAduanaDeRecepcion | NIT del proveedor / proveedor | NIT del proveedor | ✅ |  |
| FrmAduanaDeRecepcion | Número de documento / orden | Documento · Orden de compra | ✅ |  |
| FrmAduanaDeRecepcion | Código leído (EAN), cantidad | Código de barras · Cantidad por caja · Número de cajas | ✅ |  |
| FrmAduanaDeRecepcion | Lote y vencimiento | Lote · Vence | ✅ |  |
| FrmAduanaDeRecepcion | Unidad de medida | — | ⚠️ | Se toma del artículo. |
| FrmAduanaDeRecepcion | Tipo de documento | — | ❌ |  |
| FrmAduanaDeRecepcion | Código contenido / master (caja contenedora), equivalencias | — | ❌ | No se recibe por caja master con equivalencia. |
| FrmAduanaDeRecepcion | Cargar archivo plano / EDI (delimitador, ruta) | Orden de compra por planilla | ⚠️ | No hay lectura de archivos EDI/ASN del proveedor. |
| FrmAduanaDeRecepcion | Terminar e imprimir (etiquetas) | Etiquetas y Almacenar | ✅ |  |
| Órdenes de compra | Encabezado: orden, proveedor, bodega, fecha esperada, observaciones; líneas: artículo, cantidad, precio | Orden · NIT del proveedor · Bodega · Fecha esperada · Artículo · Cantidad · Precio · Observaciones | ✅ | Con estados, edición, importación y recibo ciego (nuevo). |
| t_orden_compra | Aprobación, elaboró, plazo pactado, moneda, FOB, tipo de solicitud, formato | — | ➖ | Flujo de compras del ERP. |

<a id="pedidos"></a>
### Pedidos

**Originales:** `FrmImportacionPedidosWMS`, `frmImportacionPedidosNew`, `frmDetallePedido`, `FrmGenPedidosDinamicos` · tablas `t_narth_encabezado_pedido`, `t_narth_serie_pedido`  
**Migrado en:** Web: `/pedidos` (lista, ficha, alta, edición, líneas, reserva, importación).  
**Conteo:** ✅ 13 · ⚠️ 1 · ❌ 5 · ➖ 3

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| t_narth_encabezado_pedido | Número de pedido | Número del pedido | ✅ |  |
| t_narth_encabezado_pedido | Cliente y sede de entrega (nitvble) | Sede de entrega (cliente) | ✅ |  |
| t_narth_encabezado_pedido | Fecha del pedido y vencimiento | Fecha del pedido · Fecha de vencimiento | ✅ |  |
| t_narth_encabezado_pedido | Orden de compra (ocompra) | Orden de compra del cliente | ✅ |  |
| t_narth_encabezado_pedido | Tipo de venta, prioridad | Tipo de venta · Prioridad | ✅ |  |
| t_narth_encabezado_pedido | Persona que solicita, dirección de envío, requisitos | Quién solicita · Dirección de envío · Requisitos | ✅ |  |
| t_narth_encabezado_pedido | Registrado por / aprobado por | Registrado por · Aprobado por | ✅ |  |
| t_narth_encabezado_pedido | Estado (anulado, despachado, congelado…) | Estado con transiciones | ✅ |  |
| t_narth_encabezado_pedido | Picking asignado (idpicking) | Picking (enlace) | ✅ |  |
| t_narth_encabezado_pedido | Fecha y hora de cita de entrega (fechacita, horacita) | — | ❌ |  |
| t_narth_encabezado_pedido | Forma de pago, lista de precios, descuentos | — | ➖ | ERP/facturación. |
| t_narth_encabezado_pedido | Aprobación de cartera / producción (flags y comentarios) | — | ➖ | Flujo del ERP; la web aprueba en una sola vez. |
| t_narth_encabezado_pedido | Avisos de recibido / despacho notificados | — | ❌ | Sin notificaciones por correo. |
| t_narth_serie_pedido | Artículo (EAN) y bodega | Artículo · Bodega | ✅ |  |
| t_narth_serie_pedido | Cantidad pedida, entregada, reservada, pendiente | Cantidad · Entregado · Reservado · Pendiente · Disponible | ✅ |  |
| t_narth_serie_pedido | Precio unitario | Precio unitario · Total | ✅ |  |
| t_narth_serie_pedido | Observaciones de la línea | Solo en la planilla de importación | ⚠️ |  |
| t_narth_serie_pedido | Fecha final de entrega, bonificación, estado de línea | — | ❌ |  |
| t_narth_serie_pedido | Color/identcolor/ordenpdn/tiquet… | — | ➖ | Herencia de calzado. |
| FrmImportacionPedidosWMS | Importar encabezados y detalles desde archivo plano (delimitador) | Importar pedidos (planilla .xlsx/.csv, una hoja) | ✅ | Cambia el formato. |
| frmDetallePedido | Líneas con diferencia entre pedido y ubicaciones fijas; tipo de planeación | — | ❌ |  |
| FrmGenPedidosDinamicos | Autogenerar pedidos/picking a partir de un parámetro | — | ❌ | Uso poco frecuente; sin definir si se migra. |

<a id="picking"></a>
### Planeación de picking y prepacking

**Originales:** `frmPlaneacionPicking`, `frmPrepacking`, `frmPrepackingOrdenesProduccion`, `frmFiltroPrepacking`, `frmCPrepackingsCancelables`, `frmActualizaCantidadPrepacking`, `FrmInfoPicking`, `FrmDetallePickingConsolidado`, `FrmPickingPOS`, `FrmSimuladorPicking`, `frmCRutasDisponibles` · tablas `t_encabezado_prepack`, `t_detalle_prepack`  
**Migrado en:** Web: `/picking` (pedidos listos, generar, ficha), `/prepacking` (pickeo), `/movil/picking`.  
**Conteo:** ✅ 13 · ⚠️ 4 · ❌ 9 · ➖ 2

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmPlaneacionPicking / frmPrepacking | Pedido listo para despacho (lista, filtro por campo, fechas) | Pedidos listos para picking (búsqueda y filtros) | ✅ |  |
| frmPlaneacionPicking / frmPrepacking | Bodega | Bodega | ✅ |  |
| frmPlaneacionPicking / frmPrepacking | Transportador | Transportador (opcional) | ✅ |  |
| frmPlaneacionPicking / frmPrepacking | Asignar operador / pickeador | Pickeador | ✅ |  |
| frmPlaneacionPicking / frmPrepacking | Observaciones del picking | Observaciones | ✅ |  |
| frmPlaneacionPicking / frmPrepacking | Regla de asignación (FEFO + ruta) | Fija: FEFO, y a igual vencimiento la ruta | ✅ | Sin elegir método. |
| frmPlaneacionPicking / frmPrepacking | Método de asignación: artículos / pedidos / por lote / por recorrido / por vencimiento / clásico | — | ⚠️ | Solo existe un método; no se elige. |
| frmPlaneacionPicking / frmPrepacking | Planeación por ruta / ciudad / horarios | — | ❌ | No se agrupan pedidos por ruta o ciudad. |
| frmPlaneacionPicking / frmPrepacking | Varios pedidos en un solo picking (picking consolidado) | Un pedido por picking | ❌ | `FrmDetallePickingConsolidado` no tiene equivalente. |
| frmPlaneacionPicking / frmPrepacking | Meses límite (vigencia mínima exigida al cliente) | — | ❌ | Se despacha cualquier lote vigente. |
| frmPlaneacionPicking / frmPrepacking | Restricción de carga / capacidad disponible / volumen y peso a programar | — | ❌ |  |
| frmPlaneacionPicking / frmPrepacking | Autoriza, Sugerir, Parte, Despachador, Orden de despacho | — | ❌ |  |
| frmPlaneacionPicking / frmPrepacking | Cerrar orden · Actualizar líneas del picking · Envío de aviso | — | ❌ |  |
| frmPlaneacionPicking / frmPrepacking | Generar orden de resurtido | Resurtido (reglas y tareas) | ✅ |  |
| frmPlaneacionPicking / frmPrepacking | Sección / módulo / turno del prepacking | — | ❌ | Columnas de `t_encabezado_prepack` sin pantalla. |
| frmPlaneacionPicking / frmPrepacking | Imprimir tirilla de recolección (hoja de picking) | — | ❌ | Se pickea en pantalla o con el lector; sin hoja impresa. |
| frmPlaneacionPicking / frmPrepacking | Devolver pedido a espera / eliminar picking sin ejecutar | Eliminar picking | ✅ |  |
| frmPlaneacionPicking / frmPrepacking | Picking en vía / estado de avance | Estado · Avance · Líneas pickeadas | ✅ |  |
| frmPlaneacionPicking / frmPrepacking | Simulador de picking y de cálculo de servicio (colas) | — | ➖ | Herramienta de análisis; no es operación. |
| frmPlaneacionPicking / frmPrepacking | Servientrega, Pricat, Crear OP, Llevar lotes al ERP | — | ➖ | Integraciones externas. |
| FrmPickingPOS / frm_Movil_PickingxEanDeCaja | Picking, empleado, zona, ubicación, código, cantidad, por recoger | Caja pickeada · Cantidad pickeada · Ubicación · Artículo · Planeado | ✅ |  |
| FrmPickingPOS / frm_Movil_PickingxEanDeCaja | Unitarizador / caja de despacho | Caja de despacho | ✅ |  |
| FrmPickingPOS / frm_Movil_PickingxEanDeCaja | Terminar (F12) / modo sumando | Pickear todo como se planeó · Terminar | ✅ |  |
| FrmPickingPOS / frm_Movil_PickingxEanDeCaja | Lectura por EAN de la caja master (QtyEquivalente, EanContenido) | — | ❌ | Sin equivalencias entre caja master y contenido. |
| FrmPickingPOS / frm_Movil_PickingxEanDeCaja | Requiere lote / lote/serie leído | Lote del renglón | ⚠️ | No se exige leer el lote. |
| FrmPickingPOS / frm_Movil_PickingxEanDeCaja | Ubicaciones fijas del artículo en la lectura | — | ⚠️ | Se muestra la ubicación asignada, no las fijas. |
| FrmPickingPOS / frm_Movil_PickingxEanDeCaja | Ajustar cantidad real disponible (frmActualizaCantidadPrepacking: EAN, cantidad, id detalle) | Cantidad pickeada menor a la planeada | ⚠️ | No hay pantalla para ajustar cantidades de un picking ya generado. |
| FrmInfoPicking | Velocidad de picking, líneas por empleado, listos para picking | Indicadores «Picking por pickeador/hora» y «Pedidos por estado» | ✅ |  |

<a id="aduana"></a>
### Aduana (empaque de salida)

**Originales:** `frmAduana`, `FrmFormasDeAduanar`, `FrmFormasDeAduanarNew`, `FrmFormasDeAduanar_EXPO`, `FrmEditarCajasPickingAduana`, `FrmPesoYTipoCaja`, `FrmCajasPorReferencia`, `FrmAsignaAduana`, `FrmAsignaMuelle`, `FrmAduanaPLC` · tabla `t_aduana_wms_pos`, `t_ssccxcaja`  
**Migrado en:** Web: `/aduana` (por aduanar / aduanados, panel de empaque).  
**Conteo:** ✅ 10 · ⚠️ 3 · ❌ 7 · ➖ 2

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmAduana / FrmFormasDeAduanar | Picking, bodega, fecha, empacador, transportador | Picking · Bodega · Fecha del picking · Pickeador · Transportador | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Pedido y cliente | Pedido · Cliente (en la lista) | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Productos pickeados vs empacados | Artículo · Pickeado · Empacado · Falta | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Número de caja y tipo de caja | Caja · Tipo de caja | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Código leído y cantidad | Artículo · Cantidad | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Peso de la caja | Peso empacado (calculado desde el peso del artículo) | ⚠️ | No se captura el peso real de la caja (`FrmPesoYTipoCaja`). |
| frmAduana / FrmFormasDeAduanar | Lote/serial de lo empacado | Se completa al terminar con los lotes pickeados | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Empacar como se pickeó / todo en una caja / autoaduana | Empacar como se pickeó · Empacar todo en una caja | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Terminar aduana | Terminar aduana | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Eliminar picking aduanado / reiniciar | Reiniciar aduana | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Caja SSCC / imprimir caja | Etiquetas de cajas de despacho con SSCC (+ZPL) | ✅ |  |
| frmAduana / FrmFormasDeAduanar | Editar cajas ya empacadas (número y tipo de caja) | Quitar renglón | ⚠️ | No se cambia el tipo de una caja cerrada (`FrmEditarCajasPickingAduana`). |
| frmAduana / FrmFormasDeAduanar | Mover artículos entre cajas | — | ❌ |  |
| frmAduana / FrmFormasDeAduanar | Alerta de diferencias entre picking y pedido | — | ❌ |  |
| frmAduana / FrmFormasDeAduanar | Datos de despacho en pantalla: notas, recoge, condición de pago, país/dpto/ciudad/dirección de despacho, sucursal, OC, NIT | — | ⚠️ | No se muestran al empacar; el despacho los toma del pedido. |
| frmAduana / FrmFormasDeAduanar | Seriales: confirmar, grabar y editar seriales | — | ❌ | Control por serial no migrado. |
| frmAduana / FrmFormasDeAduanar | Manifiestos y garantías | — | ❌ |  |
| frmAduana / FrmFormasDeAduanar | Reimprimir factura | — | ➖ | Facturación en el ERP. |
| frmAduana / FrmFormasDeAduanar | Cantidad de cajas por referencia (FrmCajasPorReferencia) | — | ❌ |  |
| frmAduana / FrmFormasDeAduanar | Asignar aduana y muelle (FrmAsignaAduana, FrmAsignaMuelle) | — | ❌ | No hay manejo de puertas/muelles. |
| frmAduana / FrmFormasDeAduanar | Aduana de exportaciones (número de lote de control, comenzar en) | — | ❌ |  |
| frmAduana / FrmFormasDeAduanar | Aduana por PLC (lecturas aprobadas/rechazadas, conectar a PLC) | — | ➖ | Hardware local: agente aparte (plan, fase 9). |

<a id="despacho"></a>
### Despacho y guías de transporte

**Originales:** `frmGuiaGenerada`, `FrmGenGiasExternas`, `frmGuiaGeneradaEmail`, `frmRelacionaGuiaToPicking`, `frmCGuiasTotales`, `FrmLiquidacionEnvioPicking` · tabla `t_guias_generadas`, `t_despachos`  
**Migrado en:** Web: `/despacho` (por despachar, guías).  
**Conteo:** ✅ 12 · ⚠️ 3 · ❌ 6 · ➖ 1

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmGuiaGenerada / FrmGenGiasExternas | Picking y pedido | Picking · Pedido | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Transportador | Transportador | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Número de guía | Guía (consecutivo del transportador) | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | No. de factura | Número de factura | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Valor declarado | Valor declarado | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Valor de la mercancía | Valor de la mercancía | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Flete (total) | Flete | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Comentario / observaciones | Comentario | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Destinatario: nit, nombre, dirección, teléfono, ciudad, departamento | Destinatario · NIT · Dirección · Teléfono · Ciudad · Departamento | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Remitente: nit, nombre, ciudad, dirección, teléfono, departamento | Remitente · NIT · Ciudad de origen | ⚠️ | Faltan dirección, teléfono y departamento del remitente. |
| frmGuiaGenerada / FrmGenGiasExternas | Cantidad de cajas / piezas, peso total, volumen total | Cajas · Unidades · Peso · Volumen | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Estado de la guía (enviada, entregada, anulada) y fecha de entrega | Marcar enviada · Marcar entregada · Anular · Entregada al cliente | ✅ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Código DANE de la ciudad de destino | — | ❌ | Se guarda vacío. |
| frmGuiaGenerada / FrmGenGiasExternas | E-mail del destinatario | — | ❌ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Largo, ancho, alto, unidad de peso/empaque/longitud | Medidas en el pallet de despacho (otra mecánica) | ⚠️ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Tipo de trayecto (nacional/internacional), medio de transporte (aéreo/terrestre) | — | ❌ |  |
| frmGuiaGenerada / FrmGenGiasExternas | «Dice contener», observaciones para la entrega | — | ❌ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Tipo de impresión (sticker / bond) | — | ❌ |  |
| frmGuiaGenerada / FrmGenGiasExternas | Reenviar aviso por correo / envío masivo de correos (frmGuiaGeneradaEmail) | — | ❌ | El sistema no envía correos. |
| frmGuiaGenerada / FrmGenGiasExternas | Relacionar guía de otro transportador con un picking (frmRelacionaGuiaToPicking) | Se crea la guía al despachar | ⚠️ | No hay cargar una guía externa ya existente. |
| frmGuiaGenerada / FrmGenGiasExternas | Crear envío con el servicio web de Servientrega / actualizar estado de la guía | — | ➖ | Integración externa; se marca el estado a mano. |
| frmGuiaGenerada / FrmGenGiasExternas | Pallets de despacho: pallet, cajas, peso, medidas, transportador, remesa, placa | Pallets de despacho (nuevo) | ✅ | Mejora respecto al original. |

<a id="pallets"></a>
### Pallets, SSCC y etiquetas

**Originales:** `frmPallets`, `frmCPalletDisponibles`, `frmFiltroTSSCC`, `frmCajaPOD`, `frmLeerEtiquetaImpre` · tablas `t_pallets`, `t_ssccxcaja`, `tbltextoimprimezpl`  
**Migrado en:** Web: `/pallets` (pallets, pallets de despacho, etiquetas, impresoras, plantillas ZPL).  
**Conteo:** ✅ 8 · ⚠️ 2 · ❌ 2 · ➖ 0

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmPallets | ID | — | ✅ | Interno |
| frmPallets | Número de pallet (unitarizador) | Pallet | ✅ |  |
| frmPallets | Caja relacionada | Agregar caja · Sacar | ✅ |  |
| frmPallets | Total de cajas y de cantidad | Cajas · Unidades | ✅ |  |
| frmPallets | Estado, fecha de creación | Estado · Creado | ✅ |  |
| frmPallets | Nuevo / eliminar / eliminar todos | Nuevo · Eliminar | ✅ |  |
| frmPallets | Recargar / descargar cantidad del pallet | — | ❌ |  |
| frmPallets | Documento asociado, empleado que lo armó | — | ❌ | Se guarda el movimiento, no se ve quién armó el pallet. |
| frmPallets | Ubicar el pallet | Llevar el pallet a una ubicación | ✅ |  |
| t_ssccxcaja | SSCC por caja de despacho | SSCC calculado por picking y caja (GS1) | ✅ | No se guarda en `t_ssccxcaja`: se calcula al imprimir. |
| tbltextoimprimezpl | Texto ZPL por impresora/etiqueta | Plantillas ZPL editables por etiqueta | ⚠️ | Las del sistema anterior no se importan; las nuevas son por tipo, no por impresora. |
| frmReportes (Crystal) | Reportes impresos (guías, manifiestos, etiquetas) | Etiquetas (navegador y ZPL), guías en pantalla | ⚠️ | Faltan los formatos de manifiesto/garantía. |

<a id="conteo"></a>
### Conteo de inventario

**Originales:** `frmProgramarConteoDeInventarios`, `frmConteoDeInventarios`, `frmCConteosInventarioActivos`, `Frm_Movil_ConteoDeInventario` · tablas `t_temporar_encabezado_conteowms`, `t_temporal_conteowms`  
**Migrado en:** Web: `/conteo`, `/movil/conteo`.  
**Conteo:** ✅ 10 · ⚠️ 0 · ❌ 5 · ➖ 1

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmProgramarConteoDeInventarios | Bodega | Bodega | ✅ |  |
| frmProgramarConteoDeInventarios | Persona que realiza, persona que programa | Responsable del conteo · Programó | ✅ |  |
| frmProgramarConteoDeInventarios | Fecha establecida | Fecha | ✅ |  |
| frmProgramarConteoDeInventarios | Un solo artículo (EAN) | Solo este artículo | ✅ |  |
| frmProgramarConteoDeInventarios | Ubicación / zona | Solo ubicaciones que empiezan por | ✅ |  |
| frmProgramarConteoDeInventarios | Caja, existencia teórica, cantidad contada, diferencia | Ubicación · Caja · Artículo · Teórico · Contado · Diferencia | ✅ |  |
| frmProgramarConteoDeInventarios | Programar reconteo (ID reconteo) | Programar reconteo | ✅ |  |
| frmProgramarConteoDeInventarios | Grabar ajustes en el inventario | Aplicar al inventario | ✅ |  |
| frmProgramarConteoDeInventarios | Ver diferencias | Con diferencia | ✅ |  |
| frmProgramarConteoDeInventarios | Conteo desde el lector | Terminal móvil: Conteo | ✅ |  |
| frmProgramarConteoDeInventarios | Orden de conteo / orden de ajuste (OP) / tipo de ajuste | — | ❌ | Documentos del ERP. |
| frmProgramarConteoDeInventarios | «Forzar conteo» / «Ajuste por orden de conteo» | — | ❌ |  |
| frmProgramarConteoDeInventarios | Cantidad a entregar | — | ❌ |  |
| frmProgramarConteoDeInventarios | Importar plano / convertir datos (cargar conteos externos) | — | ❌ |  |
| frmProgramarConteoDeInventarios | Imprimir hoja de conteo | — | ❌ |  |
| frmProgramarConteoDeInventarios | Saldo WMS vs saldo del ERP (SaldoPT) | — | ➖ | Requiere el ERP. |

<a id="indicadores"></a>
### Indicadores, reportes y consultas dinámicas

**Originales:** `frmKPI_Logisticos`, `FrmIndicadoresProcesos`, `FrmEstadisticasZona`, `frmCConsultasAleatorias`, `frmEjecutaPrmAleatorio`, `FrmDinamicasPorFormulario`, `frmReportes`  
**Migrado en:** Web: `/indicadores` (12 reportes con filtros y Excel).  
**Conteo:** ✅ 7 · ⚠️ 3 · ❌ 1 · ➖ 2

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| frmKPI_Logisticos y afines | Cajas aduanadas por rango | Aduana por día | ✅ |  |
| frmKPI_Logisticos y afines | Edad del inventario por grupo | Antigüedad del inventario | ✅ |  |
| frmKPI_Logisticos y afines | Obsolescencia del inventario | Vencimientos | ✅ |  |
| frmKPI_Logisticos y afines | Fill rate de pedidos | Fill rate | ✅ |  |
| frmKPI_Logisticos y afines | Uso de capacidad de almacenamiento | Ocupación por zona | ✅ |  |
| frmKPI_Logisticos y afines | Picking por rango de fecha / productividad en picking | Picking por pickeador y por hora | ✅ |  |
| frmKPI_Logisticos y afines | Productividad en aduana | Aduana por día | ✅ |  |
| frmKPI_Logisticos y afines | Productividad de montacargas | — | ❌ | Requiere datos de equipos. |
| frmKPI_Logisticos y afines | Cajas despachadas por zona | Despachos y cumplimiento (no por zona) | ⚠️ |  |
| frmKPI_Logisticos y afines | Gestión histórica por año | Rango de fechas | ⚠️ |  |
| frmKPI_Logisticos y afines | Indicadores de procesos / modelo de colas (tiempos de espera) | — | ➖ | Análisis de simulación. |
| frmKPI_Logisticos y afines | Consultas dinámicas (tabla, formulario, SQL, filtros, exportar .txt/.xls) | Exportar a Excel de cada reporte y listado | ⚠️ | Se descartó el SQL libre por seguridad. |
| frmKPI_Logisticos y afines | Procesos extendidos por formulario (SQL por pantalla y usuario) | — | ➖ | No se migra: ejecuta SQL arbitrario. |

<a id="seguridad"></a>
### Seguridad y administración

**Originales:** `FrmCusuarios`, `PermisosAutorizados`, `ControlDeCambios`, `TransactionLog`, `EnviarCorreo`, `frmCFirmaAutorizada`, `frmCDescripcionesxGrupo`, `frmCMotivosRechazo` · tablas `t_usuarios`, `t_programas_usuarios`, `t_log_transacciones`  
**Migrado en:** Web: `/seguridad` (usuarios y perfiles, solo lectura), `/auditoria`.  
**Conteo:** ✅ 5 · ⚠️ 2 · ❌ 6 · ➖ 0

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| Seguridad | Usuario (login) y nombre completo | Correo · Nombre | ✅ |  |
| Seguridad | Estado (activo) | Estado | ✅ |  |
| Seguridad | Grupo / permisos por programa | Perfil y permisos por módulo y acción | ✅ | Modelo nuevo. |
| Seguridad | Último ingreso | Auditoría de ingresos | ✅ |  |
| Seguridad | Registro de cambios (TransactionLog) | Auditoría de cambios | ✅ |  |
| Seguridad | Crear, editar y desactivar usuarios en pantalla | Usuarios y perfiles: alta, edición, activar/desactivar, restablecer contraseña | ✅ | Cerrado el 2026-12-02 (plan 11.30). |
| Seguridad | Cambiar contraseña / restablecer | Cambio obligatorio al primer ingreso; restablecer por script | ⚠️ |  |
| Seguridad | Teléfono, cargo, firma digital (imgfirma), fecha de vencimiento del usuario, empresa (codcia) | — | ❌ | La firma se usa en documentos autorizados. |
| Seguridad | Firmas autorizadas (frmCFirmaAutorizada) | — | ❌ |  |
| Seguridad | Motivos de rechazo (maestro) | Motivo en texto libre | ⚠️ | Sin catálogo de motivos. |
| Seguridad | Descripciones por grupo (t_ins_descripciones) | — | ❌ |  |
| Seguridad | Envío de correos (EnviarCorreo/EMail, frmCompartirEnlace) | — | ❌ | No hay correo saliente. |
| Seguridad | Menú / Inicio con procesos y bodega/usuario/tipo de orden | Inicio y menú por permisos | ⚠️ |  |

<a id="movil"></a>
### Terminal móvil (lector)

**Originales:** `frm_Movil_PickingxEanDeCaja`, `frm_Movil_RecargaDeCaja`, `frm_Movil_AlmacenaUbicacionesFijas`, `Frm_Movil_ConteoDeInventario`  
**Migrado en:** Web: `/movil` (consulta, recibir, almacenar, resurtido, ubicar, pallets, pallets de despacho, picking, conteo, ajuste).  
**Conteo:** ✅ 4 · ⚠️ 3 · ❌ 0 · ➖ 0

| Formulario / tabla | Campo en el original | En la web | | Nota |
|---|---|---|:-:|---|
| Frm_Movil_* | Picking: pedido, empleado, picking, tipo, bodega, EAN de caja, caja, lote, cantidad | Picking: caja leída · cantidad · caja de despacho · siguiente línea | ✅ |  |
| Frm_Movil_* | Picking: ubicaciones fijas, requiere lote | — | ⚠️ |  |
| Frm_Movil_* | Recarga de caja: caja, bodega, ean, existencia actual, ubicación, cantidad que entra | Resurtido y Ubicar caja | ⚠️ | Mueve cajas completas; la recarga parcial entre cajas queda pendiente. |
| Frm_Movil_* | Almacenar en ubicaciones fijas: EAN, bodega, ubicaciones 1–5 | Almacenar (sugiere ubicación) | ⚠️ | No asigna ubicaciones fijas desde el lector. |
| Frm_Movil_* | Conteo: conteo, persona, caja, cantidad | Conteo: caja leída · cantidad contada | ✅ |  |
| Frm_Movil_* | Consulta de caja/ubicación/artículo/pallet | Consultas rápidas | ✅ | Nuevo. |
| Frm_Movil_* | Recibir, ajustar caja, pallets de despacho | Recibir · Ajuste · Pallets de despacho | ✅ | Nuevo respecto al original. |
