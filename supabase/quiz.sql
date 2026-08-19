create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(), pergunta text not null,
  opcoes jsonb not null check (jsonb_array_length(opcoes) = 4),
  correta integer not null check (correta between 0 and 3), ativo boolean not null default true,
  criado_por uuid not null references public.perfis(id), criado_em timestamptz not null default now()
);
create table if not exists public.quiz_respostas (
  id uuid primary key default gen_random_uuid(), quiz_id uuid not null references public.quizzes(id) on delete cascade,
  jovem_id uuid not null references public.perfis(id) on delete cascade, alternativa integer not null,
  acertou boolean not null, xp integer not null default 0, respondido_em timestamptz not null default now(),
  unique (quiz_id, jovem_id)
);
alter table public.quizzes enable row level security;
alter table public.quiz_respostas enable row level security;
create policy "lider gerencia quizzes" on public.quizzes for all to authenticated using (public.usuario_e_lider(auth.uid())) with check (public.usuario_e_lider(auth.uid()));
create policy "jovem ve suas respostas" on public.quiz_respostas for select to authenticated using (jovem_id = auth.uid() or public.usuario_e_lider(auth.uid()));
create or replace function public.listar_quizzes() returns table(id uuid, pergunta text, opcoes jsonb, ativo boolean)
language sql security definer set search_path=public as $$ select q.id,q.pergunta,q.opcoes,q.ativo from public.quizzes q where q.ativo order by q.criado_em desc $$;
create or replace function public.responder_quiz(p_quiz_id uuid,p_alternativa integer) returns table(acertou boolean,xp integer)
language plpgsql security definer set search_path=public as $$ declare v_correta integer; v_acertou boolean; begin select q.correta into v_correta from public.quizzes q where q.id=p_quiz_id and q.ativo; if v_correta is null then raise exception 'Quiz indisponível'; end if; v_acertou:=p_alternativa=v_correta; insert into public.quiz_respostas(quiz_id,jovem_id,alternativa,acertou,xp) values(p_quiz_id,auth.uid(),p_alternativa,v_acertou,case when v_acertou then 5 else 0 end); return query select v_acertou,case when v_acertou then 5 else 0 end; end $$;
grant select,insert,update,delete on public.quizzes to authenticated;
grant select on public.quiz_respostas to authenticated;
grant execute on function public.listar_quizzes() to authenticated;
grant execute on function public.responder_quiz(uuid,integer) to authenticated;
