// Galería por pasos y vídeo del detalle de receta [0026-C-c].
//
// La galería (`recipe.gallery`, un SVG por paso) ya la construye el
// catálogo para las 68 recetas y el vídeo (`recipe.video`) trae un
// `youtubeVideoId` opcional. Este módulo es la única puerta por la que
// un vídeo llega a la pantalla: un ID solo se muestra si está en la
// lista de verificados. Sin entrada aquí, no hay vídeo, por mucho que
// el catálogo traiga un ID.
//
// Verificación 2026-12-09 (yt-dlp, dos clientes de reproductor: web y
// android; control con un vídeo público conocido que sí resolvió):
// el único ID que traía el catálogo, `o3SxDMZTuKs` ("Garbanzos
// crujientes en airfryer para picar", snack-yogurt), es un vídeo
// PRIVADO de YouTube: existe pero no lo puede reproducir nadie sin el
// permiso del propietario. Por eso se eliminó del catálogo y la lista
// de verificados queda vacía a propósito. Para añadir un vídeo hay
// que verificarlo antes como público y adecuado, poner su ID en el
// catálogo Y en VERIFIED_VIDEO_IDS, y actualizar el test que cuenta
// los vídeos verificados (hoy espera 0).
import type { Recipe } from "../types";

// IDs de YouTube verificados como públicos y adecuados, por receta.
// Vacío a día de hoy: el único ID del catálogo era un vídeo privado
// (ver cabecera). Un ID fuera de esta lista nunca se incrusta.
export const VERIFIED_VIDEO_IDS: Readonly<Record<string, string>> = {};

// El vídeo de una receta, solo si su ID está verificado. `allowlist`
// existe para que el test pueda comprobar el camino positivo con una
// lista ficticia sin tocar la lista real (que hoy está vacía).
export const getVerifiedVideoId = (
  recipe: Recipe,
  allowlist: Readonly<Record<string, string>> = VERIFIED_VIDEO_IDS
): string | undefined => {
  const id = recipe.video.youtubeVideoId;
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return undefined;
  return allowlist[recipe.id] === id ? id : undefined;
};

// URL de incrustación con el modo de privacidad mejorada de YouTube
// (youtube-nocookie): no deja cookies de seguimiento antes de
// reproducir, no autoplay y sin vídeos relacionados de otros canales
// (`rel=0` limita los relacionados al mismo canal).
export const youtubePrivacyEmbedUrl = (videoId: string): string =>
  `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
