import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

test.describe('Sprint 3 - Security and Constraints', () => {
  let adminSupabase: any;
  let ownerSupabase: any;
  let employeeSupabase: any;
  let ownerB_Supabase: any;

  test.beforeAll(async () => {
    adminSupabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

    // Create client for Owner A
    ownerSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    await ownerSupabase.auth.signInWithPassword({
      email: 'owner-a@test.local',
      password: 'password123',
    });

    // Create client for Employee A (barber-a)
    employeeSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    await employeeSupabase.auth.signInWithPassword({
      email: 'barber-a@test.local',
      password: 'password123',
    });

    // Create client for Owner B
    ownerB_Supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    await ownerB_Supabase.auth.signInWithPassword({
      email: 'owner-b@test.local',
      password: 'password123',
    });

    // Cleanup: Remove any appointments for employee to ensure customer visibility is 0
    const { data: userResp } = await employeeSupabase.auth.getUser();
    if (userResp?.user) {
      const { data: prof } = await adminSupabase.from('employee_profiles').select('id').eq('user_id', userResp.user.id).single();
      if (prof) {
        await adminSupabase.from('appointments').delete().eq('employee_id', prof.id);
      }
    }
  });

  test('Soft Delete Security: cannot physically delete customer', async () => {
    // Owner A creates a customer
    const { data: org } = await ownerSupabase.from('organizations').select('id').single();
    const { data: customer } = await ownerSupabase.from('customers').insert({
      organization_id: org.id,
      name: 'To Be Deleted',
      normalized_phone: '11999999999'
    }).select().single();

    // Owner A tries to DELETE
    const { data, error: deleteError } = await ownerSupabase.from('customers').delete().eq('id', customer.id).select();
    
    // Check that we didn't delete it
    expect(data?.length).toBe(0);

    // Soft delete it
    const { error: softDeleteError } = await ownerSupabase.from('customers').update({ deleted_at: new Date().toISOString() }).eq('id', customer.id);
    expect(softDeleteError).toBeNull();
  });

  test('Customer organization_id is immutable', async () => {
    const { data: org } = await ownerSupabase.from('organizations').select('id').single();
    const { data: orgB } = await ownerB_Supabase.from('organizations').select('id').single();
    
    const { data: customer } = await ownerSupabase.from('customers').insert({
      organization_id: org.id,
      name: 'Immutable Org Test'
    }).select().single();

    // Try to update org_id to Org B
    const { error } = await ownerSupabase.from('customers').update({ organization_id: orgB.id }).eq('id', customer.id);
    expect(error).toBeDefined();
    expect(error.message).toContain('organization_id is immutable on customers');
  });

  test('Employee cannot read all customers, only own', async () => {
    const { data: org } = await ownerSupabase.from('organizations').select('id').single();
    const { data: customer } = await ownerSupabase.from('customers').insert({
      organization_id: org.id,
      name: 'No Appt Customer Test',
      normalized_phone: `119${Math.floor(10000000 + Math.random() * 90000000)}`
    }).select().single();

    const { data: fetchCust } = await employeeSupabase.from('customers').select('*').eq('id', customer.id);
    expect(fetchCust.length).toBe(0); 
  });

  test('Cross-tenant block on customer notes', async () => {
    const { data: org } = await ownerSupabase.from('organizations').select('id').single();
    const { data: customer } = await ownerSupabase.from('customers').insert({
      organization_id: org.id,
      name: 'Note Test Customer'
    }).select().single();

    // Owner A adds a note
    await ownerSupabase.from('customer_notes').insert({
      organization_id: org.id,
      customer_id: customer.id,
      content: 'Private Note',
      created_by: (await ownerSupabase.auth.getUser()).data.user.id
    });

    // Owner B tries to read the note
    const { data: bNotes } = await ownerB_Supabase.from('customer_notes').select('*');
    expect(bNotes.length).toBe(0);

    // Owner B tries to add a note to Owner A's customer
    const { data, error } = await ownerB_Supabase.from('customer_notes').insert({
      organization_id: org.id, 
      customer_id: customer.id,
      content: 'Hacked Note',
      created_by: (await ownerB_Supabase.auth.getUser()).data.user.id
    }).select();
    
    // RLS prevents insert if policy WITH CHECK fails
    expect(data).toBeNull();
  });

  test('Employee cannot delete manager time-off', async () => {
    // Manager/Owner creates a block
    const { data: employeeUser } = await employeeSupabase.auth.getUser();
    const { data: employeeProfile } = await adminSupabase.from('employee_profiles').select('id, organization_id').eq('user_id', employeeUser.user.id).single();
    const { data: employeeBranch } = await adminSupabase.from('employee_branches').select('branch_id').eq('employee_profile_id', employeeProfile.id).single();
    
    // Manager/Owner creates a block
    const { data: timeOff, error } = await ownerSupabase.from('employee_time_offs').insert({
      organization_id: employeeProfile.organization_id,
      branch_id: employeeBranch.branch_id,
      employee_id: employeeProfile.id,
      start_time: new Date().toISOString(),
      end_time: new Date(Date.now() + 3600000).toISOString(),
      time_off_type: 'block',
      reason: 'Manager block test'
    }).select().single();
    if (error) console.error("INSERT ERROR", error);
    expect(error).toBeNull();

    // Employee tries to delete it
    const { data: delData, error: delError } = await employeeSupabase.from('employee_time_offs').delete().eq('id', timeOff.id).select();
    expect(delData?.length).toBe(0); // Cannot delete
  });
});
