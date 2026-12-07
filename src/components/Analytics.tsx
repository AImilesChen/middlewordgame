const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const PLAUSIBLE_SCRIPT_URL =
  process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL || "https://plausible.io/js/script.js";
const CF_ANALYTICS_TOKEN = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-12XFR9QSM1";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-K4C284FV";
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "zpcku87mc4";
const AHREFS_ID = process.env.NEXT_PUBLIC_AHREFS_ANALYTICS_ID ?? "aGzwK+ZSm6cTNhEQgf+qWw";

/**
 * Renders async analytics tags directly inside <head> so platform verifiers
 * (Ahrefs, GA4, GTM, Microsoft Clarity) detect them immediately in raw HTML
 * without blocking page render.
 */
export function AnalyticsScripts() {
  return (
    <>
      {AHREFS_ID ? (
        <script
          async
          src="https://analytics.ahrefs.com/analytics.js"
          data-key={AHREFS_ID}
        />
      ) : null}

      {GA_ID ? (
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        />
      ) : null}

      {GTM_ID ? (
        <script
          async
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        />
      ) : null}

      {GA_ID || GTM_ID ? (
        <script
          dangerouslySetInnerHTML={{
            __html: [
              "window.dataLayer = window.dataLayer || [];",
              GTM_ID ? "window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });" : "",
              "function gtag(){window.dataLayer.push(arguments);}",
              "window.gtag = gtag;",
              "gtag('js', new Date());",
              GA_ID ? `gtag('config', '${GA_ID}');` : "",
            ]
              .filter(Boolean)
              .join("\n"),
          }}
        />
      ) : null}

      {CLARITY_ID ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${CLARITY_ID}");`,
          }}
        />
      ) : null}

      {PLAUSIBLE_DOMAIN ? (
        <script defer data-domain={PLAUSIBLE_DOMAIN} src={PLAUSIBLE_SCRIPT_URL} />
      ) : null}

      {CF_ANALYTICS_TOKEN ? (
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: CF_ANALYTICS_TOKEN })}
        />
      ) : null}
    </>
  );
}
