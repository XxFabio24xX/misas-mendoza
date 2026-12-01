// Acceso a la app Catholic Mass Times dentro de un emulador Android (BlueStacks) vía adb.
// Solo lectura de pantallas: toca, desliza y lee el árbol de la interfaz (uiautomator).
//
// Configuración por variables de entorno (opcionales):
//   CMT_ADB     ruta a adb.exe            (default: C:\platform-tools\adb.exe)
//   CMT_DEVICE  dirección del emulador    (default: 127.0.0.1:6610)
import { execFileSync } from "node:child_process";

export const ADB = process.env.CMT_ADB ?? "C:\\platform-tools\\adb.exe";
export const DEVICE = process.env.CMT_DEVICE ?? "127.0.0.1:6610";
export const PAQUETE = "com.itsharedservices.hdsmyc.app";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function adb(...args) {
  return execFileSync(ADB, ["-s", DEVICE, ...args], { encoding: "utf8", maxBuffer: 50e6 });
}

/** Conecta adb al emulador y verifica que la app esté instalada. */
export function conectar() {
  execFileSync(ADB, ["connect", DEVICE], { encoding: "utf8" });
  const paquetes = adb("shell", "pm", "list", "packages", PAQUETE);
  if (!paquetes.includes(PAQUETE)) throw new Error(`La app ${PAQUETE} no está instalada en ${DEVICE}.`);
}

export function abrirApp() {
  adb("shell", "monkey", "-p", PAQUETE, "-c", "android.intent.category.LAUNCHER", "1");
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#10;/g, "\n").replace(/&apos;/g, "'");

/** Nodos visibles: { text, desc, id, bounds: [x1, y1, x2, y2], scrollable } */
export async function pantalla() {
  for (let i = 0; i < 3; i++) {
    try {
      adb("shell", "uiautomator", "dump", "/sdcard/ui.xml");
      const xml = adb("shell", "cat", "/sdcard/ui.xml");
      const nodos = [];
      for (const m of xml.matchAll(/<node [^>]*>/g)) {
        const n = m[0];
        const g = (k) => { const r = n.match(new RegExp(`${k}="([^"]*)"`)); return r ? decode(r[1]) : ""; };
        nodos.push({
          text: g("text"),
          desc: g("content-desc"),
          id: g("resource-id").replace(/^.*:id\//, ""),
          bounds: g("bounds").match(/\d+/g)?.map(Number) ?? [0, 0, 0, 0],
          scrollable: g("scrollable") === "true",
        });
      }
      return nodos;
    } catch {
      await sleep(800);
    }
  }
  return [];
}

export const centro = (b) => [Math.round((b[0] + b[2]) / 2), Math.round((b[1] + b[3]) / 2)];
export const tap = (x, y) => adb("shell", "input", "tap", String(x), String(y));
export const swipe = (x1, y1, x2, y2, ms = 500) =>
  adb("shell", "input", "swipe", String(x1), String(y1), String(x2), String(y2), String(ms));
export const atras = () => adb("shell", "input", "keyevent", "4");
/** `adb shell input text` no acepta tildes ni espacios: se pasan sin tilde y con %s. */
export const escribir = (texto) =>
  adb("shell", "input", "text", texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ /g, "%s"));
