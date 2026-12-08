import { useEffect, useState } from "react";
import Login from "./Login.jsx";
import EnigmaList from "./enigmas/EnigmaList.jsx";
import EnigmaDetail from "./enigmas/EnigmaDetail.jsx";
import { getRoutePath, navigate } from "../utils/navigation.js";

export default function App() {
  const [path, setPath] = useState(getRoutePath);
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(sessionStorage.getItem("jwt")),
  );
  const enigmaMatch = path.match(/^\/home\/([^/]+)$/);

  useEffect(() => {
    const handleNavigationChange = () => {
      setPath(getRoutePath());
      setIsAuthenticated(Boolean(sessionStorage.getItem("jwt")));
    };

    window.addEventListener("popstate", handleNavigationChange);
    window.addEventListener("authchange", handleNavigationChange);

    return () => {
      window.removeEventListener("popstate", handleNavigationChange);
      window.removeEventListener("authchange", handleNavigationChange);
    };
  }, []);

  useEffect(() => {
    if (path !== "/" && !isAuthenticated) {
      navigate("/");
    } else if (path === "/" && isAuthenticated) {
      navigate("/home");
    }
  }, [path, isAuthenticated]);

  if (path === "/home" && isAuthenticated) return <EnigmaList />;
  if (enigmaMatch && isAuthenticated) {
    return <EnigmaDetail idenigma={decodeURIComponent(enigmaMatch[1])} />;
  }
  return <Login />;
}
