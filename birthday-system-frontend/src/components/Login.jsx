import { useEffect, useRef, useState } from "react";
import config from "../config.js";
import loginImage from "../assets/imgLogin.png";
import { navigate } from "../utils/navigation.js";

export default function Login() {
  const googleButton = useRef(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!config.googleClientID || !googleButton.current) return;

    const renderGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleButton.current) return;

      window.google.accounts.id.initialize({
        client_id: config.googleClientID,
        callback: ({ credential }) => {
          if (!credential) {
            setMessage("Google no devolvió una credencial. Inténtalo de nuevo.");
            return;
          }

          // La API verifica este ID token antes de autorizar las peticiones del usuario.
          const profile = decodeGoogleCredential(credential);
          sessionStorage.setItem("jwt", credential);
          sessionStorage.setItem("email", profile.email || "");
          sessionStorage.setItem("name", profile.name || "Usuario");
          window.dispatchEvent(new Event("authchange"));
          navigate("/home");
        },
      });

      googleButton.current.replaceChildren();
      window.google.accounts.id.renderButton(googleButton.current, {
        theme: "outline",
        size: "large",
        text: "signin_with",
      });
    };

    let script = document.querySelector("script[data-google-identity]");
    if (!script) {
      script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.dataset.googleIdentity = "true";
      script.addEventListener("load", renderGoogleButton);
      document.head.appendChild(script);
    } else {
      script.addEventListener("load", renderGoogleButton);
    }

    if (window.google?.accounts?.id) renderGoogleButton();

    return () => script.removeEventListener("load", renderGoogleButton);
  }, []);

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-content">
          <span className="login-eyebrow">El Enigma</span>
          <h1 className="login-heading">Tu próxima historia empieza aquí</h1>
          <p className="login-description">Inicia sesión con tu cuenta de Google</p>
          {config.googleClientID ? (
            <div className="google-button" ref={googleButton} />
          ) : (
            <p className="login-notice">
              Configura VITE_CLIENTID en el archivo .env para activar el acceso.
            </p>
          )}
          {message && <p className="login-notice" role="status">{message}</p>}
        </div>
        <div className="login-visual">
          <img src={loginImage} alt="Un tablero de investigación lleno de pistas" />
          <div className="login-visual-caption">
            <span>Observa las pistas.</span>
            <span>Conecta la historia.</span>
          </div>
        </div>
      </section>
    </main>
  );
}

function decodeGoogleCredential(credential) {
  try {
    const encodedPayload = credential.split(".")[1];
    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return {};
  }
}
