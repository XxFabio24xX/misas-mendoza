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
3. **`cargar.mjs`**: carga solo la categoría *completar*. Toma los lugares confirmados en la app en los últimos 12 meses y con texto sin ambigüedades. **Nunca pisa horarios existentes.** Deja una nota interna con la fuente y la fecha de confirmación. Sin `--aplicar` solo muestra lo que haría y genera el SQL, que se puede guardar como migración.

Los *distintos* y los *nuevos* no se cargan solos:
- **distintos**: los revisa un voluntario, porque puede estar desactualizada la app o nosotros.
- **nuevos**: necesitan una ubicación precisa en el mapa para darlos de alta.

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
node --env-file=.env.local scripts/catholic-mass-times/cargar.mjs
node --env-file=.env.local scripts/catholic-mass-times/cargar.mjs --aplicar
```

Para repetirlo, por ejemplo una vez por mes: borrá `datos/recorrido.json`, o usá otra `--salida`, y volvé a correr los tres pasos. El informe muestra qué cambió respecto de nuestra base.

## Notas

- `datos/` está en `.gitignore`: los datos leídos no se versionan. Lo que se carga queda en la base y, si se quiere, como migración en `supabase/migrations/`.
- `adb shell input text` no acepta tildes: `--lugar "Maipu"` funciona, `"Maipú"` se convierte solo.
- Si la app cambia su interfaz, los identificadores de pantalla que se leen están en `recorrer.mjs` (`iglesias_list`, `list_desc_long`, `mass_times`, `last_conf_date`, etc.) y probablemente haya que actualizarlos.
- Los tests del parser están en `parser.test.mjs` y corren con `npm test`.
