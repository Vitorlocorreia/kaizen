import { z } from 'zod'

export const BusinessHoursSchema = z.object({
  branch_id: z.string().uuid(),
  day_of_week: z.number().int().min(0).max(6),
  open_time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/),
  close_time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/),
}).refine(data => {
  const [openH, openM] = data.open_time.split(':').map(Number)
  const [closeH, closeM] = data.close_time.split(':').map(Number)
  return (openH * 60 + openM) < (closeH * 60 + closeM)
}, {
  message: "Close time must be after open time",
  path: ["close_time"]
})

export const EmployeeScheduleSchema = z.object({
  branch_id: z.string().uuid(),
  employee_id: z.string().uuid(),
  day_of_week: z.number().int().min(0).max(6),
  start_time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/),
  end_time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/),
}).refine(data => {
  const [openH, openM] = data.start_time.split(':').map(Number)
  const [closeH, closeM] = data.end_time.split(':').map(Number)
  return (openH * 60 + openM) < (closeH * 60 + closeM)
}, {
  message: "End time must be after start time",
  path: ["end_time"]
})

export const AppointmentSchema = z.object({
  branch_id: z.string().uuid(),
  employee_id: z.string().uuid(),
  customer_id: z.string().uuid().optional(),
  client_name: z.string().min(1, 'Name is required'),
  client_phone: z.string().optional(),
  service_id: z.string().uuid(),
  scheduled_at: z.string().datetime(), // ISO string UTC
})

export const CustomerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().optional(),
})
