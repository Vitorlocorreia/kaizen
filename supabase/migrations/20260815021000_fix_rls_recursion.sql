-- 1. Create SECURITY DEFINER functions to prevent RLS recursion
create or replace function public.user_organizations()
returns setof uuid as $$
  select organization_id from public.organization_members where user_id = auth.uid();
$$ language sql security definer set search_path = public;

create or replace function public.is_org_owner(org_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.organization_members
    where organization_id = org_id and user_id = auth.uid() and role = 'owner'
  );
$$ language sql security definer set search_path = public;

create or replace function public.is_org_manager(org_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.organization_members
    where organization_id = org_id and user_id = auth.uid() and role in ('owner', 'manager')
  );
$$ language sql security definer set search_path = public;

-- 2. Organizations
drop policy if exists "Members can view their organizations" on organizations;
drop policy if exists "Owners and managers can update organizations" on organizations;

create policy "Members can view their organizations" on organizations for select using (
  id in (select public.user_organizations())
);
create policy "Owners and managers can update organizations" on organizations for update using (
  public.is_org_manager(id)
);

-- 3. Branches
drop policy if exists "Members can view branches" on branches;
drop policy if exists "Owners and managers can manage branches" on branches;

create policy "Members can view branches" on branches for select using (
  organization_id in (select public.user_organizations())
);
create policy "Owners and managers can manage branches" on branches for all using (
  public.is_org_manager(organization_id)
);

-- 4. Organization Members
drop policy if exists "Members can view co-members" on organization_members;
drop policy if exists "Owners can manage members" on organization_members;

create policy "Members can view co-members" on organization_members for select using (
  organization_id in (select public.user_organizations())
);
create policy "Owners can manage members" on organization_members for all using (
  public.is_org_owner(organization_id)
);
