import { navigate } from "../utils/navigation.js";

export default function Header() {
  const email = sessionStorage.getItem("email");
  const name = sessionStorage.getItem("name");

  if (!email) return null;

  const onLogout = () => {
    window.google?.accounts?.id?.disableAutoSelect();
    ["email", "name", "jwt", "googleCredential"].forEach((key) =>
      sessionStorage.removeItem(key),
    );
    window.dispatchEvent(new Event("authchange"));
    navigate("/");
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a
          className="site-brand"
          href={`${import.meta.env.BASE_URL}`}
          aria-label="El Enigma, inicio"
          onClick={(event) => {
            event.preventDefault();
            navigate("/");
          }}
        >
          <span className="site-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="10.8" cy="10.8" r="6.3" />
              <path d="m15.4 15.4 4.1 4.1M8.8 9.2c.2-1 1-1.6 2-1.6 1.2 0 2 .7 2 1.8 0 1.6-2 1.7-2 3.2M10.8 15.2v.1" />
            </svg>
          </span>
          <span className="site-brand-copy">
            <strong>El Enigma</strong>
            <small>Una historia por descubrir</small>
          </span>
        </a>

        <nav className="site-navigation" aria-label="Navegación principal">
          <a
            className="site-navigation-link"
            href={`${import.meta.env.BASE_URL}home`}
            onClick={(event) => {
              event.preventDefault();
              navigate("/home");
            }}
          >
            <span className="site-navigation-dot" aria-hidden="true" />
            Enigmas
          </a>
        </nav>

        <div className="site-account">
          <span className="site-account-name" title={name || email}>
            {name || email}
          </span>
          <button className="site-logout-button" type="button" onClick={onLogout}>
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}
