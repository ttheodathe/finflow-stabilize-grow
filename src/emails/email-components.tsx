import type {
  AnchorHTMLAttributes,
  HTMLAttributes,
  ImgHTMLAttributes,
  ReactNode,
} from "react";

type DivProps = HTMLAttributes<HTMLDivElement>;

export function Html({
  children,
  lang = "en",
  ...props
}: HTMLAttributes<HTMLHtmlElement>) {
  return (
    <html lang={lang} {...props}>
      {children}
    </html>
  );
}

export function Head({
  children,
  ...props
}: HTMLAttributes<HTMLHeadElement>) {
  return (
    <head {...props}>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      {children}
    </head>
  );
}

/** Hidden inbox preheader text displayed by email clients beside the subject. */
export function Preview({ children, style, ...props }: DivProps) {
  return (
    <div
      aria-hidden="true"
      {...props}
      style={{
        display: "none",
        maxHeight: 0,
        maxWidth: 0,
        overflow: "hidden",
        opacity: 0,
        color: "transparent",
        lineHeight: "1px",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Body({
  children,
  ...props
}: HTMLAttributes<HTMLBodyElement>) {
  return <body {...props}>{children}</body>;
}

export function Container({ children, style, ...props }: DivProps) {
  return (
    <div {...props} style={{ width: "100%", margin: "0 auto", ...style }}>
      {children}
    </div>
  );
}

export function Section({ children, ...props }: DivProps) {
  return <div {...props}>{children}</div>;
}

export function Text({
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props}>{children}</p>;
}

export function Heading({
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return <h1 {...props}>{children}</h1>;
}

export function Hr(props: HTMLAttributes<HTMLHRElement>) {
  return <hr {...props} />;
}

export function Button({
  children,
  style,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { children?: ReactNode }) {
  return (
    <a
      {...props}
      style={{
        display: "inline-block",
        textDecoration: "none",
        ...style,
      }}
    >
      {children}
    </a>
  );
}

export function Link(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} />;
}

export function Img(props: ImgHTMLAttributes<HTMLImageElement>) {
  return <img {...props} />;
}
