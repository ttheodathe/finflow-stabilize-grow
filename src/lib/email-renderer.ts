import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";

/**
 * Render a React email template to a complete HTML document.
 *
 * Dynamic content is kept in React nodes and attributes so React performs
 * normal HTML escaping. Callers must still validate user-controlled URLs.
 */
export function renderEmail(element: ReactNode): string {
  const markup = renderToStaticMarkup(element).replace(
    /<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="image")[^>]*\\/?>/gi,
    "",
  );
  return `<!DOCTYPE html>${markup}`;
}
