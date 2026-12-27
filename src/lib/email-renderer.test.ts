import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderEmail } from "./email-renderer.ts";

test("renders a complete HTML email document", () => {
  const html = renderEmail(
    createElement(
      "html",
      { lang: "en" },
      createElement("head", null, createElement("meta", { charSet: "utf-8" })),
      createElement("body", null, createElement("p", null, "Welcome to FinFlow Track")),
    ),
  );

  assert.match(html, /^<!DOCTYPE html><html lang="en">/);
  assert.match(html, /<body><p>Welcome to FinFlow Track<\/p><\/body>/);
});

test("escapes dynamic text rather than treating it as HTML", () => {
  const html = renderEmail(
    createElement(
      "html",
      null,
      createElement(
        "body",
        null,
        createElement("p", null, "<script>alert('x')</script> & welcome"),
      ),
    ),
  );

  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;alert\(&#x27;x&#x27;\)&lt;\/script&gt; &amp; welcome/);
});

test("does not include React's image preload hints in email HTML", () => {
  const html = renderEmail(
    createElement(
      "html",
      null,
      createElement("head"),
      createElement(
        "body",
        null,
        createElement("img", { src: "https://www.finflowtrack.com/logo.png", alt: "FinFlowTrack" }),
      ),
    ),
  );

  assert.doesNotMatch(html, /<link[^>]*rel="preload"[^>]*as="image"/i);
  assert.match(html, /<img[^>]*src="https:\/\/www\.finflowtrack\.com\/logo\.png"/);
});
