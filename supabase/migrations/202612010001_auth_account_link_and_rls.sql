-- SmartLocker Auth integration. Review and apply manually; this file is not run by the app.
-- Existing accounts are preserved and are deliberately NOT linked by email.

BEGIN;

ALTER TABLE public.account ADD COLUMN auth_user_id UUID;
ALTER TABLE public.account
  ADD CONSTRAINT account_auth_user_id_fkey
  FOREIGN KEY (auth_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX account_auth_user_id_unique
  ON public.account(auth_user_id) WHERE auth_user_id IS NOT NULL;

-- Supabase Auth owns credentials. Preserve old hashes, but new linked accounts do not
-- duplicate the Auth password in this legacy column.
ALTER TABLE public.account ALTER COLUMN password_hash DROP NOT NULL;

CREATE OR REPLACE FUNCTION public.current_account_id()
RETURNS BIGINT
LANGUAGE SQL STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT a.account_id FROM public.account AS a WHERE a.auth_user_id = auth.uid() LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS TEXT
LANGUAGE SQL STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT r.role_name
  FROM public.account AS a
  JOIN public.role AS r ON r.role_id = a.role_id
  WHERE a.auth_user_id = auth.uid()
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.is_smartlocker_admin()
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER
SET search_path = ''
AS $$ SELECT COALESCE(public.current_app_role() = 'ADMIN', FALSE) $$;

CREATE OR REPLACE FUNCTION public.claim_verified_legacy_account()
RETURNS BIGINT
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_auth_user auth.users%ROWTYPE;
  v_account_id BIGINT;
BEGIN
  SELECT u.* INTO v_auth_user FROM auth.users AS u WHERE u.id = auth.uid();
  IF v_auth_user.id IS NULL OR v_auth_user.email_confirmed_at IS NULL OR v_auth_user.email IS NULL THEN
    RAISE EXCEPTION 'Verify your email address before linking an existing SmartLocker account';
  END IF;

  UPDATE public.account AS a
    SET auth_user_id = v_auth_user.id, email_verified = TRUE, updated_at = now()
    WHERE lower(a.email) = lower(v_auth_user.email) AND a.auth_user_id IS NULL
    RETURNING a.account_id INTO v_account_id;
  IF v_account_id IS NULL THEN
    SELECT a.account_id INTO v_account_id FROM public.account AS a
      WHERE a.auth_user_id = v_auth_user.id AND lower(a.email) = lower(v_auth_user.email);
  END IF;
  IF v_account_id IS NULL THEN
    RAISE EXCEPTION 'No unlinked SmartLocker account matches this verified email';
  END IF;
  RETURN v_account_id;
END;
$$;

REVOKE ALL ON FUNCTION public.current_account_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_app_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_smartlocker_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_account_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_app_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_smartlocker_admin() TO authenticated;
REVOKE ALL ON FUNCTION public.claim_verified_legacy_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_verified_legacy_account() TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role_id BIGINT;
  v_account_id BIGINT;
  v_base_username TEXT;
  v_full_name TEXT;
BEGIN
  IF NEW.email IS NULL THEN
    RAISE EXCEPTION 'SmartLocker accounts require an email address';
  END IF;

  -- Preserve a matching legacy row; it is linked only by the verified claim RPC.
  IF EXISTS (SELECT 1 FROM public.account AS a WHERE lower(a.email) = lower(NEW.email)) THEN
    RETURN NEW;
  END IF;

  SELECT r.role_id INTO v_role_id FROM public.role AS r WHERE r.role_name = 'USER';
  IF v_role_id IS NULL THEN
    RAISE EXCEPTION 'The USER role is missing from public.role';
  END IF;

  v_base_username := lower(regexp_replace(
    coalesce(NEW.raw_user_meta_data ->> 'username', split_part(NEW.email, '@', 1)),
    '[^a-z0-9_]+', '_', 'g'
  ));
  v_base_username := trim(both '_' from v_base_username);
  IF v_base_username = '' THEN v_base_username := 'user'; END IF;
  v_base_username := left(v_base_username, 60) || '_' || left(replace(NEW.id::text, '-', ''), 12);
  v_full_name := left(nullif(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''), 150);

  INSERT INTO public.account (role_id, auth_user_id, username, email, password_hash)
  VALUES (v_role_id, NEW.id, v_base_username, lower(NEW.email), NULL)
  RETURNING account_id INTO v_account_id;

  INSERT INTO public.user_profile (account_id, full_name)
  VALUES (v_account_id, coalesce(v_full_name, v_base_username));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_auth_user_email_update()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.account AS a
    SET email = lower(NEW.email), email_verified = (NEW.email_confirmed_at IS NOT NULL), updated_at = now()
    WHERE a.auth_user_id = NEW.id
      AND (OLD.email IS DISTINCT FROM NEW.email OR OLD.email_confirmed_at IS DISTINCT FROM NEW.email_confirmed_at);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_auth_user_email_update() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_created_smartlocker ON auth.users;
CREATE TRIGGER on_auth_user_created_smartlocker
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
DROP TRIGGER IF EXISTS on_auth_user_email_updated_smartlocker ON auth.users;
CREATE TRIGGER on_auth_user_email_updated_smartlocker
  AFTER UPDATE OF email, email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_email_update();

ALTER TABLE public.role ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.controller_device ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locker ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locker_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trading_session ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locker_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY role_read_authenticated ON public.role FOR SELECT TO authenticated USING (true);
CREATE POLICY account_read_self_or_admin ON public.account FOR SELECT TO authenticated
  USING (auth_user_id = auth.uid() OR public.is_smartlocker_admin());
CREATE POLICY profile_read_self_or_admin ON public.user_profile FOR SELECT TO authenticated
  USING (account_id = public.current_account_id() OR public.is_smartlocker_admin());
CREATE POLICY profile_update_self_or_admin ON public.user_profile FOR UPDATE TO authenticated
  USING (account_id = public.current_account_id() OR public.is_smartlocker_admin())
  WITH CHECK (account_id = public.current_account_id() OR public.is_smartlocker_admin());

CREATE POLICY device_admin_read ON public.controller_device FOR SELECT TO authenticated
  USING (public.is_smartlocker_admin());
CREATE POLICY locker_read_allowed ON public.locker FOR SELECT TO authenticated
  USING (
    locker_status = 'AVAILABLE'
    OR public.is_smartlocker_admin()
    OR EXISTS (
      SELECT 1 FROM public.trading_session AS s
      WHERE s.locker_id = locker.locker_id
        AND (s.created_by = public.current_account_id()
          OR s.recipient_id = public.current_account_id()
          OR s.shipper_id = public.current_account_id())
    )
  );
CREATE POLICY locker_state_read_allowed ON public.locker_states FOR SELECT TO authenticated
  USING (
    public.is_smartlocker_admin()
    OR EXISTS (
      SELECT 1 FROM public.locker AS l
      WHERE l.locker_id = locker_states.locker_id
        AND (l.locker_status = 'AVAILABLE' OR EXISTS (
          SELECT 1 FROM public.trading_session AS s
          WHERE s.locker_id = l.locker_id
            AND (s.created_by = public.current_account_id()
              OR s.recipient_id = public.current_account_id()
              OR s.shipper_id = public.current_account_id())
        ))
    )
  );

CREATE POLICY session_read_participant_or_admin ON public.trading_session FOR SELECT TO authenticated
  USING (created_by = public.current_account_id() OR recipient_id = public.current_account_id()
    OR (shipper_id = public.current_account_id() AND public.current_app_role() = 'SHIPPER')
    OR public.is_smartlocker_admin());
CREATE POLICY transaction_read_participant_or_admin ON public.transaction_history FOR SELECT TO authenticated
  USING (account_id = public.current_account_id() OR public.is_smartlocker_admin()
    OR EXISTS (SELECT 1 FROM public.trading_session AS s WHERE s.session_id = transaction_history.session_id
      AND (s.created_by = public.current_account_id() OR s.recipient_id = public.current_account_id()
        OR (s.shipper_id = public.current_account_id() AND public.current_app_role() = 'SHIPPER'))));

CREATE POLICY complaint_read_owner_assignee_or_admin ON public.complaints FOR SELECT TO authenticated
  USING (account_id = public.current_account_id() OR assigned_to = public.current_account_id()
    OR public.is_smartlocker_admin());
CREATE POLICY complaint_history_read_related ON public.complaint_history FOR SELECT TO authenticated
  USING (public.is_smartlocker_admin() OR EXISTS (
    SELECT 1 FROM public.complaints AS c WHERE c.complaint_id = complaint_history.complaint_id
      AND (c.account_id = public.current_account_id() OR c.assigned_to = public.current_account_id())
  ));
CREATE POLICY locker_log_read_related ON public.locker_log FOR SELECT TO authenticated
  USING (public.is_smartlocker_admin() OR account_id = public.current_account_id() OR EXISTS (
    SELECT 1 FROM public.trading_session AS s WHERE s.session_id = locker_log.session_id
      AND (s.created_by = public.current_account_id() OR s.recipient_id = public.current_account_id()
        OR (s.shipper_id = public.current_account_id() AND public.current_app_role() = 'SHIPPER'))
  ));
CREATE POLICY activity_log_admin_read ON public.activity_log FOR SELECT TO authenticated
  USING (public.is_smartlocker_admin());

-- Client access is read-only except profile fields. All account creation is done by
-- the auth trigger; operational writes must be added through separately reviewed RPCs.
REVOKE ALL ON public.role, public.account, public.user_profile, public.controller_device,
  public.locker, public.locker_states, public.trading_session, public.transaction_history,
  public.complaints, public.complaint_history, public.locker_log, public.activity_log
  FROM anon, authenticated;
GRANT SELECT ON public.role, public.account, public.user_profile, public.locker,
  public.locker_states, public.trading_session, public.transaction_history,
  public.complaints, public.complaint_history, public.locker_log, public.activity_log
  TO authenticated;
GRANT UPDATE (full_name, date_of_birth, gender, avatar_url, address, updated_at)
  ON public.user_profile TO authenticated;
COMMIT;

-- ROLLBACK (run manually, only after verifying no Auth-created account has a NULL
-- password_hash; this guard protects those rows and never deletes account data):
-- BEGIN;
-- DO $$ BEGIN
--   IF EXISTS (SELECT 1 FROM public.account WHERE password_hash IS NULL) THEN
--     RAISE EXCEPTION 'Rollback blocked: Auth-linked accounts have NULL password_hash';
--   END IF;
-- END $$;
-- DROP TRIGGER IF EXISTS on_auth_user_created_smartlocker ON auth.users;
-- DROP TRIGGER IF EXISTS on_auth_user_email_updated_smartlocker ON auth.users;
-- DROP FUNCTION IF EXISTS public.handle_new_auth_user();
-- DROP FUNCTION IF EXISTS public.handle_auth_user_email_update();
-- DROP FUNCTION IF EXISTS public.claim_verified_legacy_account();
-- DROP POLICY IF EXISTS role_read_authenticated ON public.role;
-- DROP POLICY IF EXISTS account_read_self_or_admin ON public.account;
-- DROP POLICY IF EXISTS profile_read_self_or_admin ON public.user_profile;
-- DROP POLICY IF EXISTS profile_update_self_or_admin ON public.user_profile;
-- DROP POLICY IF EXISTS device_admin_read ON public.controller_device;
-- DROP POLICY IF EXISTS locker_read_allowed ON public.locker;
-- DROP POLICY IF EXISTS locker_state_read_allowed ON public.locker_states;
-- DROP POLICY IF EXISTS session_read_participant_or_admin ON public.trading_session;
-- DROP POLICY IF EXISTS transaction_read_participant_or_admin ON public.transaction_history;
-- DROP POLICY IF EXISTS complaint_read_owner_assignee_or_admin ON public.complaints;
-- DROP POLICY IF EXISTS complaint_history_read_related ON public.complaint_history;
-- DROP POLICY IF EXISTS locker_log_read_related ON public.locker_log;
-- DROP POLICY IF EXISTS activity_log_admin_read ON public.activity_log;
-- ALTER TABLE public.role DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.account DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.user_profile DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.controller_device DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.locker DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.locker_states DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.trading_session DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.transaction_history DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.complaints DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.complaint_history DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.locker_log DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.activity_log DISABLE ROW LEVEL SECURITY;
-- DROP FUNCTION IF EXISTS public.current_account_id();
-- DROP FUNCTION IF EXISTS public.current_app_role();
-- DROP FUNCTION IF EXISTS public.is_smartlocker_admin();
-- DROP INDEX IF EXISTS public.account_auth_user_id_unique;
-- ALTER TABLE public.account DROP CONSTRAINT IF EXISTS account_auth_user_id_fkey;
-- ALTER TABLE public.account DROP COLUMN IF EXISTS auth_user_id;
-- ALTER TABLE public.account ALTER COLUMN password_hash SET NOT NULL;
-- COMMIT;
