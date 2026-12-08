import { useEffect } from "react";
import Login from "./Login.jsx";
import EnigmaList from "./enigmas/EnigmaList.jsx";
import EnigmaDetail from "./enigmas/EnigmaDetail.jsx";

export default function App() {
  const path = window.location.hash.slice(1).replace(/\/+$/, "") || "/";
  const enigmaMatch = path.match(/^\/home\/([^/]+)$/);
  const isAuthenticated = Boolean(sessionStorage.getItem("jwt"));

  useEffect(() => {
    if (path !== "/" && !isAuthenticated) {
      window.location.hash = "/";
    } else if (path === "/" && isAuthenticated) {
      window.location.hash = "/home";
    }
  }, [path, isAuthenticated]);

  if (path === "/home" && isAuthenticated) return <EnigmaList />;
  if (enigmaMatch && isAuthenticated) {
    return <EnigmaDetail idenigma={decodeURIComponent(enigmaMatch[1])} />;
  }
  return <Login />;
}
