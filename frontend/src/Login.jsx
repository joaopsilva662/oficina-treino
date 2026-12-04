import { useState } from "react";
import Marca from "./Marca.jsx";

export default function Login() {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const { email, senha } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    setError("");
    setSending(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      if (response.status === 400 || response.status === 401) {
        setError("E-mail ou senha inválidos.");
      } else if (response.ok) {
        // A página principal confirma a sessão usando o cookie recebido.
        window.location.replace("/");
      } else {
        setError("Não foi possível entrar. Tente novamente.");
      }
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="login">
      <div className="login-foto">
        <a
          className="foto-credito"
          href="https://commons.wikimedia.org/wiki/File:Car_repair_in_an_auto_shop_with_tools_and_equipment_present_on_the_floor_and_a_partially_disassembled_vehicle_on_a_lift.jpg"
        >
          Foto por Shixart1985
        </a>
      </div>
      <div className="login-painel">
        <div className="login-conteudo">
          <Marca />
          <h1>Entrar</h1>
          <form onSubmit={submit}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="nome@example.test"
              autoComplete="username"
              required
            />

            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              name="senha"
              type="password"
              placeholder="Digite sua senha"
              autoComplete="current-password"
              required
            />

            {error && (
              <p className="aviso erro" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={sending}>
              {sending ? "Entrando…" : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
