REVOKE ALL ON public.pc_devices FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.pc_commands FROM PUBLIC, anon, authenticated;
ALTER TABLE public.pc_devices FORCE ROW LEVEL SECURITY;
ALTER TABLE public.pc_commands FORCE ROW LEVEL SECURITY;
GRANT ALL ON public.pc_devices TO service_role;
GRANT ALL ON public.pc_commands TO service_role;