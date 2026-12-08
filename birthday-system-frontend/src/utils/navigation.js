export function getRoutePath() {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "") || "";
  const fallbackRoute = new URLSearchParams(window.location.search).get("route");
  const pathname = fallbackRoute != null
    ? `/${fallbackRoute.replace(/^\/+|\/+$/g, "")}`
    : window.location.pathname;
  const route = base && !fallbackRoute && pathname.startsWith(base)
    ? pathname.slice(base.length) || "/"
    : pathname || "/";
  return route.replace(/\/+$/, "") || "/";
}

export function navigate(route) {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "") || "";
  const nextUrl = `${base}${route === "/" ? "/" : route}`;
  window.history.pushState({}, "", nextUrl);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
