import { useMemo, useState } from "react";
import "./gestao.css";

type Perfil = {
  id: string;
  nome: string;
  email: string;
  tipo: "jovem" | "lider";
};
type Presenca = {
  id: string;
  ebd_id: string;
  jovem_id: string;
  horario_checkin: string;
  xp: number;
};

export function PainelJovens({
  jovens,
  presencas,
  totalEbds,
}: {
  jovens: Perfil[];
  presencas: Presenca[];
  totalEbds: number;
}) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<"todos" | "ativos" | "atencao">("todos");
  const dados = useMemo(
    () =>
      jovens.map((jovem) => {
        const registros = presencas.filter((p) => p.jovem_id === jovem.id);
        const xp = registros.reduce((soma, p) => soma + p.xp, 0);
        const frequencia = totalEbds
          ? Math.min(100, Math.round((registros.length / totalEbds) * 100))
          : 0;
        return {
          ...jovem,
          presencas: registros.length,
          xp,
          frequencia,
          nivel: Math.floor(xp / 50) + 1,
        };
      }),
    [jovens, presencas, totalEbds],
  );
  const filtrados = dados.filter((jovem) => {
    const termo = busca.toLowerCase();
    const corresponde =
      jovem.nome.toLowerCase().includes(termo) ||
      jovem.email.toLowerCase().includes(termo);
    const status =
      filtro === "todos" ||
      (filtro === "ativos" && jovem.presencas > 0) ||
      (filtro === "atencao" && jovem.presencas === 0);
    return corresponde && status;
  });
  const frequenciaTurma = dados.length
    ? Math.round(dados.reduce((s, j) => s + j.frequencia, 0) / dados.length)
    : 0;

  return (
    <>
      <p className="subtexto">
        Acompanhe cada jovem, sua evolução e participação na EBD.
      </p>
      <div className="resumo-gestao">
        <article>
          <span>👥</span>
          <div>
            <b>{jovens.length}</b>
            <small>Total de jovens</small>
          </div>
        </article>
        <article>
          <span>🔥</span>
          <div>
            <b>{dados.filter((j) => j.presencas > 0).length}</b>
            <small>Jovens ativos</small>
          </div>
        </article>
        <article>
          <span>📈</span>
          <div>
            <b>{frequenciaTurma}%</b>
            <small>Frequência da turma</small>
          </div>
        </article>
      </div>
      <div className="barra-filtros">
        <div className="campo-busca">
          <span>⌕</span>
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou e-mail..."
          />
        </div>
        <div className="filtros-status">
          <button
            className={filtro === "todos" ? "ativo" : ""}
            onClick={() => setFiltro("todos")}
          >
            Todos
          </button>
          <button
            className={filtro === "ativos" ? "ativo" : ""}
            onClick={() => setFiltro("ativos")}
          >
            Participando
          </button>
          <button
            className={filtro === "atencao" ? "ativo" : ""}
            onClick={() => setFiltro("atencao")}
          >
            Precisam de atenção
          </button>
        </div>
      </div>
      {filtrados.length === 0 ? (
        <div className="cartao vazio-gestao">Nenhum jovem encontrado.</div>
      ) : (
        <div className="grade-jovens">
          {filtrados.map((jovem) => (
            <article className="cartao jovem-card" key={jovem.id}>
              <div className="topo-jovem">
                <span className="avatar-jovem">
                  {jovem.nome.charAt(0).toUpperCase()}
                </span>
                <span
                  className={`status-jovem ${jovem.presencas ? "participando" : "atencao"}`}
                >
                  {jovem.presencas ? "PARTICIPANDO" : "ATENÇÃO"}
                </span>
              </div>
              <h3>{jovem.nome}</h3>
              <p>{jovem.email}</p>
              <div className="dados-jovem">
                <div>
                  <b>{jovem.presencas}</b>
                  <small>Presenças</small>
                </div>
                <div>
                  <b>{jovem.xp}</b>
                  <small>XP</small>
                </div>
                <div>
                  <b>Nível {jovem.nivel}</b>
                  <small>Jornada</small>
                </div>
              </div>
              <div className="frequencia-jovem">
                <span>
                  <small>Frequência</small>
                  <b>{jovem.frequencia}%</b>
                </span>
                <div>
                  <i style={{ width: `${jovem.frequencia}%` }} />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
