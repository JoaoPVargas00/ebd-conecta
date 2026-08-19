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

const medalhas = [
  {
    icone: "🌱",
    nome: "Primeiros Passos",
    descricao: "Participou da primeira EBD",
    meta: 1,
  },
  {
    icone: "🔥",
    nome: "Firme na Jornada",
    descricao: "Participou de 3 EBDs",
    meta: 3,
  },
  {
    icone: "🌳",
    nome: "Enraizado",
    descricao: "Participou de 5 EBDs",
    meta: 5,
  },
  {
    icone: "📖",
    nome: "Na Palavra",
    descricao: "Participou de 10 EBDs",
    meta: 10,
  },
];

export function ConquistasLider({
  jovens,
  presencas,
}: {
  jovens: Perfil[];
  presencas: Presenca[];
}) {
  const progresso = jovens
    .map((jovem) => {
      const total = presencas.filter((p) => p.jovem_id === jovem.id).length;
      return {
        ...jovem,
        total,
        conquistas: medalhas.filter((m) => total >= m.meta).length,
      };
    })
    .sort((a, b) => b.conquistas - a.conquistas || b.total - a.total);
  const desbloqueadas = progresso.reduce(
    (soma, jovem) => soma + jovem.conquistas,
    0,
  );

  return (
    <>
      <p className="subtexto">
        Celebre a constância e o crescimento dos jovens na Palavra.
      </p>
      <section className="banner-conquistas">
        <div>
          <p className="rotulo">JORNADA DA TURMA</p>
          <h2>Cada presença é um passo de crescimento</h2>
          <p>
            As medalhas são liberadas automaticamente conforme os jovens
            participam das EBDs.
          </p>
        </div>
        <div className="numero-conquistas">
          <b>{desbloqueadas}</b>
          <small>conquistas liberadas</small>
        </div>
      </section>
      <div className="catalogo-medalhas">
        {medalhas.map((medalha) => {
          const ganhadores = progresso.filter(
            (j) => j.total >= medalha.meta,
          ).length;
          return (
            <article className="cartao medalha-card" key={medalha.nome}>
              <span>{medalha.icone}</span>
              <div>
                <h3>{medalha.nome}</h3>
                <p>{medalha.descricao}</p>
                <small>{ganhadores} jovem(ns) conquistaram</small>
              </div>
            </article>
          );
        })}
      </div>
      <section className="cartao progresso-conquistas">
        <div className="cabecalho-progresso">
          <div>
            <p className="rotulo">PROGRESSO INDIVIDUAL</p>
            <h2>Conquistas dos jovens</h2>
          </div>
          <span>🏅</span>
        </div>
        {progresso.length === 0 ? (
          <p className="subtexto">
            Cadastre jovens para acompanhar as conquistas.
          </p>
        ) : (
          progresso.map((jovem) => (
            <div className="linha-conquista" key={jovem.id}>
              <span className="avatar-menor">
                {jovem.nome.charAt(0).toUpperCase()}
              </span>
              <div className="nome-conquista">
                <b>{jovem.nome}</b>
                <small>{jovem.total} presença(s)</small>
              </div>
              <div className="medalhas-jovem">
                {medalhas.map((m) => (
                  <span
                    className={jovem.total >= m.meta ? "ganhou" : "bloqueada"}
                    title={`${m.nome}: ${m.descricao}`}
                    key={m.nome}
                  >
                    {m.icone}
                  </span>
                ))}
              </div>
              <strong>
                {jovem.conquistas}/{medalhas.length}
              </strong>
            </div>
          ))
        )}
      </section>
    </>
  );
}
