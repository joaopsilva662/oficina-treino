import Marca from "./Marca.jsx";

export default function Menu({
  paginas,
  caminhoAtual,
  usuario,
  onSair,
  saindo,
}) {
  const iniciais = usuario
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((nome) => nome[0])
    .join("");

  return (
    <aside className="menu">
      <a className="menu-marca" href="/" aria-label="Oficina Mecânica, início">
        <Marca />
      </a>
      <nav aria-label="Menu principal">
        {paginas.map(({ caminho, nome }) => (
          <a
            key={caminho}
            href={caminho}
            aria-current={caminho === caminhoAtual ? "page" : undefined}
          >
            {nome}
          </a>
        ))}
      </nav>
      <div className="menu-conta">
        <div className="menu-usuario">
          <span className="menu-iniciais" aria-hidden="true">
            {iniciais}
          </span>
          <span className="menu-nome">{usuario}</span>
        </div>
        <button type="button" onClick={onSair} disabled={saindo}>
          {saindo ? "Saindo…" : "Sair"}
        </button>
      </div>
    </aside>
  );
}
