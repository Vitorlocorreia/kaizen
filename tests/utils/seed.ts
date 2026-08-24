import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import path from 'path'
import { runEnvSafeguard } from './env-safeguard'

dotenv.config({ path: path.resolve(process.cwd(), '.env.test') })

// Fails if we're not running against test
runEnvSafeguard()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Create a supabase client with service role key to bypass RLS
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
})

export const FIXTURES = {
  users: [
    { email: 'owner-a@test.local', password: 'password123', role: 'owner', org: 'A' },
    { email: 'manager-a@test.local', password: 'password123', role: 'manager', org: 'A' },
    { email: 'receptionist-a@test.local', password: 'password123', role: 'receptionist', org: 'A' },
    { email: 'barber-a@test.local', password: 'password123', role: 'professional', org: 'A' },
    { email: 'owner-b@test.local', password: 'password123', role: 'owner', org: 'B' },
  ],
  orgs: [
    { name: 'Organization A', slug: 'org-a', id: 'org-a' },
    { name: 'Organization B', slug: 'org-b', id: 'org-b' },
  ]
}

export async function seedStaging() {
  console.log('[SEED] Starting idempotent seed process for staging...')

  // 1. Cleanup existing fixtures
  console.log('[SEED] Cleaning up known fixture organizations...')
  const orgSlugs = FIXTURES.orgs.map(o => o.slug)
  await supabase.from('organizations').delete().in('slug', orgSlugs)

  // Auth cleanup
  console.log('[SEED] Cleaning up fixture users from auth...')
  for (const u of FIXTURES.users) {
    const { data: usersData, error: usersErr } = await supabase.auth.admin.listUsers()
    if (!usersErr && usersData.users) {
      const user = usersData.users.find((user: any) => user.email === u.email)
      if (user) {
        await supabase.auth.admin.deleteUser(user.id)
      }
    }
  }

  // 2. Create Users
  console.log('[SEED] Creating real Auth users...')
  const userMap: Record<string, any> = {}
  for (const u of FIXTURES.users) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: { name: u.email.split('@')[0] }
    })
    if (error) throw new Error(`Failed to create user ${u.email}: ${error.message}`)
    userMap[u.email] = data.user
  }

  // 3. Create Organizations & Memberships
  console.log('[SEED] Creating Organizations and Roles...')
  for (const orgDef of FIXTURES.orgs) {
    // We use the RPC create_organization directly? Or just insert.
    // Let's use standard insert because we are using Service Role, it works around RLS.
    // But create_organization RPC automatically creates the membership and assigns owner. 
    // We can just call the RPC using the Owner's context (we can simulate context, but simpler to just insert since we have service role).
    const isOrgA = orgDef.name === 'Organization A';
    const orgIdToUse = isOrgA ? '88b0809f-ba32-4d8a-97c2-1d7d270e3c57' : undefined;

    const { data: org, error: orgErr } = await supabase.from('organizations').insert({
      id: orgIdToUse,
      name: orgDef.name,
      slug: orgDef.slug,
      status: 'active',
    }).select().single()
    if (orgErr) throw orgErr

    const orgId = org.id
    orgDef.id = orgId

    // Insert memberships
    const orgUsers = FIXTURES.users.filter(u => u.org === orgDef.name.slice(-1))
    for (const u of orgUsers) {
      const userId = userMap[u.email].id
      
      await supabase.from('organization_members').insert({
        organization_id: orgId,
        user_id: userId,
        role: u.role
      })

      const isBarberA = u.email === 'barber-a@test.local';
      const empIdToUse = isBarberA ? '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b' : undefined;

      // Create Employee profile if they are not just owner
      await supabase.from('employee_profiles').insert({
        id: empIdToUse,
        organization_id: orgId,
        user_id: userId,
        name: u.email.split('@')[0],
        status: 'active'
      })
    }

    // Insert Branches
    const branch1IdToUse = isOrgA ? 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78' : undefined;
    const { data: b1, error: b1e } = await supabase.from('branches').insert({
      id: branch1IdToUse,
      organization_id: orgId,
      name: `Branch 1 - ${orgDef.name}`,
      slug: `${orgDef.slug}-b1`
    }).select().single()
    if (b1e) throw b1e

    if (isOrgA) {
      await supabase.from('branches').insert({
        organization_id: orgId,
        name: `Branch 2 - ${orgDef.name}`,
        slug: `${orgDef.slug}-b2`
      })
    }

    // Insert Services
    const { data: cat, error: cate } = await supabase.from('service_categories').insert({
      organization_id: orgId,
      name: 'General'
    }).select().single()
    if (cate) throw cate

    const serviceIdToUse = isOrgA ? '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8' : undefined;
    const { data: svc, error: svce } = await supabase.from('services').insert({
      id: serviceIdToUse,
      organization_id: orgId,
      category_id: cat.id,
      name: `Haircut - ${orgDef.name}`,
      duration_minutes: 30,
      price: 50.00
    }).select().single()
    if (svce) throw svce

    // Link service to branch 1
    await supabase.from('service_branches').insert({
      service_id: svc.id,
      branch_id: b1.id,
      active: true
    })

    // Seed Sprint 2 Entities
    const { data: customer, error: custe } = await supabase.from('customers').insert({
      organization_id: orgId,
      name: `Customer A - ${orgDef.name}`,
      phone: '+1234567890'
    }).select().single()
    if (custe) throw custe

    // Branch Business Hours for b1 (Mon-Fri 09:00 - 18:00)
    const hours = []
    for (let day = 1; day <= 5; day++) {
      hours.push({
        organization_id: orgId,
        branch_id: b1.id,
        day_of_week: day,
        open_time: '09:00',
        close_time: '18:00'
      })
    }
    await supabase.from('branch_business_hours').insert(hours)

    // Assign employee schedules for branch b1
    const { data: emps, error: empse } = await supabase.from('employee_profiles').select('id').eq('organization_id', orgId)
    if (!empse && emps) {
      const schedules = []
      for (const emp of emps) {
        // Link employee to branch
        await supabase.from('employee_branches').insert({
          employee_profile_id: emp.id,
          branch_id: b1.id,
          is_primary: true
        })

        for (let day = 1; day <= 5; day++) {
          schedules.push({
            organization_id: orgId,
            branch_id: b1.id,
            employee_id: emp.id,
            day_of_week: day,
            start_time: '09:00',
            end_time: '18:00'
          })
        }
      }
      await supabase.from('employee_schedules').insert(schedules)
    }
  }

  console.log('[SEED] Seeding completed successfully.')
}

if (require.main === module) {
  seedStaging().catch(e => {
    console.error(e)
    process.exit(1)
  })
}
