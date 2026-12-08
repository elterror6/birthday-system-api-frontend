import { useEffect, useState } from "react";
import Login from "./Login.jsx";
import EnigmaList from "./enigmas/EnigmaList.jsx";
import EnigmaDetail from "./enigmas/EnigmaDetail.jsx";

export default function App() {
  const [path, setPath] = useState(
    () => window.location.hash.slice(1).replace(/\/+$/, "") || "/",
  );
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(sessionStorage.getItem("jwt")),
  );
  const enigmaMatch = path.match(/^\/home\/([^/]+)$/);

  useEffect(() => {
    const handleNavigationChange = () => {
      setPath(window.location.hash.slice(1).replace(/\/+$/, "") || "/");
      setIsAuthenticated(Boolean(sessionStorage.getItem("jwt")));
    };

    window.addEventListener("hashchange", handleNavigationChange);
    window.addEventListener("authchange", handleNavigationChange);
    handleNavigationChange();

    return () => {
      window.removeEventListener("hashchange", handleNavigationChange);
      window.removeEventListener("authchange", handleNavigationChange);
    };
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
