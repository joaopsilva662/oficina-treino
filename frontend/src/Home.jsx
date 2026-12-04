import { useState } from "react";
import Agendamentos from "./Agendamentos.jsx";
import Clientes from "./Clientes.jsx";
import Menu from "./Menu.jsx";
import Veiculos from "./Veiculos.jsx";

const paginas = [
  { caminho: "/", nome: "Início" },
  {
    caminho: "/clientes",
    nome: "Clientes",
    descricao: "Cadastro e consulta de clientes.",
    Componente: Clientes,
  },
  {
    caminho: "/veiculos",
    nome: "Veículos",
    descricao: "Veículos e seus responsáveis.",
    Componente: Veiculos,
  },
  {
    caminho: "/agendamentos",
    nome: "Agendamentos",
    descricao: "Serviços marcados e alterações de horário.",
    Componente: Agendamentos,
  },
];

export default function Home({ nome, caminho }) {
  const [saindo, setSaindo] = useState(false);
  const [erroSaida, setErroSaida] = useState(false);
  const pagina = paginas.find((item) => item.caminho === caminho) ?? paginas[0];
  const Cadastro = pagina.Componente;

  async function sair() {
    setSaindo(true);
    setErroSaida(false);

    try {
      const resposta = await fetch("/api/auth/logout", { method: "POST" });
      if (!resposta.ok) throw new Error();
      window.location.replace("/login");
    } catch {
      setErroSaida(true);
      setSaindo(false);
    }
  }

  return (
    <div className="aplicacao">
      <Menu
        paginas={paginas}
        caminhoAtual={pagina.caminho}
        usuario={nome}
        onSair={sair}
        saindo={saindo}
      />
      <main className={Cadastro ? "conteudo cadastro" : "conteudo"}>
        {erroSaida && (
          <p className="aviso erro" role="alert">
            Não foi possível sair. Tente novamente.
          </p>
        )}
        {Cadastro ? (
          <>
            <header className="cabecalho-pagina">
              <h1>{pagina.nome}</h1>
            </header>
            <Cadastro />
          </>
        ) : (
          <>
            <header className="boas-vindas">
              <h1>Olá, {nome}.</h1>
            </header>
            <nav className="atalhos" aria-label="Áreas da oficina">
              {paginas
                .filter(({ Componente }) => Componente)
                .map(({ caminho, nome: titulo, descricao }) => (
                  <a key={caminho} href={caminho} className="atalho">
                    <span>
                      <strong>{titulo}</strong>
                      <span>{descricao}</span>
                    </span>
                    <span className="atalho-seta" aria-hidden="true">
                      →
                    </span>
                  </a>
                ))}
            </nav>
          </>
        )}
      </main>
    </div>
  );
}
