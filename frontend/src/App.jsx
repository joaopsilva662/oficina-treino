import { useEffect, useState } from "react";
import Home from "./Home.jsx";
import Login from "./Login.jsx";

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const isLoginPage = path === "/login";
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingFailed, setCheckingFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        // O navegador envia o cookie ao proxy na mesma origem.
        const response = await fetch("/api/auth/me", {
          signal: controller.signal,
        });
        if (response.status === 401 && !isLoginPage) {
          window.location.replace("/login");
          return;
        }
        if (response.ok && isLoginPage) {
          window.location.replace("/");
          return;
        }
        if (response.ok) setUser(await response.json());
        else if (response.status !== 401) setCheckingFailed(true);
        setLoading(false);
      } catch (error) {
        if (error.name === "AbortError") return;
        setCheckingFailed(true);
        setLoading(false);
      }
    }

    function checkRestoredPage(event) {
      // Ao voltar pelo histórico, o navegador pode restaurar a página antiga.
      if (event.persisted) window.location.reload();
    }

    checkSession();
    window.addEventListener("pageshow", checkRestoredPage);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", checkRestoredPage);
    };
  }, [isLoginPage]);

  if (loading)
    return (
      <main className="estado-sessao">
        <p role="status">Verificando sessão…</p>
      </main>
    );
  if (checkingFailed) {
    return (
      <main className="estado-sessao">
        <p className="aviso erro" role="alert">
          Não foi possível verificar a sessão.
        </p>
        <button onClick={() => window.location.reload()}>
          Tentar novamente
        </button>
      </main>
    );
  }
  if (isLoginPage) return <Login />;

  return <Home nome={user.nome} caminho={path} />;
}
