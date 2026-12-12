import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

// CSP notes:
// - `'unsafe-inline'` in script-src is required by the JSON-LD block in
//   layout.tsx (type="application/ld+json" — not executable JS, but CSP still
//   gates it). Nonce-based CSP would need middleware and per-request rendering.
// - `'unsafe-inline'` in style-src is required by next/font's injected
//   @font-face <style> tag and by React inline style props.
// - next/font/google self-hosts fonts at build time, so no fonts.googleapis.com.
// - Vercel Analytics/Speed Insights load from va.vercel-scripts.com and beacon
//   to vitals.vercel-insights.com.
function createContentSecurityPolicy() {
  const scriptSrc = [
    "script-src",
    "'self'",
    "'unsafe-inline'",
    ...(process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : []),
    "https://va.vercel-scripts.com",
  ].join(" ");

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://va.vercel-scripts.com https://vitals.vercel-insights.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
}

function createSecurityHeaders() {
  return [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "geolocation=(), microphone=(), camera=(), payment=()",
    },
    { key: "X-DNS-Prefetch-Control", value: "on" },
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "Content-Security-Policy", value: createContentSecurityPolicy() },
  ];
}

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: createSecurityHeaders() }];
  },
  // English is the canonical, unprefixed locale: all pages live under
  // app/[locale]/, `/` is internally rewritten to the prerendered /en page
  // (beforeFiles — plain rewrites run after static pages are matched and
  // would never fire for `/`), and the /en alias 308s back to `/` so the
  // canonical URL stays unique. Translated locales (/ru, ...) serve at
  // their prefix directly. No middleware, no locale detection — static SSG.
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      {
        source: "/files/yuri-semenenko-senior-frontend-engineer-cv.pdf",
        destination: "/files/yuri-semenenko-cv.pdf",
        permanent: true,
      },
      {
        source: "/files/yuri-semenenko-lead-frontend-engineer-cv.pdf",
        destination: "/files/yuri-semenenko-cv.pdf",
        permanent: true,
      },
      {
        source: "/files/yuri-semenenko-lead-frontend-engineer-cv-ru.pdf",
        destination: "/files/yuri-semenenko-cv-ru.pdf",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/en" }],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default withBundleAnalyzer(nextConfig);
