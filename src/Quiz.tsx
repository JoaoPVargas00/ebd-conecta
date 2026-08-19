import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "./supabase";
import "./quiz.css";

type Quiz = { id: string; pergunta: string; opcoes: string[]; ativo: boolean };
type Resposta = { quiz_id: string; acertou: boolean; xp: number };

export function QuizJovem() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [respostas, setRespostas] = useState<Resposta[]>([]);
  const [mensagem, setMensagem] = useState("");
  async function carregar() {
    const [{ data: q }, { data: r }] = await Promise.all([
      supabase.rpc("listar_quizzes"),
      supabase.from("quiz_respostas").select("quiz_id, acertou, xp"),
    ]);
    setQuizzes((q ?? []) as Quiz[]);
    setRespostas((r ?? []) as Resposta[]);
  }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar();
  }, []);
  async function responder(quizId: string, alternativa: number) {
    const { data, error } = await supabase.rpc("responder_quiz", {
      p_quiz_id: quizId,
      p_alternativa: alternativa,
    });
    if (error) setMensagem(error.message);
    else {
      const resultado = data as { acertou: boolean; xp: number }[];
      setMensagem(
        resultado?.[0]?.acertou
          ? "🎉 Resposta correta! Você ganhou 5 XP."
          : "Continue estudando! Na próxima você consegue.",
      );
      carregar();
    }
  }
  const pendentes = quizzes.filter(
    (q) => !respostas.some((r) => r.quiz_id === q.id),
  );
  return (
    <section className="area-quiz">
      <div className="titulo-quiz">
        <div>
          <p className="rotulo">QUIZ DA SEMANA</p>
          <h2>Teste seus conhecimentos</h2>
        </div>
        <span>🧠</span>
      </div>
      {mensagem && <div className="mensagem">{mensagem}</div>}
      {pendentes.length === 0 ? (
        <p className="subtexto">
          Você já respondeu todos os quizzes disponíveis.
        </p>
      ) : (
        pendentes.map((q) => (
          <article className="cartao quiz-pergunta" key={q.id}>
            <h3>{q.pergunta}</h3>
            <div className="opcoes-quiz">
              {q.opcoes.map((opcao, indice) => (
                <button key={opcao} onClick={() => responder(q.id, indice)}>
                  <b>{String.fromCharCode(65 + indice)}</b>
                  {opcao}
                </button>
              ))}
            </div>
          </article>
        ))
      )}
    </section>
  );
}

export function QuizLider() {
  const [mensagem, setMensagem] = useState("");
  async function criar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const dados = new FormData(form);
    const opcoes = ["opcao1", "opcao2", "opcao3", "opcao4"].map((nome) =>
      String(dados.get(nome)),
    );
    const { error } = await supabase
      .from("quizzes")
      .insert({
        pergunta: dados.get("pergunta"),
        opcoes,
        correta: Number(dados.get("correta")),
        criado_por: (await supabase.auth.getUser()).data.user?.id,
      });
    setMensagem(error ? error.message : "✓ Quiz publicado com sucesso!");
    if (!error) form.reset();
  }
  return (
    <>
      <p className="subtexto">
        Crie uma pergunta com quatro alternativas para os jovens.
      </p>
      <form className="cartao formulario-quiz" onSubmit={criar}>
        <h2>+ Novo quiz</h2>
        <label>
          Pergunta
          <input
            name="pergunta"
            required
            placeholder="Ex.: Quem escreveu a carta aos Romanos?"
          />
        </label>
        <div className="grade-opcoes">
          <label>
            Alternativa A<input name="opcao1" required />
          </label>
          <label>
            Alternativa B<input name="opcao2" required />
          </label>
          <label>
            Alternativa C<input name="opcao3" required />
          </label>
          <label>
            Alternativa D<input name="opcao4" required />
          </label>
        </div>
        <label>
          Resposta correta
          <select name="correta" required>
            <option value="0">Alternativa A</option>
            <option value="1">Alternativa B</option>
            <option value="2">Alternativa C</option>
            <option value="3">Alternativa D</option>
          </select>
        </label>
        <button className="botao-principal">PUBLICAR QUIZ</button>
        {mensagem && <div className="mensagem">{mensagem}</div>}
      </form>
    </>
  );
}
