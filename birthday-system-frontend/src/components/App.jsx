import { useEffect, useState } from "react";
import Login from "./Login.jsx";
import EnigmaList from "./enigmas/EnigmaList.jsx";
import EnigmaDetail from "./enigmas/EnigmaDetail.jsx";

export default function App() {
  const [path, setPath] = useState(
    () => window.location.hash.slice(1).replace(/\/+$/, "") || "/",
  );
  const enigmaMatch = path.match(/^\/home\/([^/]+)$/);
  const isAuthenticated = Boolean(sessionStorage.getItem("jwt"));

  useEffect(() => {
    const handleHashChange = () => {
      setPath(window.location.hash.slice(1).replace(/\/+$/, "") || "/");
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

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
