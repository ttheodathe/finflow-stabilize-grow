import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";

/**
 * Render a React email template to a complete HTML document.
 *
 * Dynamic content is kept in React nodes and attributes so React performs
 * normal HTML escaping. Callers must still validate user-controlled URLs.
 */
export function renderEmail(element: ReactNode): string {
  const markup = renderToStaticMarkup(element).replace(/<link\b[^>]*>/gi, (tag) => {
    const rel = tag.match(/\brel="([^"]+)"/i)?.[1]?.toLowerCase();
    const as = tag.match(/\bas="([^"]+)"/i)?.[1]?.toLowerCase();
    return rel === "preload" && as === "image" ? "" : tag;
  });

  return "<!DOCTYPE html>" + markup;
}
