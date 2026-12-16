import { NextRequest, NextResponse } from "next/server";
import { isSameOrigin, shouldRequireSameOrigin } from "@/lib/requestSecurity";
import {
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_NAME_PRODUCTION,
  MEMBER_SESSION_COOKIE,
} from "@/lib/authCookieNames";
import {
  GEO_INTERNAL_PREFIX,
  LP_AREA_PATH,
  LP_AREA_TARGET,
  LP_DOMAIN_ALLOWED_PREFIXES,
  LP_DOMAIN_SITE_PAGES,
  LP_DOMAINS,
  REGICENTER_QUALIFY_FORM_PATH,
} from "@/lib/lp-domains";
import { LP_PATH_AREAS } from "@/lib/lp-path-areas";

const PUBLIC_PREFIXES = [
  "/sign-in",
  "/sign-up",
  "/change-password",
  "/invite",
  "/portal",
  "/politica-de-privacidade",
  "/termos-de-uso",
  "/exclusao-de-dados",
  "/b/",
  "/c/",
  "/f/",
  "/p/",
  "/cardapio/",
  "/estadia/",
  "/pagar/",
  "/loja/",
  "/checkout",
  "/obrigado",
  "/r/",
  "/u/",
  "/relatorio/",
  "/api/relatorio/",
  "/api/auth/login",
  "/api/auth/session-login",
  "/api/auth/member",
  "/api/webhooks",
  "/api/atrako/commerce/webhook",
  "/api/atrako/commerce/public",
  "/api/atrako/agenda/public",
  "/api/atrako/oauth/",
  "/api/portal",
];

function isPublicPath(pathname: string): boolean {
  if (pathname === "/") return true;
  // LP pública; painel /{slug}/crm exige sessão (igual Regicenter em /crm no host LP).
  if (pathname === "/vilaris" || pathname === "/vilaris/") return true;
  if (pathname === "/vilaris/consultoria" || pathname.startsWith("/vilaris/consultoria/")) return true;
  if (pathname === "/vilaris/crm" || pathname.startsWith("/vilaris/crm/")) return false;
  if (pathname === "/somma" || pathname === "/somma/" || pathname.startsWith("/somma/")) {
    if (pathname === "/somma/crm" || pathname.startsWith("/somma/crm/")) return false;
    return true;
  }
  return PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(p));
}

/**
 * Painel inside sales no host do Atrako:
 * /vilaris/crm e /somma/crm → /atendimento (mesmo alvo de lp.regicenter.com/crm).
 */
function rewritePathAreaCrm(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  const area = LP_PATH_AREAS.find(
    (item) => pathname === item.prefix || pathname.startsWith(`${item.prefix}/`),
  );
  if (!area) return null;
  if (process.env.ATRAKO_DEV_OPEN_ACCESS !== "1" && !hasSessionCookie(request)) {
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(signIn);
  }
  const rest = pathname.slice(area.prefix.length);
  const target = request.nextUrl.clone();
  target.pathname = `${LP_AREA_TARGET}${rest || ""}`;
  const res = NextResponse.rewrite(target);
  res.headers.set("x-pathname", pathname);
  return res;
}

function hasSessionCookie(request: NextRequest): boolean {
  const internalName =
    process.env.NODE_ENV === "production" ? AUTH_COOKIE_NAME_PRODUCTION : AUTH_COOKIE_NAME;
  return Boolean(
    request.cookies.get(internalName)?.value ||
      request.cookies.get(MEMBER_SESSION_COOKIE)?.value,
  );
}

