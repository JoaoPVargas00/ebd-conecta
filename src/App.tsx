import { useEffect, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "./supabase";
import { InstalarApp } from "./InstalarApp";
import { QuizJovem, QuizLider } from "./Quiz";
import { PainelJovens } from "./PainelJovens";
import { ConquistasLider } from "./Conquistas";
import "./App.css";
import "./lider.css";

type Perfil = {
  id: string;
  nome: string;
  email: string;
  tipo: "jovem" | "lider";
};
type Ebd = {
  id: string;
  titulo: string;
  tema: string;
  referencia_biblica: string;
  data_hora: string;
  codigo_checkin: string;
  ativa: boolean;
};
type Presenca = {
  id: string;
  ebd_id: string;
  jovem_id: string;
  horario_checkin: string;
  xp: number;
};

export default function App() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [ebds, setEbds] = useState<Ebd[]>([]);
  const [presencas, setPresencas] = useState<Presenca[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroPerfil, setErroPerfil] = useState("");

  async function carregar(user: User | null) {
    setUsuario(user);
    if (!user) {
      setPerfil(null);
      setCarregando(false);
      return;
    }
    const [{ data: p, error: erroP }, { data: ps }, { data: e }, { data: pr }] =
      await Promise.all([
        supabase.from("perfis").select("*").eq("id", user.id).single(),
        supabase.from("perfis").select("*").order("nome"),
        supabase
          .from("ebds")
          .select("*")
          .order("data_hora", { ascending: false }),
        supabase
          .from("presencas")
          .select("*")
          .order("horario_checkin", { ascending: false }),
      ]);
    setPerfil(p as Perfil | null);
    setPerfis((ps ?? []) as Perfil[]);
    setErroPerfil(
      erroP?.message ??
        (!p ? `Nenhum perfil encontrado para ${user.email}.` : ""),
    );
    setEbds((e ?? []) as Ebd[]);
    setPresencas((pr ?? []) as Presenca[]);
    setCarregando(false);
  }

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => carregar(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      if (evento === "INITIAL_SESSION") return;
      window.setTimeout(() => carregar(sessao?.user ?? null), 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (carregando) return <TelaCarregando />;
  if (!usuario) return <TelaLogin />;
  if (!perfil)
    return (
      <TelaErroPerfil mensagem={erroPerfil || "O perfil não foi encontrado."} />
    );
  if (perfil.tipo === "lider")
    return (
      <PainelLider
        perfil={perfil}
        perfis={perfis}
        ebds={ebds}
        presencas={presencas}
        atualizar={() => carregar(usuario)}
      />
    );
  return (
    <PainelJovem
      perfil={perfil}
      ebds={ebds}
      presencas={presencas}
      atualizar={() => carregar(usuario)}
    />
  );
}

function Marca() {
  return (
    <div className="marca">
      <div className="livro">✝</div>
      <div>
        <b>EBD JOVENS NOVA VIDA</b>
        <strong>CONECTA</strong>
      </div>
    </div>
  );
}

function TelaCarregando({ texto = "Carregando..." }: { texto?: string }) {
  return (
    <main className="pagina-login">
      <div className="cartao-login">
        <Marca />
        <p>{texto}</p>
      </div>
    </main>
  );
}

function TelaErroPerfil({ mensagem }: { mensagem: string }) {
  return (
    <main className="pagina-login">
      <div className="cartao-login">
        <Marca />
        <h2>Não foi possível abrir o perfil</h2>
        <p className="subtexto">{mensagem}</p>
        <button
          className="botao-principal"
          onClick={() => supabase.auth.signOut()}
        >
          SAIR E VOLTAR AO LOGIN
        </button>
      </div>
    </main>
  );
}

function TelaLogin() {
  const [cadastro, setCadastro] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem("");
    const dados = new FormData(evento.currentTarget);
    const email = String(dados.get("email"));
    const senha = String(dados.get("senha"));
    const nome = String(dados.get("nome") ?? "");
    const resultado = cadastro
      ? await supabase.auth.signUp({
          email,
          password: senha,
          options: { data: { nome } },
        })
      : await supabase.auth.signInWithPassword({ email, password: senha });
    if (resultado.error) setMensagem(traduzirErro(resultado.error.message));
    else if (cadastro)
      setMensagem("Conta criada! Abra seu e-mail e confirme o cadastro.");
    setOcupado(false);
  }

  return (
    <main className="pagina-login">
      <section className="apresentacao">
        <Marca />
        <h1>
          Conectados na Palavra,
          <br />
          <span>crescendo juntos.</span>
        </h1>
        <p>Presença, aprendizado e comunhão para a EBD dos jovens.</p>
      </section>
      <form className="cartao-login" onSubmit={enviar}>
        <div className="marca-mobile">
          <Marca />
        </div>
        <p className="rotulo">{cadastro ? "PRIMEIRO ACESSO" : "BEM-VINDO"}</p>
        <h2>{cadastro ? "Crie sua conta" : "Entre no EBD Conecta"}</h2>
        {cadastro && (
          <label>
            Nome completo
            <input name="nome" required placeholder="Seu nome" />
          </label>
        )}
        <label>
          E-mail
          <input
            name="email"
            type="email"
            required
            placeholder="seuemail@exemplo.com"
          />
        </label>
        <label>
          Senha
          <input
            name="senha"
            type="password"
            minLength={6}
            required
            placeholder="Mínimo de 6 caracteres"
          />
        </label>
        <button className="botao-principal" disabled={ocupado}>
          {ocupado ? "AGUARDE..." : cadastro ? "CRIAR CONTA" : "ENTRAR"}
        </button>
        {mensagem && <div className="mensagem">{mensagem}</div>}
        <button
          type="button"
          className="botao-texto"
          onClick={() => {
            setCadastro(!cadastro);
            setMensagem("");
          }}
        >
          {cadastro ? "Já tenho uma conta" : "Ainda não tenho conta"}
        </button>
      </form>
    </main>
  );
}

function Cabecalho({ nome }: { nome: string }) {
  return (
    <header className="cabecalho">
      <Marca />
      <div>
        <InstalarApp />
        <span>
          Olá, <b>{nome}</b>
        </span>
        <button onClick={() => supabase.auth.signOut()}>Sair</button>
      </div>
    </header>
  );
}

function PainelJovem({
  perfil,
  ebds,
  presencas,
  atualizar,
}: {
  perfil: Perfil;
  ebds: Ebd[];
  presencas: Presenca[];
  atualizar: () => void;
}) {
  const [codigo, setCodigo] = useState(
    () =>
      new URLSearchParams(window.location.search)
        .get("checkin")
        ?.toUpperCase() ?? "",
  );
  const [mensagem, setMensagem] = useState("");
  const ativa = ebds.find((e) => e.ativa);
  const xp = presencas.reduce((total, p) => total + p.xp, 0);
  const nivel = Math.floor(xp / 50) + 1;

  async function checkin() {
    if (!codigo.trim()) {
      setMensagem("Digite o código mostrado pelo líder.");
      return;
    }
    const { error } = await supabase.rpc("fazer_checkin", {
      codigo: codigo.trim(),
    });
    setMensagem(
      error
        ? traduzirErro(error.message)
        : "✓ Presença confirmada! Você ganhou 10 XP.",
    );
    if (!error) {
      setCodigo("");
      atualizar();
    }
  }

  return (
    <main className="pagina-app">
      <Cabecalho nome={perfil.nome} />
      <div className="conteudo-jovem">
        <section>
          <p className="rotulo">MINHA JORNADA</p>
          <h1>Olá, {perfil.nome.split(" ")[0]}! 👋</h1>
          <p className="subtexto">Que bom ter você por aqui.</p>
          <div className="estatisticas">
            <CardNumero
              icone="🔥"
              valor={String(presencas.length)}
              nome="Presenças"
            />
            <CardNumero icone="⭐" valor={String(xp)} nome="XP total" />
            <CardNumero icone="🌱" valor={String(nivel)} nome="Nível" />
          </div>
          {ativa ? (
            <article className="cartao destaque">
              <p className="rotulo">PRÓXIMA EBD</p>
              <div className="linha-titulo">
                <div>
                  <h2>{ativa.titulo}</h2>
                  <h3>{ativa.tema}</h3>
                </div>
                <span className="selo ativo">CHECK-IN ABERTO</span>
              </div>
              <p>📅 {new Date(ativa.data_hora).toLocaleString("pt-BR")}</p>
              <p>📖 {ativa.referencia_biblica}</p>
              <div className="area-checkin">
                <label>Código de presença</label>
                <div>
                  <input
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                    placeholder="EX.: EBD001"
                  />
                  <button className="botao-principal" onClick={checkin}>
                    CONFIRMAR
                  </button>
                </div>
              </div>
              {mensagem && <div className="mensagem">{mensagem}</div>}
            </article>
          ) : (
            <article className="cartao">
              <h2>Nenhuma EBD ativa</h2>
              <p className="subtexto">
                Quando o líder criar a próxima aula, ela aparecerá aqui.
              </p>
            </article>
          )}
          <QuizJovem />
        </section>
        <aside className="cartao">
          <h2>Meu histórico</h2>
          {presencas.length === 0 ? (
            <p className="subtexto">Suas presenças aparecerão aqui.</p>
          ) : (
            presencas.map((p) => (
              <div className="item-historico" key={p.id}>
                <span>
                  <b>✓ Presença confirmada</b>
                  <small>
                    {new Date(p.horario_checkin).toLocaleDateString("pt-BR")}
                  </small>
                </span>
                <strong>+{p.xp} XP</strong>
              </div>
            ))
          )}
        </aside>
      </div>
    </main>
  );
}

function PainelLiderAntigo({
  perfil,
  ebds,
  atualizar,
}: {
  perfil: Perfil;
  ebds: Ebd[];
  atualizar: () => void;
}) {
  const [mensagem, setMensagem] = useState("");
  async function criar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);
    const { error } = await supabase.from("ebds").insert({
      titulo: dados.get("titulo"),
      tema: dados.get("tema"),
      referencia_biblica: dados.get("referencia"),
      data_hora: converterDataParaUtc(String(dados.get("data"))),
      codigo_checkin: String(dados.get("codigo")).toUpperCase(),
      criada_por: perfil.id,
    });
    setMensagem(
      error ? traduzirErro(error.message) : "✓ EBD criada com sucesso!",
    );
    if (!error) {
      formulario.reset();
      atualizar();
    }
  }
  async function alternar(ebd: Ebd) {
    await supabase.from("ebds").update({ ativa: !ebd.ativa }).eq("id", ebd.id);
    atualizar();
  }

  return (
    <main className="pagina-app">
      <Cabecalho nome={perfil.nome} />
      <div className="layout-lider">
        <nav>
          <p>PAINEL DO LÍDER</p>
          <b>▦ Dashboard</b>
          <span>☺ Jovens</span>
          <span>▣ EBDs</span>
          <span>✓ Presenças</span>
          <span>☆ Conquistas</span>
        </nav>
        <section className="conteudo-lider">
          <p className="rotulo">ADMINISTRAÇÃO</p>
          <h1>Gerenciar EBDs</h1>
          <p className="subtexto">
            Crie uma aula e mostre o código para os jovens confirmarem presença.
          </p>
          <form className="cartao formulario-ebd" onSubmit={criar}>
            <h2>+ Nova EBD</h2>
            <label>
              Título
              <input name="titulo" required placeholder="Ex.: EBD #01" />
            </label>
            <label>
              Tema
              <input
                name="tema"
                required
                placeholder="Ex.: Enraizados na Palavra"
              />
            </label>
            <label>
              Referência bíblica
              <input
                name="referencia"
                required
                placeholder="Ex.: Colossenses 2:7"
              />
            </label>
            <label>
              Data e horário
              <input name="data" type="datetime-local" required />
            </label>
            <label>
              Código do check-in
              <input name="codigo" required placeholder="Ex.: EBD001" />
            </label>
            <button className="botao-principal">CRIAR EBD</button>
            {mensagem && <div className="mensagem">{mensagem}</div>}
          </form>
          <div className="lista-ebds">
            {ebds.map((ebd) => (
              <article className="cartao" key={ebd.id}>
                <span className={`selo ${ebd.ativa ? "ativo" : ""}`}>
                  {ebd.ativa ? "ATIVA" : "ENCERRADA"}
                </span>
                <h2>{ebd.titulo}</h2>
                <h3>{ebd.tema}</h3>
                <p>📅 {new Date(ebd.data_hora).toLocaleString("pt-BR")}</p>
                <div className="codigo-lider">
                  CÓDIGO <b>{ebd.codigo_checkin}</b>
                </div>
                <button className="botao-texto" onClick={() => alternar(ebd)}>
                  {ebd.ativa ? "Encerrar check-in" : "Reabrir check-in"}
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

void PainelLiderAntigo;
type TelaLider =
  "dashboard" | "jovens" | "ebds" | "presencas" | "quiz" | "conquistas";

function PainelLider({
  perfil,
  perfis,
  ebds,
  presencas,
  atualizar,
}: {
  perfil: Perfil;
  perfis: Perfil[];
  ebds: Ebd[];
  presencas: Presenca[];
  atualizar: () => void;
}) {
  const [tela, setTela] = useState<TelaLider>("dashboard");
  const [mensagem, setMensagem] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const [buscaEbd, setBuscaEbd] = useState("");
  const [filtroEbd, setFiltroEbd] = useState<"todas" | "ativas" | "encerradas">(
    "todas",
  );
  const jovens = perfis.filter((p) => p.tipo === "jovem");

  async function criar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);
    const { error } = await supabase.from("ebds").insert({
      titulo: dados.get("titulo"),
      tema: dados.get("tema"),
      referencia_biblica: dados.get("referencia"),
      data_hora: converterDataParaUtc(String(dados.get("data"))),
      codigo_checkin: String(dados.get("codigo")).toUpperCase(),
      criada_por: perfil.id,
    });
    setMensagem(
      error ? traduzirErro(error.message) : "✓ EBD criada com sucesso!",
    );
    if (!error) {
      formulario.reset();
      atualizar();
    }
  }

  async function alternar(ebd: Ebd) {
    await supabase.from("ebds").update({ ativa: !ebd.ativa }).eq("id", ebd.id);
    atualizar();
  }

  async function salvarEdicao(evento: FormEvent<HTMLFormElement>, ebd: Ebd) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const { error } = await supabase
      .from("ebds")
      .update({
        titulo: dados.get("titulo"),
        tema: dados.get("tema"),
        referencia_biblica: dados.get("referencia"),
        data_hora: converterDataParaUtc(String(dados.get("data"))),
      })
      .eq("id", ebd.id);
    setMensagem(error ? traduzirErro(error.message) : "✓ Alterações salvas!");
    if (!error) {
      setEditando(null);
      atualizar();
    }
  }

  async function excluirEbd(ebd: Ebd) {
    const totalPresencas = presencas.filter((p) => p.ebd_id === ebd.id).length;
    if (totalPresencas > 0) {
      setMensagem(
        `Não é possível excluir ${ebd.titulo}: existem ${totalPresencas} presença(s) vinculada(s). Encerre o check-in para preservar o histórico.`,
      );
      return;
    }
    if (
      !window.confirm(
        `Excluir definitivamente a aula “${ebd.titulo}”? Essa ação não poderá ser desfeita.`,
      )
    )
      return;
    const { error } = await supabase.from("ebds").delete().eq("id", ebd.id);
    setMensagem(
      error ? traduzirErro(error.message) : "✓ Aula excluída com sucesso!",
    );
    if (!error) atualizar();
  }

  const titulos: Record<TelaLider, string> = {
    dashboard: "Visão geral",
    jovens: "Jovens cadastrados",
    ebds: "Gerenciar EBDs",
    presencas: "Presenças",
    quiz: "Quiz da semana",
    conquistas: "Conquistas",
  };
  const itens: [TelaLider, string][] = [
    ["dashboard", "▦ Dashboard"],
    ["jovens", "☺ Jovens"],
    ["ebds", "▣ EBDs"],
    ["presencas", "✓ Presenças"],
    ["quiz", "🧠 Quiz"],
    ["conquistas", "☆ Conquistas"],
  ];
  const ranking = jovens
    .map((jovem) => {
      const registros = presencas.filter((p) => p.jovem_id === jovem.id);
      return {
        id: jovem.id,
        nome: jovem.nome,
        total: registros.length,
        xp: registros.reduce((soma, p) => soma + p.xp, 0),
      };
    })
    .filter((jovem) => jovem.total > 0)
    .sort(
      (a, b) =>
        b.total - a.total || b.xp - a.xp || a.nome.localeCompare(b.nome),
    )
    .slice(0, 3);
  const frequenciaMedia =
    ebds.length && jovens.length
      ? Math.min(
          100,
          Math.round((presencas.length / (ebds.length * jovens.length)) * 100),
        )
      : 0;
  const proximaEbd = [...ebds]
    .filter(
      (ebd) => ebd.ativa || new Date(ebd.data_hora).getTime() >= Date.now(),
    )
    .sort(
      (a, b) =>
        new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime(),
    )[0];
  const ebdsRecentes = ebds.slice(0, 5).map((ebd) => ({
    ...ebd,
    total: presencas.filter((p) => p.ebd_id === ebd.id).length,
  }));
  const jovensSemPresenca = jovens.filter(
    (jovem) => !presencas.some((p) => p.jovem_id === jovem.id),
  );
  const termoEbd = buscaEbd.trim().toLocaleLowerCase("pt-BR");
  const ebdsFiltradas = ebds.filter((ebd) => {
    const correspondeBusca =
      !termoEbd ||
      ebd.titulo.toLocaleLowerCase("pt-BR").includes(termoEbd) ||
      ebd.tema.toLocaleLowerCase("pt-BR").includes(termoEbd) ||
      ebd.codigo_checkin.toLocaleLowerCase("pt-BR").includes(termoEbd);
    const correspondeFiltro =
      filtroEbd === "todas" ||
      (filtroEbd === "ativas" && ebd.ativa) ||
      (filtroEbd === "encerradas" && !ebd.ativa);
    return correspondeBusca && correspondeFiltro;
  });

  return (
    <main className="pagina-app">
      <Cabecalho nome={perfil.nome} />
      <div className="layout-lider">
        <nav>
          <p>PAINEL DO LÍDER</p>
          {itens.map(([id, nome]) => (
            <button
              key={id}
              className={tela === id ? "ativo-menu" : ""}
              onClick={() => setTela(id)}
            >
              {nome}
            </button>
          ))}
        </nav>
        <section className="conteudo-lider">
          <p className="rotulo">ADMINISTRAÇÃO</p>
          <h1>{titulos[tela]}</h1>
          {tela === "dashboard" && (
            <>
              <p className="subtexto">
                Acompanhe a saúde da turma, a participação e as próximas ações.
              </p>
              <div className="metricas-dashboard">
                <article className="metrica destaque-azul">
                  <span>👥</span>
                  <div>
                    <small>Jovens cadastrados</small>
                    <b>{jovens.length}</b>
                    <em>
                      {jovens.length - jovensSemPresenca.length} já participaram
                    </em>
                  </div>
                </article>
                <article className="metrica destaque-verde">
                  <span>✓</span>
                  <div>
                    <small>Presenças registradas</small>
                    <b>{presencas.length}</b>
                    <em>Check-ins confirmados</em>
                  </div>
                </article>
                <article className="metrica destaque-roxo">
                  <span>📚</span>
                  <div>
                    <small>EBDs realizadas</small>
                    <b>{ebds.length}</b>
                    <em>
                      {ebds.filter((ebd) => ebd.ativa).length} com check-in
                      aberto
                    </em>
                  </div>
                </article>
                <article className="metrica destaque-laranja">
                  <span>📈</span>
                  <div>
                    <small>Frequência média</small>
                    <b>{frequenciaMedia}%</b>
                    <em>Participação geral</em>
                  </div>
                </article>
              </div>
              <div className="grade-dashboard">
                <article className="cartao proxima-dashboard">
                  <div className="cabecalho-bloco">
                    <div>
                      <p className="rotulo">EM DESTAQUE</p>
                      <h2>Próxima EBD</h2>
                    </div>
                    <span>📅</span>
                  </div>
                  {proximaEbd ? (
                    <>
                      <h3>{proximaEbd.titulo}</h3>
                      <strong>{proximaEbd.tema}</strong>
                      <p>
                        {new Date(proximaEbd.data_hora).toLocaleString("pt-BR")}
                      </p>
                      <div className="codigo-dashboard">
                        <small>Código de presença</small>
                        <b>{proximaEbd.codigo_checkin}</b>
                      </div>
                    </>
                  ) : (
                    <p className="subtexto">
                      Cadastre a próxima aula para ela aparecer aqui.
                    </p>
                  )}
                </article>
                <article className="cartao desempenho-dashboard">
                  <div className="cabecalho-bloco">
                    <div>
                      <p className="rotulo">ÚLTIMAS AULAS</p>
                      <h2>Participação por EBD</h2>
                    </div>
                    <span>📊</span>
                  </div>
                  {ebdsRecentes.length === 0 ? (
                    <p className="subtexto">Nenhuma aula cadastrada.</p>
                  ) : (
                    ebdsRecentes.map((ebd) => (
                      <div className="linha-desempenho" key={ebd.id}>
                        <div>
                          <b>{ebd.titulo}</b>
                          <small>
                            {ebd.total} de {jovens.length} jovens
                          </small>
                        </div>
                        <div className="barra">
                          <span
                            style={{
                              width: `${jovens.length ? Math.min(100, (ebd.total / jovens.length) * 100) : 0}%`,
                            }}
                          />
                        </div>
                        <strong>
                          {jovens.length
                            ? Math.round((ebd.total / jovens.length) * 100)
                            : 0}
                          %
                        </strong>
                      </div>
                    ))
                  )}
                </article>
                <article className="cartao top-dashboard">
                  <div className="cabecalho-bloco">
                    <div>
                      <p className="rotulo">DESTAQUES</p>
                      <h2>Top participação</h2>
                    </div>
                    <span>🏆</span>
                  </div>
                  {ranking.length === 0 ? (
                    <p className="subtexto">
                      O ranking aparecerá após os check-ins.
                    </p>
                  ) : (
                    ranking.map((jovem, indice) => (
                      <div className="jovem-destaque" key={jovem.id}>
                        <span>{["🥇", "🥈", "🥉"][indice]}</span>
                        <div>
                          <b>{jovem.nome}</b>
                          <small>{jovem.total} presença(s)</small>
                        </div>
                        <strong>{jovem.xp} XP</strong>
                      </div>
                    ))
                  )}
                </article>
                <article className="cartao atencao-dashboard">
                  <div className="cabecalho-bloco">
                    <div>
                      <p className="rotulo">ACOMPANHAMENTO</p>
                      <h2>Precisam de atenção</h2>
                    </div>
                    <span>💙</span>
                  </div>
                  {jovensSemPresenca.length === 0 ? (
                    <div className="tudo-certo">
                      ✓ Todos os jovens já participaram!
                    </div>
                  ) : (
                    jovensSemPresenca.slice(0, 5).map((jovem) => (
                      <div className="jovem-atencao" key={jovem.id}>
                        <span>{jovem.nome.charAt(0).toUpperCase()}</span>
                        <div>
                          <b>{jovem.nome}</b>
                          <small>Nenhuma presença registrada</small>
                        </div>
                      </div>
                    ))
                  )}
                </article>
              </div>
            </>
          )}
          {tela === "jovens" && (
            <PainelJovens
              jovens={jovens}
              presencas={presencas}
              totalEbds={ebds.length}
            />
          )}
          {tela === "ebds" && (
            <>
              <p className="subtexto">
                Crie uma aula e mostre o QR Code para os jovens confirmarem
                presença.
              </p>
              <div className="resumo-ebds">
                <article>
                  <span>📚</span>
                  <div>
                    <b>{ebds.length}</b>
                    <small>Total de aulas</small>
                  </div>
                </article>
                <article>
                  <span>🟢</span>
                  <div>
                    <b>{ebds.filter((ebd) => ebd.ativa).length}</b>
                    <small>Check-ins abertos</small>
                  </div>
                </article>
                <article>
                  <span>✓</span>
                  <div>
                    <b>{presencas.length}</b>
                    <small>Presenças registradas</small>
                  </div>
                </article>
              </div>
              <form className="cartao formulario-ebd" onSubmit={criar}>
                <h2>+ Nova EBD</h2>
                <label>
                  Título
                  <input name="titulo" required placeholder="Ex.: EBD #01" />
                </label>
                <label>
                  Tema
                  <input
                    name="tema"
                    required
                    placeholder="Ex.: Enraizados na Palavra"
                  />
                </label>
                <label>
                  Referência bíblica
                  <input
                    name="referencia"
                    required
                    placeholder="Ex.: Colossenses 2:7"
                  />
                </label>
                <label>
                  Data e horário
                  <input name="data" type="datetime-local" required />
                </label>
                <label>
                  Código do check-in
                  <input name="codigo" required placeholder="Ex.: EBD001" />
                </label>
                <button className="botao-principal">CRIAR EBD</button>
              </form>
              {mensagem && (
                <div className="mensagem mensagem-gerenciamento">
                  {mensagem}
                </div>
              )}
              <div className="topo-gerenciamento-ebds">
                <div>
                  <p className="rotulo">AULAS CADASTRADAS</p>
                  <h2>Gerenciar aulas</h2>
                </div>
                <div className="controles-ebds">
                  <label className="busca-ebd">
                    <span>⌕</span>
                    <input
                      value={buscaEbd}
                      onChange={(evento) => setBuscaEbd(evento.target.value)}
                      placeholder="Buscar aula, tema ou código"
                      aria-label="Buscar EBD"
                    />
                  </label>
                  <select
                    value={filtroEbd}
                    onChange={(evento) =>
                      setFiltroEbd(
                        evento.target.value as
                          "todas" | "ativas" | "encerradas",
                      )
                    }
                    aria-label="Filtrar EBDs"
                  >
                    <option value="todas">Todas as aulas</option>
                    <option value="ativas">Check-in aberto</option>
                    <option value="encerradas">Encerradas</option>
                  </select>
                </div>
              </div>
              <div className="gerenciar-qr">
                {ebdsFiltradas.map((ebd) => (
                  <article className="cartao cartao-qr" key={ebd.id}>
                    {editando === ebd.id ? (
                      <form
                        className="edicao-ebd"
                        onSubmit={(evento) => salvarEdicao(evento, ebd)}
                      >
                        <h3>Editar aula</h3>
                        <label>
                          Título
                          <input
                            name="titulo"
                            defaultValue={ebd.titulo}
                            required
                          />
                        </label>
                        <label>
                          Tema
                          <input name="tema" defaultValue={ebd.tema} required />
                        </label>
                        <label>
                          Referência bíblica
                          <input
                            name="referencia"
                            defaultValue={ebd.referencia_biblica}
                            required
                          />
                        </label>
                        <label>
                          Data e horário
                          <input
                            name="data"
                            type="datetime-local"
                            defaultValue={formatarDataInput(ebd.data_hora)}
                            required
                          />
                        </label>
                        <button className="botao-principal">
                          SALVAR ALTERAÇÕES
                        </button>
                        <button
                          type="button"
                          className="botao-texto"
                          onClick={() => setEditando(null)}
                        >
                          Cancelar
                        </button>
                      </form>
                    ) : (
                      <>
                        <div>
                          <span className={`selo ${ebd.ativa ? "ativo" : ""}`}>
                            {ebd.ativa ? "ATIVA" : "ENCERRADA"}
                          </span>
                          <h2>{ebd.titulo}</h2>
                          <h3>{ebd.tema}</h3>
                          <p>
                            📅 {new Date(ebd.data_hora).toLocaleString("pt-BR")}
                          </p>
                          <p className="presencas-ebd">
                            👥{" "}
                            {
                              presencas.filter((p) => p.ebd_id === ebd.id)
                                .length
                            }{" "}
                            presença(s)
                          </p>
                          <button
                            className="botao-texto"
                            onClick={() => setEditando(ebd.id)}
                          >
                            Editar EBD
                          </button>
                          <button
                            className="botao-excluir"
                            onClick={() => excluirEbd(ebd)}
                          >
                            Excluir aula
                          </button>
                          <button
                            className="botao-texto"
                            onClick={() => alternar(ebd)}
                          >
                            {ebd.ativa
                              ? "Encerrar check-in"
                              : "Reabrir check-in"}
                          </button>
                        </div>
                        <div className="qr-ebd">
                          <QRCodeSVG
                            value={`${window.location.origin}/?checkin=${encodeURIComponent(ebd.codigo_checkin)}`}
                            size={150}
                            level="H"
                          />
                          <small>Aponte a câmera do celular</small>
                          <b>{ebd.codigo_checkin}</b>
                        </div>
                      </>
                    )}
                  </article>
                ))}
                {ebdsFiltradas.length === 0 && (
                  <div className="cartao vazio-ebds">
                    <span>🔎</span>
                    <h3>Nenhuma aula encontrada</h3>
                    <p>Tente mudar a busca ou o filtro selecionado.</p>
                  </div>
                )}
              </div>
            </>
          )}
          {tela === "presencas" && (
            <>
              <p className="subtexto">
                Registros de check-in feitos pelos jovens.
              </p>
              <section className="ranking-ebd">
                <div className="titulo-ranking">
                  <div>
                    <p className="rotulo">TOP 3</p>
                    <h2>Destaques da EBD</h2>
                  </div>
                  <span>🏆</span>
                </div>
                {ranking.length === 0 ? (
                  <p className="subtexto">
                    O ranking aparecerá depois das primeiras presenças.
                  </p>
                ) : (
                  <div className="podio-ranking">
                    {ranking.map((jovem, indice) => (
                      <article
                        className={`posicao-ranking posicao-${indice + 1}`}
                        key={jovem.id}
                      >
                        <span className="medalha-ranking">
                          {["🥇", "🥈", "🥉"][indice]}
                        </span>
                        <div>
                          <b>{jovem.nome}</b>
                          <small>{jovem.total} presença(s)</small>
                        </div>
                        <strong>{jovem.xp} XP</strong>
                      </article>
                    ))}
                  </div>
                )}
              </section>
              <div className="cartao tabela-simples">
                {presencas.length === 0 ? (
                  <p className="subtexto">Nenhuma presença registrada.</p>
                ) : (
                  presencas.map((p) => {
                    const jovem = perfis.find((j) => j.id === p.jovem_id);
                    const ebd = ebds.find((e) => e.id === p.ebd_id);
                    return (
                      <div key={p.id}>
                        <span>
                          <b>{jovem?.nome ?? "Jovem"}</b>
                          <small>
                            {ebd?.titulo ?? "EBD"} ·{" "}
                            {new Date(p.horario_checkin).toLocaleString(
                              "pt-BR",
                            )}
                          </small>
                        </span>
                        <strong>+{p.xp} XP</strong>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
          {tela === "conquistas" && (
            <ConquistasLider jovens={jovens} presencas={presencas} />
          )}
          {tela === "quiz" && <QuizLider />}
        </section>
      </div>
    </main>
  );
}

function CardNumero({
  icone,
  valor,
  nome,
}: {
  icone: string;
  valor: string;
  nome: string;
}) {
  return (
    <div>
      <span>{icone}</span>
      <b>{valor}</b>
      <small>{nome}</small>
    </div>
  );
}
function traduzirErro(erro: string) {
  if (erro.includes("Invalid login")) return "E-mail ou senha incorretos.";
  if (erro.includes("already registered"))
    return "Este e-mail já está cadastrado.";
  if (erro.includes("duplicate"))
    return "Esse código já foi usado em outra EBD.";
  return erro;
}

function formatarDataInput(data: string) {
  const valor = new Date(data);
  const local = new Date(valor.getTime() - valor.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function converterDataParaUtc(dataLocal: string) {
  return new Date(dataLocal).toISOString();
}
