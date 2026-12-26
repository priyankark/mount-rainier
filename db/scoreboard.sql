-- Bootstrap once as project administrator. Set a unique app role password separately.
create role rainier_board login nosuperuser nocreatedb nocreaterole noinherit;
create schema rainier;
revoke all on schema rainier from public;
grant usage on schema rainier to rainier_board;
create table rainier.scores (
 run_id uuid primary key,
 name text not null check (char_length(name) between 1 and 18),
 points integer not null check (points between -100000 and 7000),
 finished_at timestamptz not null default now()
);
alter table rainier.scores enable row level security;
revoke all on rainier.scores from public,anon,authenticated;
grant select,insert(run_id,name,points) on rainier.scores to rainier_board;
create policy read_scores on rainier.scores for select to rainier_board using(true);
create policy record_score on rainier.scores for insert to rainier_board with check(true);
create index high_scores on rainier.scores(points desc,finished_at);
