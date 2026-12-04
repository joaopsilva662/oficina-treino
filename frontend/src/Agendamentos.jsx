import { useEffect, useRef, useState } from "react";
import { requisitarApi, salvarNaApi } from "./api.js";

const formularioVazio = {
  veiculoId: "",
  dataAgendamento: "",
  servico: "",
  observacoes: "",
};
const formatoData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function horarioLocalParaCampo(data) {
  const horarioLocal = new Date(
    data.getTime() - data.getTimezoneOffset() * 60_000,
  );
  return horarioLocal.toISOString().slice(0, 16);
}

export default function Agendamentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [formulario, setFormulario] = useState(formularioVazio);
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const campoData = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const opcoes = { signal: controller.signal };

    async function carregarDados() {
      try {
        const [listaAgendamentos, listaVeiculos] = await Promise.all([
          requisitarApi("/agendamentos", opcoes),
          requisitarApi("/veiculos", opcoes),
        ]);
        setAgendamentos(listaAgendamentos);
        setVeiculos(listaVeiculos);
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

  function editarData({ id, dataAgendamento }) {
    setEditando(id);
    setFormulario({
      ...formularioVazio,
      dataAgendamento: horarioLocalParaCampo(new Date(dataAgendamento)),
    });
    setErro("");
    setMensagem("");
    campoData.current.focus();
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
      const data = new Date(formulario.dataAgendamento);
      if (
        !Number.isFinite(data.getTime()) ||
        horarioLocalParaCampo(data) !== formulario.dataAgendamento
      ) {
        throw new Error("Informe uma data e horário válidos.");
      }
      const dataAgendamento = data.toISOString();
      const dados = editando
        ? { dataAgendamento }
        : {
            ...formulario,
            dataAgendamento,
            veiculoId: Number(formulario.veiculoId),
          };

      const salvo = await salvarNaApi("/agendamentos", dados, editando);
      setAgendamentos((atuais) => {
        const outros = atuais.filter(({ id }) => id !== salvo.id);
        return [...outros, salvo].sort(
          (a, b) =>
            a.dataAgendamento.localeCompare(b.dataAgendamento) || a.id - b.id,
        );
      });
      setMensagem(
        editando ? "Data e horário atualizados." : "Agendamento cadastrado.",
      );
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
        <h2>{editando ? "Editar data e horário" : "Novo agendamento"}</h2>
        <fieldset disabled={carregando || salvando}>
          <label>
            Data e horário
            <input
              ref={campoData}
              name="dataAgendamento"
              type="datetime-local"
              value={formulario.dataAgendamento}
              onChange={alterarCampo}
              required
            />
          </label>
          {!editando && (
            <>
              <label>
                Veículo
                <select
                  name="veiculoId"
                  value={formulario.veiculoId}
                  onChange={alterarCampo}
                  required
                >
                  <option value="">Selecione um veículo</option>
                  {veiculos.map(({ id, placa, marca, modelo }) => (
                    <option key={id} value={id}>
                      {placa} · {marca} {modelo}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Serviço
                <input
                  name="servico"
                  placeholder="Troca de óleo e filtro"
                  value={formulario.servico}
                  onChange={alterarCampo}
                  maxLength={120}
                  required
                />
              </label>
              <label className="observacoes-agendamento">
                Observações
                <textarea
                  name="observacoes"
                  rows={3}
                  placeholder="Detalhes adicionais sobre o serviço"
                  value={formulario.observacoes}
                  onChange={alterarCampo}
                />
              </label>
            </>
          )}
        </fieldset>
        <div className="acoes-cadastro">
          <button
            type="submit"
            disabled={
              carregando || salvando || (!editando && veiculos.length === 0)
            }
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

      <section
        className="painel-registros"
        aria-labelledby="lista-agendamentos"
      >
        <div className="registros-cabecalho">
          <h2 id="lista-agendamentos">Agendamentos cadastrados</h2>
        </div>
        {carregando && (
          <p className="estado-registros" role="status">
            Carregando agendamentos…
          </p>
        )}
        {!carregando && !erro && veiculos.length === 0 && (
          <p className="estado-registros">
            Cadastre um veículo antes de agendar um serviço.
          </p>
        )}
        {!carregando &&
          !erro &&
          veiculos.length > 0 &&
          agendamentos.length === 0 && (
            <p className="estado-registros">Nenhum agendamento cadastrado.</p>
          )}
        {agendamentos.length > 0 && (
          <div
            className="tabela-cadastro"
            tabIndex={0}
            role="region"
            aria-labelledby="lista-agendamentos"
          >
            <table aria-labelledby="lista-agendamentos">
              <thead>
                <tr>
                  <th>Data e horário</th>
                  <th>Serviço</th>
                  <th>Observações</th>
                  <th>Cliente</th>
                  <th>Veículo</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {agendamentos.map((agendamento) => {
                  const { id, dataAgendamento, servico, observacoes, veiculo } =
                    agendamento;
                  return (
                    <tr key={id}>
                      <td>
                        <time dateTime={dataAgendamento}>
                          {formatoData.format(new Date(dataAgendamento))}
                        </time>
                      </td>
                      <td>{servico}</td>
                      <td className="observacoes-tabela">
                        {observacoes ?? "—"}
                      </td>
                      <td>
                        <strong>{veiculo.cliente.nome}</strong>
                        <br />
                        {veiculo.cliente.telefone}
                        <br />
                        {veiculo.cliente.email}
                      </td>
                      <td>
                        <strong>{veiculo.placa}</strong>
                        <br />
                        {veiculo.marca} {veiculo.modelo} · {veiculo.ano}
                      </td>
                      <td>
                        <button
                          type="button"
                          disabled={salvando}
                          onClick={() => editarData(agendamento)}
                        >
                          Editar data e horário
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
