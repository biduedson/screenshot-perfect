CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, display_name text NOT NULL DEFAULT '', job_title text NOT NULL DEFAULT '', company text NOT NULL DEFAULT '', avatar_url text NOT NULL DEFAULT '');
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_own ON public.profiles FOR ALL TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE FUNCTION public.create_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id, display_name) VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', '')) ON CONFLICT DO NOTHING; RETURN NEW; END; $$;
CREATE TRIGGER on_auth_user_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_profile();
INSERT INTO public.profiles(id, display_name) SELECT id, COALESCE(raw_user_meta_data->>'full_name','') FROM auth.users ON CONFLICT DO NOTHING;
CREATE TABLE public.instruments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), tag text NOT NULL, description text NOT NULL, manufacturer text NOT NULL DEFAULT '', model text NOT NULL DEFAULT '', serial_number text NOT NULL DEFAULT '', location text NOT NULL DEFAULT '', area text NOT NULL, variable text NOT NULL CHECK(variable IN ('Pressão','Temperatura','Vazão','Nível')), range_min double precision NOT NULL, range_max double precision NOT NULL, unit text NOT NULL, output_signal text NOT NULL DEFAULT '4–20 mA', tolerance double precision NOT NULL CHECK(tolerance > 0), frequency_months integer NOT NULL DEFAULT 12 CHECK(frequency_months BETWEEN 1 AND 120), last_calibration date, next_calibration date, technician text NOT NULL DEFAULT '', last_result text, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,tag), UNIQUE(id,user_id), CHECK(range_max > range_min));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.instruments TO authenticated;
GRANT ALL ON public.instruments TO service_role;
ALTER TABLE public.instruments ENABLE ROW LEVEL SECURITY;
CREATE POLICY instruments_own ON public.instruments FOR ALL TO authenticated USING(user_id = auth.uid()) WITH CHECK(user_id = auth.uid());
CREATE INDEX instruments_user ON public.instruments(user_id);
CREATE TABLE public.calibrations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), instrument_id uuid NOT NULL, certificate_number text NOT NULL UNIQUE, execution_date date NOT NULL, technician text NOT NULL, company text NOT NULL DEFAULT '', client text NOT NULL DEFAULT '', standard text NOT NULL, traceability text NOT NULL DEFAULT '', procedure text NOT NULL, ambient_temperature text NOT NULL DEFAULT '', humidity text NOT NULL DEFAULT '', observations text NOT NULL DEFAULT '', snapshot jsonb NOT NULL, points jsonb NOT NULL, result text NOT NULL DEFAULT 'Reprovado', max_error double precision NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), FOREIGN KEY(instrument_id,user_id) REFERENCES public.instruments(id,user_id));
GRANT SELECT, INSERT ON public.calibrations TO authenticated;
GRANT ALL ON public.calibrations TO service_role;
ALTER TABLE public.calibrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY calibrations_read ON public.calibrations FOR SELECT TO authenticated USING(user_id = auth.uid());
CREATE POLICY calibrations_insert ON public.calibrations FOR INSERT TO authenticated WITH CHECK(user_id = auth.uid());
CREATE INDEX calibrations_instrument ON public.calibrations(instrument_id,user_id);
CREATE FUNCTION public.validate_calibration() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ DECLARE inst public.instruments; p jsonb; err double precision; uncertainty double precision; span double precision; phase text; worst double precision := 0; seen integer; BEGIN
 SELECT * INTO inst FROM public.instruments WHERE id=NEW.instrument_id AND user_id=NEW.user_id FOR UPDATE;
 IF NOT FOUND OR NEW.execution_date > CURRENT_DATE OR length(trim(NEW.technician))=0 OR length(trim(NEW.standard))=0 OR length(trim(NEW.procedure))=0 THEN RAISE EXCEPTION 'Dados de calibração inválidos'; END IF;
 NEW.snapshot = to_jsonb(inst); span=inst.range_max-inst.range_min;
 IF jsonb_typeof(NEW.points) <> 'array' OR jsonb_array_length(NEW.points) < 10 THEN RAISE EXCEPTION 'Informe ao menos cinco pontos ascendentes e descendentes'; END IF;
 phase = CASE WHEN EXISTS(SELECT 1 FROM jsonb_array_elements(NEW.points) x WHERE x->>'phase'='As Left') THEN 'As Left' ELSE 'As Found' END;
 FOR p IN SELECT * FROM jsonb_array_elements(NEW.points) LOOP
 IF p->>'phase' NOT IN ('As Found','As Left') OR p->>'cycle' NOT IN ('Ascendente','Descendente') OR p->>'indicated' IS NULL OR p->>'reference' IS NULL OR p->>'uncertainty' IS NULL OR (p->>'uncertainty')::float < 0 OR (p->>'reference')::float < inst.range_min OR (p->>'reference')::float > inst.range_max THEN RAISE EXCEPTION 'Medição inválida'; END IF;
 err=abs((p->>'indicated')::float-(p->>'reference')::float)/span*100; uncertainty=(p->>'uncertainty')::float/span*100;
 IF err::text IN ('NaN','Infinity','-Infinity') OR uncertainty::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Medição não finita'; END IF;
 IF p->>'phase'=phase THEN worst=greatest(worst,err+uncertainty); END IF;
 END LOOP;
 FOR p IN SELECT DISTINCT x->'phase' AS phase FROM jsonb_array_elements(NEW.points) x LOOP
 FOR seen IN 0..4 LOOP
 IF (SELECT count(*) FROM jsonb_array_elements(NEW.points) x WHERE x->>'phase'=p->>'phase' AND abs((x->>'reference')::float-(inst.range_min+span*seen/4))<0.000001 AND x->>'cycle'='Ascendente')<>1 OR (SELECT count(*) FROM jsonb_array_elements(NEW.points) x WHERE x->>'phase'=p->>'phase' AND abs((x->>'reference')::float-(inst.range_min+span*seen/4))<0.000001 AND x->>'cycle'='Descendente')<>1 THEN RAISE EXCEPTION 'Pontos padrão incompletos ou duplicados'; END IF;
 END LOOP;
 END LOOP;
 NEW.max_error=worst; NEW.result=CASE WHEN worst<=inst.tolerance THEN 'Aprovado' ELSE 'Reprovado' END;
 UPDATE public.instruments SET last_result=NEW.result, last_calibration=CASE WHEN NEW.result='Aprovado' THEN NEW.execution_date ELSE last_calibration END, next_calibration=CASE WHEN NEW.result='Aprovado' THEN (NEW.execution_date + make_interval(months=>inst.frequency_months))::date ELSE next_calibration END WHERE id=inst.id AND (last_calibration IS NULL OR NEW.execution_date>=last_calibration);
 RETURN NEW; END; $$;
CREATE TRIGGER validate_calibration_before BEFORE INSERT ON public.calibrations FOR EACH ROW EXECUTE FUNCTION public.validate_calibration();