/** Auth de páginas: shell SaaS e /admin exigem sessão (exceto ATRAKO_DEV_OPEN_ACCESS=1). */
export default function middleware(request: NextRequest) {
  const production = process.env.NODE_ENV === "production";
  if (
    shouldRequireSameOrigin(request.nextUrl.pathname, request.method, production, request) &&
    !isSameOrigin(request)
  ) {
    return NextResponse.json({ error: "Origem da requisição não permitida" }, { status: 403 });
  }

  const { pathname } = request.nextUrl;
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const lp = LP_DOMAINS[host];
  const qualifyForm =
    pathname === REGICENTER_QUALIFY_FORM_PATH || pathname.startsWith(`${REGICENTER_QUALIFY_FORM_PATH}/`);
  if (production && qualifyForm && !lp) {
    const dest = new URL(`https://lp.regicenter.com${pathname}`);
    dest.search = request.nextUrl.search;
    return NextResponse.redirect(dest, 308);
  }
  if (lp) {
    // Atrás do Traefik o request chega em http; o domínio público é sempre https.
    const origin = production ? `https://${host}` : `http://${request.headers.get("host")}`;
    const site = `${GEO_INTERNAL_PREFIX}/${lp.canonicalHost}`;
    const rewriteTo = (internal: string) => {
      const target = request.nextUrl.clone();
      target.pathname = internal;
      return NextResponse.rewrite(target);
    };
    // www → apex canônico
    if (production && host !== lp.canonicalHost) {
      const dest = new URL(pathname + request.nextUrl.search, `https://${lp.canonicalHost}`);
      return NextResponse.redirect(dest, 308);
    }
    if (pathname === "/") {
      if (lp.appHome) return rewriteTo(lp.appHome);
      return NextResponse.next();
    }
    // Consultoria financeira (Vilaris): /consultoria → app /vilaris/consultoria
    if (
      lp.appHome === "/vilaris" &&
      (pathname === "/consultoria" || pathname === "/consultoria/")
    ) {
      return rewriteTo("/vilaris/consultoria");
    }
    if (
      lp.appHome === "/vilaris" &&
      (pathname === "/vilaris/consultoria" || pathname.startsWith("/vilaris/consultoria/"))
    ) {
      const dest = new URL("/consultoria" + request.nextUrl.search, origin);
      return NextResponse.redirect(dest, 308);
    }
    // Paths do Atrako no domínio do cliente → URLs canônicas da LP
    if (lp.appHome && (pathname === lp.appHome || pathname === `${lp.appHome}/`)) {
      const dest = new URL("/" + request.nextUrl.search, origin);
      return NextResponse.redirect(dest, 308);
    }
    if (lp.appHome && (pathname === `${lp.appHome}/crm` || pathname.startsWith(`${lp.appHome}/crm/`))) {
      const rest = pathname.slice(`${lp.appHome}/crm`.length);
      const dest = new URL(`${LP_AREA_PATH}${rest}` + request.nextUrl.search, origin);
      return noindex(NextResponse.redirect(dest, 308));
    }
    if (qualifyForm) return NextResponse.next();
    if (lp.geoBasePath && (pathname === lp.geoBasePath || pathname.startsWith(`${lp.geoBasePath}/`))) {
      return rewriteTo(`${site}/g${pathname.slice(lp.geoBasePath.length)}`);
    }
    if (LP_DOMAIN_SITE_PAGES.includes(pathname)) return rewriteTo(`${site}${pathname}`);
    if (["/robots.txt", "/sitemap.xml", "/llms.txt", "/llms-full.txt", "/indexnow.txt"].includes(pathname)) return NextResponse.next();
    if (pathname === "/social" || pathname.startsWith("/social/")) {
      const inbox = pathname.startsWith("/social/inbox") || pathname.startsWith("/social/contacts");
      const dest = new URL(inbox ? `${LP_AREA_PATH}/conversas` : `${LP_AREA_PATH}/mensagens`, origin);
      dest.searchParams.set("canal", "instagram");
      return noindex(NextResponse.redirect(dest));
    }
    if (LP_DOMAIN_ALLOWED_PREFIXES.some((p) => pathname.startsWith(p))) {
      return pathname.startsWith("/api/") ? NextResponse.next() : noindex(NextResponse.next());
    }
    if (pathname === LP_AREA_PATH || pathname.startsWith(`${LP_AREA_PATH}/`)) {
      if (!hasSessionCookie(request)) {
        const signIn = new URL("/sign-in", origin);
        signIn.searchParams.set("next", pathname + request.nextUrl.search);
        return noindex(NextResponse.redirect(signIn));
      }
      return noindex(rewriteTo(LP_AREA_TARGET + pathname.slice(LP_AREA_PATH.length)));
    }
    // Endereço inexistente: 404 de verdade (redirecionar para a home vira "soft 404" no Google).
    return rewriteTo(`${site}/404`);
  }

  // LP Vilaris canônica no domínio do cliente; /vilaris/crm no Atrako permanece.
  if (production && (pathname === "/vilaris" || pathname === "/vilaris/")) {
    const dest = new URL("/" + request.nextUrl.search, "https://vilarisgestao.com.br");
    return NextResponse.redirect(dest, 308);
  }
  if (production && (pathname === "/vilaris/consultoria" || pathname.startsWith("/vilaris/consultoria/"))) {
    const dest = new URL("/consultoria" + request.nextUrl.search, "https://vilarisgestao.com.br");
    return NextResponse.redirect(dest, 308);
  }

  if (pathname.startsWith(`${GEO_INTERNAL_PREFIX}/`) || APP_NOINDEX_PREFIXES.some((p) => pathname.startsWith(p))) {
    const res = authGate(request);
    return noindex(res);
  }

  return authGate(request);
}

/** Páginas do host do app que nunca devem aparecer em buscadores. */
const APP_NOINDEX_PREFIXES = ["/sign-in", "/sign-up", "/change-password", "/invite", "/pagar/", "/relatorio/", "/portal", "/checkout", "/obrigado", "/u/", "/r/"];

function noindex(res: NextResponse) {
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

function authGate(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathAreaCrm = rewritePathAreaCrm(request);
  if (pathAreaCrm) return noindex(pathAreaCrm);

  if (pathname === "/social" || pathname.startsWith("/social/")) {
    const inbox = pathname.startsWith("/social/inbox") || pathname.startsWith("/social/contacts");
    const dest = new URL(inbox ? "/atendimento/conversas" : "/atendimento/mensagens", request.url);
    dest.searchParams.set("canal", "instagram");
    return NextResponse.redirect(dest);
  }

  if (process.env.ATRAKO_DEV_OPEN_ACCESS === "1") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/_next") || pathname.includes(".")) {
    return NextResponse.next();
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  // API routes enforce auth in handlers; middleware only gates pages.
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  if (!hasSessionCookie(request)) {
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(signIn);
  }

  if (pathname.startsWith("/admin")) {
    // Page gate: cookie present; role checked in APIs / layout.
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)", "/api/(.*)"],
};
