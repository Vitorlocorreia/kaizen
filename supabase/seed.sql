-- Seed file for local development
-- Insert default test user if needed, but usually Supabase Auth needs to be triggered via API.
-- For local dev, we can create a fake organization and branch directly if a user exists.

-- Note: Because of RLS and Auth dependencies, it is recommended to sign up a user via the UI first,
-- then run specific seeds. But for isolated unit testing, we can insert raw data.

insert into public.organizations (id, name, slug) values
('00000000-0000-0000-0000-000000000001', 'Test Organization', 'test-org')
on conflict do nothing;

insert into public.branches (id, organization_id, name, slug) values
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Test Branch', 'test-branch')
on conflict do nothing;
