-- Newer Supabase projects do not grant table privileges to the API roles automatically.
-- RLS policies (0001) decide which rows are visible; these grants allow the operations at all.
-- Only read and insert: no UPDATE or DELETE for the public key.

grant usage on schema public to anon, authenticated;
grant select, insert on table public.rounds to anon, authenticated;
