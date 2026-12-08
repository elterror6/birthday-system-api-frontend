export function getRoutePath() {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "") || "";
  const pathname = window.location.pathname;
  const route = base && pathname.startsWith(base)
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
