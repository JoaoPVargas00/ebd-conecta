-- Corrige uma única vez as EBDs antigas que foram salvas três horas adiantadas
-- em relação ao fuso de Brasília. A tabela de controle impede execução duplicada.

create table if not exists public.app_migrations (
  id text primary key,
  aplicado_em timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1
    from public.app_migrations
    where id = 'corrigir_fuso_ebds_2026_08_19'
  ) then
    update public.ebds
    set data_hora = data_hora + interval '3 hours';

    insert into public.app_migrations (id)
    values ('corrigir_fuso_ebds_2026_08_19');
  end if;
end $$;
