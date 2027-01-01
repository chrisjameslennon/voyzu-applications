CREATE INDEX IF NOT EXISTS audit_entity_idx ON "Audit" ("appName", "entityName", "entityId", id DESC);
CREATE INDEX IF NOT EXISTS audit_mutation_idx ON "Audit" ("mutationId");
CREATE INDEX IF NOT EXISTS audit_date_idx ON "Audit" ("creationDate", id DESC);

CREATE OR REPLACE FUNCTION public.voyzu_audit_capture() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE
  before_row jsonb;
  after_row jsonb;
  source_row jsonb;
  field_name text;
  delta jsonb := '{}'::jsonb;
  old_value jsonb;
  new_value jsonb;
  event_id integer;
  actor text := NULLIF(current_setting('voyzu.actor_type', true), '');
BEGIN
  IF TG_TABLE_SCHEMA = 'public' AND TG_TABLE_NAME = 'Audit' THEN
    RAISE EXCEPTION 'Audit history cannot audit itself';
  END IF;
  IF TG_OP <> 'INSERT' THEN before_row := to_jsonb(OLD); END IF;
  IF TG_OP <> 'DELETE' THEN after_row := to_jsonb(NEW); END IF;
  source_row := COALESCE(after_row, before_row);
  IF TG_OP = 'UPDATE' AND before_row IS NOT DISTINCT FROM after_row THEN RETURN NULL; END IF;
  FOR field_name IN SELECT jsonb_object_keys(COALESCE(before_row, '{}'::jsonb) || COALESCE(after_row, '{}'::jsonb)) LOOP
    old_value := before_row -> field_name;
    new_value := after_row -> field_name;
    IF TG_OP = 'UPDATE' AND old_value IS NOT DISTINCT FROM new_value THEN CONTINUE; END IF;
    IF field_name ~* '(password|secret|token|credential|api[_-]?key|private[_-]?key)' THEN
      IF before_row IS NOT NULL THEN old_value := to_jsonb('[redacted]'::text); END IF;
      IF after_row IS NOT NULL THEN new_value := to_jsonb('[redacted]'::text); END IF;
    END IF;
    delta := delta || jsonb_build_object(field_name,
      (CASE WHEN before_row IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('oldValue', old_value) END) ||
      (CASE WHEN after_row IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('newValue', new_value) END));
  END LOOP;
  event_id := nextval(pg_get_serial_sequence('public."Audit"', 'id'));
  INSERT INTO public."Audit" (id, code, "appName", "actorType", "userId", "userName", "userCode", action,
    "entityName", "entityId", "entityCode", "mutationId", "creationDate", changes)
  VALUES (event_id, 'AUDIT-' || event_id, NULLIF(current_setting('voyzu.app_name', true), ''),
    CASE WHEN actor IN ('APP','API','SYSTEM') THEN actor ELSE 'SYSTEM' END,
    NULLIF(current_setting('voyzu.user_id', true), ''), NULLIF(current_setting('voyzu.user_name', true), ''),
    NULLIF(current_setting('voyzu.user_code', true), ''), TG_OP, TG_TABLE_NAME,
    source_row ->> 'id', source_row ->> 'code',
    COALESCE(NULLIF(current_setting('voyzu.mutation_id', true), ''), gen_random_uuid()::text),
    clock_timestamp() AT TIME ZONE 'UTC', delta);
  RETURN NULL;
END;
$$;
