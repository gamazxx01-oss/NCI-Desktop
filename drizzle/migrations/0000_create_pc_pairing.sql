CREATE TABLE public.pc_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  secret_hash text NOT NULL,
  pairing_seed text NOT NULL,
  phone_token_hash text,
  phone_approved boolean NOT NULL DEFAULT false,
  phone_requested_at timestamptz,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pc_devices_last_seen_at_idx ON public.pc_devices (last_seen_at DESC);
GRANT ALL ON public.pc_devices TO service_role;
ALTER TABLE public.pc_devices ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.pc_commands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL REFERENCES public.pc_devices(id) ON DELETE CASCADE,
  label text NOT NULL DEFAULT '',
  command text NOT NULL,
  status text NOT NULL DEFAULT 'sent',
  created_at timestamptz NOT NULL DEFAULT now(),
  done_at timestamptz
);
CREATE INDEX pc_commands_device_id_created_at_idx ON public.pc_commands (device_id, created_at DESC);
GRANT ALL ON public.pc_commands TO service_role;
ALTER TABLE public.pc_commands ENABLE ROW LEVEL SECURITY;