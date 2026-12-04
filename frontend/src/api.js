export async function requisitarApi(caminho, opcoes) {
  const resposta = await fetch(`/api${caminho}`, opcoes);
  if (resposta.status === 401) {
    window.location.replace("/login");
    throw new Error("Sessão expirada.");
  }

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || !dados) {
    const mensagem = Array.isArray(dados?.message) ? dados.message.join(" ") : dados?.message;
    throw new Error(mensagem || "Não foi possível concluir a operação.");
  }
  return dados;
}

export function salvarNaApi(recurso, dados, id) {
  const editando = id != null;
  const caminho = editando ? `${recurso}/${id}` : recurso;

  return requisitarApi(caminho, {
    method: editando ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
}
