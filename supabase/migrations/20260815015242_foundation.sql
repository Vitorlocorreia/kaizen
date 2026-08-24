-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles (Extends auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  email text unique,
  phone text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Organizations
create table public.organizations (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text unique not null,
  logo_url text,
  timezone text default 'America/Sao_Paulo',
  currency text default 'BRL',
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.organizations enable row level security;

-- 3. Organization Members
create type public.app_role as enum ('owner', 'manager', 'receptionist', 'professional');

create table public.organization_members (
  id uuid default uuid_generate_v4() primary key,
  organization_id uuid references public.organizations(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  role app_role not null default 'professional',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(organization_id, user_id)
);
alter table public.organization_members enable row level security;

-- 4. Branches
create table public.branches (
  id uuid default uuid_generate_v4() primary key,
  organization_id uuid references public.organizations(id) on delete cascade not null,
  name text not null,
  address text,
  phone text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.branches enable row level security;


-- RLS Policies for Organizations
create policy "Members can view their organizations" on organizations for select using (
  exists (
    select 1 from organization_members
    where organization_members.organization_id = organizations.id
    and organization_members.user_id = auth.uid()
  )
);
create policy "Owners and managers can update organizations" on organizations for update using (
  exists (
    select 1 from organization_members
    where organization_members.organization_id = organizations.id
    and organization_members.user_id = auth.uid()
    and organization_members.role in ('owner', 'manager')
  )
);

-- RLS Policies for Organization Members
create policy "Members can view co-members" on organization_members for select using (
  exists (
    select 1 from organization_members om
    where om.organization_id = organization_members.organization_id
    and om.user_id = auth.uid()
  )
);
create policy "Owners can manage members" on organization_members for all using (
  exists (
    select 1 from organization_members om
    where om.organization_id = organization_members.organization_id
    and om.user_id = auth.uid()
    and om.role = 'owner'
  )
);

-- RLS Policies for Branches
create policy "Members can view branches" on branches for select using (
  exists (
    select 1 from organization_members
    where organization_members.organization_id = branches.organization_id
    and organization_members.user_id = auth.uid()
  )
);
create policy "Owners and managers can manage branches" on branches for all using (
  exists (
    select 1 from organization_members
    where organization_members.organization_id = branches.organization_id
    and organization_members.user_id = auth.uid()
    and organization_members.role in ('owner', 'manager')
  )
);

-- RPC for onboarding new organizations
create or replace function public.create_organization(org_name text, org_slug text)
returns uuid as $$
declare
  new_org_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  insert into public.organizations (name, slug)
  values (org_name, org_slug)
  returning id into new_org_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_org_id, auth.uid(), 'owner');

  return new_org_id;
end;
$$ language plpgsql security definer;
