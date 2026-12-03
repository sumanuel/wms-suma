-- Quién autorizó cada cambio de estado de calidad (el id_usuario legado es numérico y los usuarios nuevos no lo tienen).
ALTER TABLE "t_historia_status_calidad" ADD COLUMN "autorizado_por" VARCHAR(80);
