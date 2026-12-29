-- One row per spoken answer. The recording sits beside it, so deleting the row deletes both.
create table answers (
  id text primary key,
  response_id text not null,
  question_id text not null,
  kind text not null check (kind in ('main', 'followup')),
  data text not null,
  audio blob not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  unique (response_id, question_id, kind)
);

-- Saved translations, spoken questions and summaries, so each is only paid for once.
create table cache (
  key text primary key,
  value text not null
);
