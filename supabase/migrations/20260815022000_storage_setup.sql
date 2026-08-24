-- Setup Supabase Storage for organizations
insert into storage.buckets (id, name, public) 
values ('organizations', 'organizations', false)
on conflict (id) do nothing;

-- RLS for storage.objects
-- alter table storage.objects enable row level security;

-- Policy: Members can view files in their organization's folder
create policy "Members can view organization files" on storage.objects for select using (
  bucket_id = 'organizations' and
  (storage.foldername(name))[1] in (
    select id::text from public.organizations where id in (select public.user_organizations())
  )
);

-- Policy: Managers can insert files into their organization's folder
create policy "Managers can insert organization files" on storage.objects for insert with check (
  bucket_id = 'organizations' and
  (storage.foldername(name))[1] in (
    select id::text from public.organizations where public.is_org_manager(id)
  )
);

-- Policy: Managers can update files in their organization's folder
create policy "Managers can update organization files" on storage.objects for update using (
  bucket_id = 'organizations' and
  (storage.foldername(name))[1] in (
    select id::text from public.organizations where public.is_org_manager(id)
  )
);

-- Policy: Managers can delete files in their organization's folder
create policy "Managers can delete organization files" on storage.objects for delete using (
  bucket_id = 'organizations' and
  (storage.foldername(name))[1] in (
    select id::text from public.organizations where public.is_org_manager(id)
  )
);
