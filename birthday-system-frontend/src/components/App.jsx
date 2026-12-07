import { useEffect } from "react";
import Login from "./Login.jsx";
import EnigmaList from "./enigmas/EnigmaList.jsx";

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const isAuthenticated = Boolean(sessionStorage.getItem("jwt"));

  useEffect(() => {
    if (path === "/home" && !isAuthenticated) {
      window.location.replace("/");
    } else if (path === "/" && isAuthenticated) {
      window.location.replace("/home");
    }
  }, [path, isAuthenticated]);

  if (path === "/home" && isAuthenticated) return <EnigmaList />;
  return <Login />;
}
