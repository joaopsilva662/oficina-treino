import { useEffect, useRef, useState } from "react";
import { requisitarApi, salvarNaApi } from "./api.js";

const formularioVazio = { nome: "", cpf: "", telefone: "", email: "" };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [formulario, setFormulario] = useState(formularioVazio);
  const [edicao, setEdicao] = useState(null);
  const [busca, setBusca] = useState("");
  const [consulta, setConsulta] = useState({ termo: "" });
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const campoNome = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function carregarClientes() {
      setCarregando(true);
      setErro("");

      try {
        const query = consulta.termo
          ? `?${new URLSearchParams({ busca: consulta.termo })}`
          : "";
        const lista = await requisitarApi(`/clientes${query}`, {
          signal: controller.signal,
        });
        setClientes(lista);
      } catch (error) {
        if (!controller.signal.aborted) setErro(error.message);
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    carregarClientes();
    return () => controller.abort();
  }, [consulta]);

  function buscar(evento) {
    evento.preventDefault();
    setMensagem("");
    setConsulta({ termo: busca.trim() });
  }

  function alterarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  function iniciarEdicao({ id, cpf, nome, telefone, email }) {
    setEdicao({ id, cpf });
    // A API fornece apenas a máscara. Um CPF novo substitui o anterior.
    setFormulario({ nome, telefone, email, cpf: "" });
    setErro("");
    setMensagem("");
    campoNome.current.focus();
  }

  function limparFormulario() {
    setEdicao(null);
    setFormulario(formularioVazio);
  }

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");
    setMensagem("");
    setSalvando(true);

    try {
      await salvarNaApi("/clientes", formulario, edicao?.id);
      limparFormulario();
      // Cria uma nova consulta para atualizar a tabela com o filtro atual.
      setConsulta({ termo: consulta.termo });
      setMensagem(edicao ? "Cliente atualizado." : "Cliente cadastrado.");
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <form onSubmit={salvar} className="form-cadastro">
        <h2>{edicao ? "Editar cliente" : "Novo cliente"}</h2>
        <fieldset disabled={salvando}>
          <label>
            Nome
            <input
              ref={campoNome}
              name="nome"
              placeholder="Nome completo do cliente"
              value={formulario.nome}
              onChange={alterarCampo}
              maxLength={120}
              required
            />
          </label>
          <label>
            {edicao ? "Novo CPF" : "CPF"}
            <input
              name="cpf"
              placeholder="000.000.000-00"
              value={formulario.cpf}
              onChange={alterarCampo}
              inputMode="numeric"
              maxLength={14}
              autoComplete="off"
              required={!edicao}
              aria-describedby={edicao ? "cpf-atual" : undefined}
            />
            {edicao && (
              <small id="cpf-atual">
                CPF atual {edicao.cpf}. Deixe em branco para mantê-lo.
              </small>
            )}
          </label>
          <label>
            Telefone
            <input
              name="telefone"
              type="tel"
              placeholder="(11) 90000-0000"
              value={formulario.telefone}
              onChange={alterarCampo}
              maxLength={20}
              required
            />
          </label>
          <label>
            E-mail
            <input
              name="email"
              type="email"
              placeholder="cliente@example.test"
              value={formulario.email}
              onChange={alterarCampo}
              maxLength={191}
              required
            />
          </label>
        </fieldset>
        <div className="acoes-cadastro">
          <button type="submit" disabled={salvando || carregando}>
            {salvando ? "Salvando…" : "Salvar"}
          </button>
          {edicao && (
            <button
              type="button"
              disabled={salvando}
              onClick={limparFormulario}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {erro && (
        <p className="aviso erro" role="alert">
          {erro}
        </p>
      )}
      {mensagem && (
        <p className="aviso sucesso" role="status">
          {mensagem}
        </p>
      )}

      <section className="painel-registros" aria-labelledby="lista-clientes">
        <div className="registros-cabecalho">
          <h2 id="lista-clientes">Clientes cadastrados</h2>
          <form className="busca-clientes" onSubmit={buscar}>
            <label>
              Pesquisar por nome ou telefone
              <input
                type="search"
                placeholder="Davi ou (11) 90000-0000"
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
                maxLength={191}
              />
            </label>
            <button type="submit" disabled={carregando || salvando}>
              Buscar
            </button>
          </form>
        </div>

        {carregando && (
          <p className="estado-registros" role="status">
            Carregando clientes…
          </p>
        )}
        {!carregando && !erro && clientes.length === 0 && (
          <p className="estado-registros">Nenhum cliente encontrado.</p>
        )}
        {clientes.length > 0 && (
          <div
            className="tabela-cadastro"
            tabIndex={0}
            role="region"
            aria-labelledby="lista-clientes"
          >
            <table aria-labelledby="lista-clientes">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>E-mail</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((cliente) => (
                  <tr key={cliente.id}>
                    <td>{cliente.nome}</td>
                    <td>{cliente.cpf}</td>
                    <td>{cliente.telefone}</td>
                    <td>{cliente.email}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => iniciarEdicao(cliente)}
                        disabled={salvando}
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
