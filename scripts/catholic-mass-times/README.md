# Bot de Catholic Mass Times

Lee los horarios de misa de la app **Catholic Mass Times** (Catholia, Inc.) desde un emulador Android. Después los cruza con nuestra base y carga solo lo que falta.

Sus responsables autorizaron a Misas Mendoza a usar sus datos. La app no tiene versión web ni exportación, y rechaza la intercepción de tráfico. Por eso el bot lee las pantallas, igual que una persona: no toca su servidor ni su API.

## Qué hace

1. **`recorrer.mjs`**: abre la app, va a *Buscar Iglesias* (ordenada por distancia) y entra a cada ficha. Lee nombre, dirección, teléfono, mail, web, Instagram, horarios de misa, confesiones y adoración, y la fecha de **última confirmación**. Guarda todo en `datos/recorrido.json` a medida que avanza. Si se corta, se vuelve a correr y retoma.
2. **`analizar.mjs`**: interpreta los horarios (`parser.mjs`) y los cruza con nuestra base. Arma `datos/informe.md` con estas categorías:
   - **completar**: lugares nuestros sin horarios que la app sí tiene.
   - **distintos**: los dos tienen horarios y no coinciden.
   - **nuevos**: la app los tiene y nosotros no.
   - **iguales**: los horarios coinciden.
   - **sin datos**: la app no trae horarios que se puedan leer.
3. **`cargar.mjs`**: por defecto carga solo la categoría *completar*. Con opciones, también los *distintos* (`--reemplazar`) y los *nuevos* (`--nuevos`). Toma lo confirmado en la app desde `--desde` y solo los horarios semanales que el parser entendió; las líneas dudosas quedan en el registro de la carga. Sin `--aplicar` solo muestra lo que haría y genera el SQL, que se puede guardar como migración.

Reglas de seguridad:
- **Los lugares verificados por un voluntario nunca se tocan.**
- **Un *distinto* con líneas dudosas no se reemplaza**: los horarios de la app quedarían incompletos.
- **Al reemplazar**, primero se insertan los horarios nuevos y recién después se borran los anteriores, que quedan copiados en el registro de la carga.
- **Lo que viene de la app queda "sin verificar"**. No se escribe nada en la nota interna del lugar (*Notas de temporada*), que es para los voluntarios: la fuente, la fecha de confirmación, las líneas dudosas y los horarios anteriores quedan en `datos/registro-carga-<fecha>.json`.
- **Los *nuevos* se dan de alta visibles solo si el templo aparece en el mapa o la dirección es exacta**; si no, quedan ocultos. Se descartan los que caen a menos de 150 m de uno nuestro.

## Requisitos

- **BlueStacks** con la app instalada y **ADB activado** (*Configuración → Avanzado → Android Debug Bridge*). La dirección que muestra, por ejemplo `127.0.0.1:6610`, va en `CMT_DEVICE`.
- **Android Platform-Tools** (`adb`). La ruta va en `CMT_ADB` y por defecto es `C:\platform-tools\adb.exe`.
- `.env.local` con las claves de Supabase, para analizar y cargar.
- **HTTP Toolkit desconectado.** Si su VPN está activa, la app no carga datos.

## Uso

Con BlueStacks abierto:

```bash
# 1. Leer la app (tarda unos 15-20 s por iglesia; ~1 h para el Gran Mendoza)
node scripts/catholic-mass-times/recorrer.mjs --max-km 45

# Otra zona: centra el mapa en ese lugar antes de listar
node scripts/catholic-mass-times/recorrer.mjs --lugar "San Rafael, Mendoza" --max-km 30 --salida scripts/catholic-mass-times/datos/san-rafael.json

# 2. Cruzar con la base y generar el informe
node --env-file=.env.local scripts/catholic-mass-times/analizar.mjs

# 3. Ver qué cargaría (no escribe nada) y, si está bien, aplicarlo
node --env-file=.env.local scripts/catholic-mass-times/cargar.mjs --desde 2025-01-01 --reemplazar --nuevos
node --env-file=.env.local scripts/catholic-mass-times/cargar.mjs --desde 2025-01-01 --reemplazar --nuevos --aplicar

# Opciones de cargar.mjs:
#   --desde AAAA-MM-DD  solo lo confirmado en la app desde esa fecha
#   --reemplazar        reemplaza horarios de lugares sin verificar que difieren (nunca los verificados;
#                       si la app tiene líneas dudosas, no reemplaza). Los anteriores quedan en la nota.
#   --nuevos            da de alta las iglesias que no tenemos: visibles si la ubicación es precisa,
#                       ocultas si es aproximada; descarta las que están a <150 m de una nuestra
#   --excluir "A;B"     nombres que no se tocan
#   --sql ruta.sql      SQL equivalente, para dejarlo como migración
```

Para repetirlo, por ejemplo una vez por mes: borrá `datos/recorrido.json`, o usá otra `--salida`, y volvé a correr los tres pasos. El informe muestra qué cambió respecto de nuestra base.

## Notas

- `datos/` está en `.gitignore`: los datos leídos no se versionan. Lo que se carga queda en la base y, si se quiere, como migración en `supabase/migrations/`.
- `adb shell input text` no acepta tildes: `--lugar "Maipu"` funciona, `"Maipú"` se convierte solo.
- Si la app cambia su interfaz, los identificadores de pantalla que se leen están en `recorrer.mjs` (`iglesias_list`, `list_desc_long`, `mass_times`, `last_conf_date`, etc.) y probablemente haya que actualizarlos.
- Los tests del parser están en `parser.test.mjs` y corren con `npm test`.
