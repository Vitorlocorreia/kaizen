import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import path from 'path'
import { runEnvSafeguard } from './env-safeguard'

dotenv.config({ path: path.resolve(process.cwd(), '.env.test') })

// Fails if we're not running against test
runEnvSafeguard()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
})

async function runConcurrencyGate() {
  console.log('[GATE] Starting Concurrency Quality Gate...')

  // Get test fixtures
  const { data: org, error: orgErr } = await supabase.from('organizations').select('id').eq('slug', 'org-a').single()
  if (orgErr) throw new Error('Org not found')
  const orgId = org.id

  const { data: branch, error: brErr } = await supabase.from('branches').select('id').eq('slug', 'org-a-b1').single()
  if (brErr) throw new Error('Branch not found')
  const branchId = branch.id

  const { data: emp, error: empErr } = await supabase.from('employee_profiles').select('id').eq('name', 'barber-a').single()
  if (empErr) throw new Error('Employee not found')
  const empId = emp.id

  const { data: svc, error: svcErr } = await supabase.from('services').select('id, duration_minutes, name').eq('name', 'Haircut - Organization A').single()
  if (svcErr) throw new Error('Service not found')
  const svcId = svc.id

  const { data: cust, error: custErr } = await supabase.from('customers').select('id, name, phone').eq('name', 'Customer A - Organization A').single()
  if (custErr) throw new Error('Customer not found')
  const custId = cust.id

  console.log('[GATE] Fetched necessary IDs.')

  // Clean any previous appointments for this employee to start fresh
  await supabase.from('appointments').delete().eq('employee_id', empId)

  // We need to schedule a time that is within Business Hours and Employee Schedule.
  // Our seed script created schedule Mon-Fri 09:00 to 18:00.
  // So we pick an upcoming weekday.
  
  // Find next Monday
  const nextMonday = new Date()
  nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7 || 7))
  
  // Test 1: Absolute Concurrency (Double Booking)
  // 10 identical simultaneous requests for 10:00 - 10:30
  const scheduledTime1 = new Date(nextMonday)
  scheduledTime1.setHours(10, 0, 0, 0)
  
  const isoTime1 = scheduledTime1.toISOString()

  console.log(`[GATE] Test 1: 10 concurrent inserts at ${isoTime1}...`)
  
  const createAppointment = () => {
    return supabase.from('appointments').insert({
      organization_id: orgId,
      branch_id: branchId,
      employee_id: empId,
      customer_id: custId,
      service_id: svcId,
      client_name: cust.name,
      client_phone: cust.phone,
      scheduled_at: isoTime1,
      // end_time and duration are automatically calculated by trigger
    })
  }

  const promises = Array.from({ length: 10 }).map(() => createAppointment())
  const results = await Promise.all(promises)

  let successCount = 0
  let errorCount = 0
  let excludeErrorFound = false

  results.forEach(res => {
    if (res.error) {
      errorCount++
      if (res.error.message.includes('prevent_double_booking') || res.error.code === '23P01') {
         excludeErrorFound = true
      } else {
         console.error('Unexpected error:', res.error)
      }
    } else {
      successCount++
    }
  })

  console.log(`[GATE] Test 1 Results -> Successes: ${successCount}, Errors: ${errorCount}`)
  if (successCount !== 1) {
    throw new Error(`[FAIL] Expected exactly 1 success, got ${successCount}`)
  }
  if (!excludeErrorFound) {
    throw new Error(`[FAIL] Exclusion constraint error not found in the rejected requests!`)
  }
  console.log(`[PASS] Double booking completely prevented.`)


  // Test 2: Semi-open range `[)` test
  // If we schedule exactly at the end time of the previous appointment, it should be ALLOWED.
  // The first appointment ends at 10:30 (because duration is 30 mins).
  const scheduledTime2 = new Date(nextMonday)
  scheduledTime2.setHours(10, 30, 0, 0)
  const isoTime2 = scheduledTime2.toISOString()

  console.log(`[GATE] Test 2: Insert adjacent appointment at ${isoTime2} (should be ALLOWED)...`)
  const resAdjacent = await supabase.from('appointments').insert({
    organization_id: orgId,
    branch_id: branchId,
    employee_id: empId,
    customer_id: custId,
    service_id: svcId,
    client_name: cust.name,
    client_phone: cust.phone,
    scheduled_at: isoTime2,
  })

  if (resAdjacent.error) {
    console.error(resAdjacent.error)
    throw new Error(`[FAIL] Adjacent appointment was wrongly rejected!`)
  }
  console.log(`[PASS] Adjacent appointment allowed.`)


  // Test 3: Partial Overlap (Blocked)
  // Schedule at 10:15 (overlaps with 10:00 - 10:30)
  const scheduledTime3 = new Date(nextMonday)
  scheduledTime3.setHours(10, 15, 0, 0)
  const isoTime3 = scheduledTime3.toISOString()

  console.log(`[GATE] Test 3: Insert overlapping appointment at ${isoTime3} (should be BLOCKED)...`)
  const resOverlap = await supabase.from('appointments').insert({
    organization_id: orgId,
    branch_id: branchId,
    employee_id: empId,
    customer_id: custId,
    service_id: svcId,
    client_name: cust.name,
    client_phone: cust.phone,
    scheduled_at: isoTime3,
  })

  if (!resOverlap.error || (!resOverlap.error.message.includes('prevent_double_booking') && resOverlap.error.code !== '23P01')) {
    console.error(resOverlap.error)
    throw new Error(`[FAIL] Overlapping appointment was NOT rejected correctly!`)
  }
  console.log(`[PASS] Partial overlap rejected.`)


  // Test 4: Concurrency on UPDATE (Reschedule)
  console.log(`[GATE] Test 4: Concurrent UPDATE of existing appointment to conflicting time...`)
  // Get the adjacent appointment ID (10:30)
  const { data: adjData } = await supabase.from('appointments').select('id').eq('scheduled_at', isoTime2).single()
  const adjId = adjData!.id

  // We try to update it to 10:00 concurrently 10 times. (10:00 is occupied by Test 1)
  const updatePromises = Array.from({ length: 10 }).map(() => 
    supabase.from('appointments').update({ scheduled_at: isoTime1 }).eq('id', adjId)
  )
  
  const updateResults = await Promise.all(updatePromises)
  
  let updateSuccessCount = 0
  let updateErrorCount = 0
  updateResults.forEach(res => {
    if (res.error) {
      updateErrorCount++
    } else {
      updateSuccessCount++ // Actually, Supabase returns success even if it doesn't change anything, BUT trigger will error it out. Wait, trigger executes, exclude constraint executes!
    }
  })

  // Actually, wait, if the UPDATE triggers a constraint violation, it will return an error!
  // All 10 should FAIL because 10:00 is ALREADY occupied.
  console.log(`[GATE] Test 4 Results -> Successes: ${updateSuccessCount}, Errors: ${updateErrorCount}`)
  if (updateErrorCount !== 10) {
    throw new Error(`[FAIL] Expected all 10 updates to fail due to exclusion constraint, got ${updateSuccessCount} successes.`)
  }
  console.log(`[PASS] Reschedule completely prevented by constraint.`)

  console.log('[GATE] All Concurrency Quality Gate Tests PASSED! 🎉')
}

if (require.main === module) {
  runConcurrencyGate().catch(e => {
    console.error(e)
    process.exit(1)
  })
}
