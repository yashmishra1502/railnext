create table if not exists railnext_backups(uid text primary key,trips jsonb not null check(jsonb_typeof(trips)='array'));
revoke all on railnext_backups from public;
