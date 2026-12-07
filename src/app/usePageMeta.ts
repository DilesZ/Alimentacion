import { useEffect } from "react";

type PageMetaConfig = {
  title: string;
  description: string;
  keywords: string;
  // Aceptado por compatibilidad con las páginas que aún lo pasan, pero ya
  // NO se usa: antes se hacía preload de una data-URI SVG, que es inútil
  // (las data-URI no se descargan por red) y ensuciaba el <head>.
  preloadImage?: string;
  // Imagen Open Graph/Twitter para esta ruta. Por defecto, /og.svg.
  ogImage?: string;
};

const ensureMeta = (selector: string, create: () => HTMLMetaElement) => {
  let element = document.head.querySelector(selector) as HTMLMetaElement | null;

  if (!element) {
    element = create();
    document.head.appendChild(element);
  }

  return element;
};

const ensureLink = (selector: string, create: () => HTMLLinkElement) => {
  let element = document.head.querySelector(selector) as HTMLLinkElement | null;

  if (!element) {
    element = create();
    document.head.appendChild(element);
  }

  return element;
};

export function usePageMeta({ title, description, keywords, ogImage }: PageMetaConfig) {
  useEffect(() => {
    document.title = title;

    const descriptionMeta = ensureMeta('meta[name="description"]', () => {
      const meta = document.createElement("meta");
      meta.name = "description";
      return meta;
    });
    descriptionMeta.content = description;

    const keywordsMeta = ensureMeta('meta[name="keywords"]', () => {
      const meta = document.createElement("meta");
      meta.name = "keywords";
      return meta;
    });
    keywordsMeta.content = keywords;

    const ogTitle = ensureMeta('meta[property="og:title"]', () => {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:title");
      return meta;
    });
    ogTitle.content = title;

    const ogDescription = ensureMeta('meta[property="og:description"]', () => {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:description");
      return meta;
    });
    ogDescription.content = description;

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

    const ogUrl = ensureMeta('meta[property="og:url"]', () => {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:url");
      return meta;
    });
    ogUrl.content = canonicalUrl;

    const imageUrl = ogImage ?? `${window.location.origin}/og.svg`;

    const ogImageMeta = ensureMeta('meta[property="og:image"]', () => {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:image");
      return meta;
    });
    ogImageMeta.content = imageUrl;

    const twitterImage = ensureMeta('meta[name="twitter:image"]', () => {
      const meta = document.createElement("meta");
      meta.name = "twitter:image";
      return meta;
    });
    twitterImage.content = imageUrl;

    const canonical = ensureLink('link[rel="canonical"]', () => {
      const link = document.createElement("link");
      link.rel = "canonical";
      return link;
    });
    canonical.href = canonicalUrl;

    // Limpieza: si una versión anterior dejó el preload de la data-URI,
    // se elimina para no dejar un <link> sin href en el <head>.
    document.head.querySelector('link[data-critical-image="true"]')?.remove();
  }, [description, keywords, ogImage, title]);
}
