-- ==============================================================================
-- INSTRUMETRIA PRO 4.0 - SCHEMA DE INICIALIZAÇÃO DO BANCO DE DADOS
-- ==============================================================================

-- 1. Habilitar extensões necessárias para UUID e criptografia
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. TABELA: PROFILES (Perfis dos Usuários/Técnicos)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL DEFAULT '',
    job_title TEXT NOT NULL DEFAULT '',
    company TEXT NOT NULL DEFAULT '',
    avatar_url TEXT NOT NULL DEFAULT ''
);

-- ==============================================================================
-- 3. TABELA: INSTRUMENTS (Inventário de Instrumentos)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.instruments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT auth.uid(),
    tag TEXT NOT NULL,
    description TEXT NOT NULL,
    manufacturer TEXT NOT NULL DEFAULT '',
    model TEXT NOT NULL DEFAULT '',
    serial_number TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    area TEXT NOT NULL,
    variable TEXT NOT NULL,
    range_min DOUBLE PRECISION NOT NULL,
    range_max DOUBLE PRECISION NOT NULL,
    unit TEXT NOT NULL,
    output_signal TEXT NOT NULL DEFAULT '4–20 mA',
    tolerance DOUBLE PRECISION NOT NULL,
    frequency_months INTEGER NOT NULL DEFAULT 12,
    last_calibration DATE,
    next_calibration DATE,
    technician TEXT NOT NULL DEFAULT '',
    last_result TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Restrições de unicidade por usuário
    CONSTRAINT instruments_user_id_tag_key UNIQUE (user_id, tag),
    CONSTRAINT instruments_id_user_id_key UNIQUE (id, user_id)
);

-- Índices de performance para busca por usuário
CREATE INDEX IF NOT EXISTS instruments_user ON public.instruments (user_id);

-- ==============================================================================
-- 4. TABELA: CALIBRATIONS (Histórico Imutável de Calibrações e Certificados)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.calibrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT auth.uid(),
    instrument_id UUID NOT NULL,
    certificate_number TEXT NOT NULL UNIQUE,
    execution_date DATE NOT NULL,
    technician TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    client TEXT NOT NULL DEFAULT '',
    standard TEXT NOT NULL,
    traceability TEXT NOT NULL DEFAULT '',
    procedure TEXT NOT NULL,
    ambient_temperature TEXT NOT NULL DEFAULT '',
    humidity TEXT NOT NULL DEFAULT '',
    observations TEXT NOT NULL DEFAULT '',
    snapshot JSONB NOT NULL,
    points JSONB NOT NULL,
    result TEXT NOT NULL DEFAULT 'Reprovado',
    max_error DOUBLE PRECISION NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Chave estrangeira composta garantindo isolamento de tenant
    CONSTRAINT calibrations_instrument_id_user_id_fkey
        FOREIGN KEY (instrument_id, user_id)
        REFERENCES public.instruments(id, user_id)
        ON DELETE RESTRICT
);

-- Índices de consulta rápida do histórico por instrumento
CREATE INDEX IF NOT EXISTS calibrations_instrument ON public.calibrations (instrument_id, user_id);

-- ==============================================================================
-- 5. SEGURANÇA E ISOLAMENTO MULTI-TENANT (ROW LEVEL SECURITY - RLS)
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instruments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calibrations ENABLE ROW LEVEL SECURITY;

-- Políticas para PROFILES
CREATE POLICY profiles_own ON public.profiles
    FOR ALL
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- Políticas para INSTRUMENTS
CREATE POLICY instruments_own ON public.instruments
    FOR ALL
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Políticas para CALIBRATIONS
CREATE POLICY calibrations_read ON public.calibrations
    FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY calibrations_insert ON public.calibrations
    FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- ==============================================================================
-- 6. PERMISSÕES PARA AS ROLES DO SUPABASE/POSTGREST
-- ==============================================================================
GRANT ALL ON TABLE public.profiles TO authenticated, service_role;
GRANT ALL ON TABLE public.instruments TO authenticated, service_role;
GRANT ALL ON TABLE public.calibrations TO authenticated, service_role;

GRANT SELECT ON TABLE public.profiles TO anon;
GRANT SELECT ON TABLE public.instruments TO anon;
GRANT SELECT ON TABLE public.calibrations TO anon;

-- ==============================================================================
-- 7. TRIGGER AUTOMÁTICO: CRIAÇÃO DE PERFIL NO CADASTRO DO USUÁRIO
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, display_name, job_title, company)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Usuário'),
        'Técnico Metrologista',
        'Empresa'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Dispara toda vez que um novo usuário confirma cadastro ou faz login via Google
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
