import { useEffect, useRef, useState } from "react";
import { requisitarApi, salvarNaApi } from "./api.js";

const formularioVazio = {
  placa: "",
  marca: "",
  modelo: "",
  ano: "",
  clienteId: "",
};

export default function Veiculos() {
  const [veiculos, setVeiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [formulario, setFormulario] = useState(formularioVazio);
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const campoPlaca = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const opcoes = { signal: controller.signal };

    async function carregarDados() {
      try {
        const [listaVeiculos, listaClientes] = await Promise.all([
          requisitarApi("/veiculos", opcoes),
          requisitarApi("/clientes", opcoes),
        ]);
        setVeiculos(listaVeiculos);
        setClientes(listaClientes);
      } catch (error) {
        if (!controller.signal.aborted) setErro(error.message);
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    carregarDados();
    return () => controller.abort();
  }, []);

  function alterarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  function editar({ id, placa, marca, modelo, ano, clienteId }) {
    setEditando(id);
    setFormulario({
      placa,
      marca,
      modelo,
      ano: String(ano),
      clienteId: String(clienteId),
    });
    setErro("");
    setMensagem("");
    campoPlaca.current.focus();
  }

  function limparFormulario() {
    setEditando(null);
    setFormulario(formularioVazio);
  }

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");
    setMensagem("");
    setSalvando(true);

    try {
      const dados = {
        ...formulario,
        ano: Number(formulario.ano),
        clienteId: Number(formulario.clienteId),
      };
      const salvo = await salvarNaApi("/veiculos", dados, editando);
      setVeiculos((atuais) => {
        const outros = atuais.filter(({ id }) => id !== salvo.id);
        return [...outros, salvo].sort((a, b) =>
          a.placa.localeCompare(b.placa),
        );
      });
      setMensagem(editando ? "Veículo atualizado." : "Veículo cadastrado.");
      limparFormulario();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <form className="form-cadastro" onSubmit={salvar}>
        <h2>{editando ? "Editar veículo" : "Novo veículo"}</h2>
        <fieldset disabled={carregando || salvando}>
          <label>
            Placa
            <input
              ref={campoPlaca}
              name="placa"
              placeholder="ABC1D23"
              value={formulario.placa}
              onChange={alterarCampo}
              maxLength={8}
              required
            />
          </label>
          <label>
            Marca
            <input
              name="marca"
              placeholder="Fiat"
              value={formulario.marca}
              onChange={alterarCampo}
              maxLength={60}
              required
            />
          </label>
          <label>
            Modelo
            <input
              name="modelo"
              placeholder="Argo"
              value={formulario.modelo}
              onChange={alterarCampo}
              maxLength={60}
              required
            />
          </label>
          <label>
            Ano
            <input
              name="ano"
              type="number"
              placeholder="2024"
              min="1000"
              max="9999"
              value={formulario.ano}
              onChange={alterarCampo}
              required
            />
          </label>
          <label>
            Cliente responsável
            <select
              name="clienteId"
              value={formulario.clienteId}
              onChange={alterarCampo}
              required
            >
              <option value="">Selecione um cliente</option>
              {clientes.map(({ id, nome }) => (
                <option key={id} value={id}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div className="acoes-cadastro">
          <button
            type="submit"
            disabled={carregando || salvando || clientes.length === 0}
          >
            {salvando ? "Salvando…" : "Salvar"}
          </button>
          {editando && (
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

      <section className="painel-registros" aria-labelledby="lista-veiculos">
        <div className="registros-cabecalho">
          <h2 id="lista-veiculos">Veículos cadastrados</h2>
        </div>
        {carregando && (
          <p className="estado-registros" role="status">
            Carregando veículos e clientes…
          </p>
        )}
        {!carregando && !erro && clientes.length === 0 && (
          <p className="estado-registros">
            Cadastre um cliente antes de cadastrar um veículo.
          </p>
        )}
        {!carregando &&
          !erro &&
          clientes.length > 0 &&
          veiculos.length === 0 && (
            <p className="estado-registros">Nenhum veículo cadastrado.</p>
          )}
        {veiculos.length > 0 && (
          <div
            className="tabela-cadastro"
            tabIndex={0}
            role="region"
            aria-labelledby="lista-veiculos"
          >
            <table aria-labelledby="lista-veiculos">
              <thead>
                <tr>
                  <th>Placa</th>
                  <th>Marca</th>
                  <th>Modelo</th>
                  <th>Ano</th>
                  <th>Cliente responsável</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {veiculos.map((veiculo) => (
                  <tr key={veiculo.id}>
                    <td>{veiculo.placa}</td>
                    <td>{veiculo.marca}</td>
                    <td>{veiculo.modelo}</td>
                    <td>{veiculo.ano}</td>
                    <td>{veiculo.cliente.nome}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => editar(veiculo)}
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
