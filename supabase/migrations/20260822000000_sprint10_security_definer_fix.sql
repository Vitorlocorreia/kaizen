-- Add SET search_path = public for remaining SECURITY DEFINER functions to prevent search path vulnerabilities

ALTER FUNCTION public.activate_organization(uuid) SET search_path = public;

ALTER FUNCTION public.create_invite(uuid, text, app_role, text) SET search_path = public;

ALTER FUNCTION public.get_organization_readiness(uuid) SET search_path = public;

ALTER FUNCTION public.redeem_invite(text) SET search_path = public;

ALTER FUNCTION public.trigger_create_default_notification_settings() SET search_path = public;

ALTER FUNCTION public.trigger_create_default_tenant_branding() SET search_path = public;
