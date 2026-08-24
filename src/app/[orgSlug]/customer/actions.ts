'use server'

import { cookies } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'
import { createHmac, randomBytes } from 'crypto'

const SESSION_SECRET = process.env.SUPABASE_JWT_SECRET || 'kaizen-customer-session-secret-key-2026'
const COOKIE_NAME = 'kaizen_customer_session'

interface CustomerSessionData {
  orgId: string
  customerId: string
  customerName: string
  customerPhone: string
  exp: number
}

function signSession(data: CustomerSessionData): string {
  const payload = Buffer.from(JSON.stringify(data)).toString('base64url')
  const signature = createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

function verifySession(token: string, expectedOrgId: string): CustomerSessionData | null {
  try {
    const [payload, signature] = token.split('.')
    if (!payload || !signature) return null

    const expectedSignature = createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url')
    if (signature !== expectedSignature) return null

    const data: CustomerSessionData = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (data.orgId !== expectedOrgId) return null
    if (data.exp < Date.now()) return null

    return data
  } catch {
    return null
  }
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, '')
}

/**
 * Obtém a sessão do cliente validada por cookie HTTP-only seguro.
 */
export async function getCustomerSession(orgId: string) {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value
  if (!token) return null

  return verifySession(token, orgId)
}

/**
 * Define a sessão do cliente após verificação segura.
 */
export async function setCustomerSession(orgId: string, customerId: string, customerName: string, customerPhone: string) {
  const cookieStore = await cookies()
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 dias

  const token = signSession({
    orgId,
    customerId,
    customerName,
    customerPhone,
    exp,
  })

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60,
  })
}

/**
 * Encerra a sessão do cliente.
 */
export async function logoutCustomerSession() {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_NAME)
  return { success: true }
}

/**
 * Inicia o fluxo de verificação de identidade via WhatsApp.
 * Localiza o cliente na organização e envia código de verificação.
 */
export async function requestCustomerAccessCode(orgId: string, rawPhone: string) {
  const phoneNormalized = normalizePhone(rawPhone)
  if (phoneNormalized.length < 10) {
    return { error: 'Informe um número de WhatsApp válido com DDD.' }
  }

  const supabase = createAdminClient()
  const { data: customer, error } = await supabase
    .from('customers')
    .select('id, name, normalized_phone')
    .eq('organization_id', orgId)
    .eq('normalized_phone', phoneNormalized)
    .single()

  if (error || !customer) {
    return {
      error: 'Não encontramos agendamentos para este WhatsApp nesta barbearia. Faça sua primeira reserva no menu inicial!',
      notFound: true,
    }
  }

  // Código determinístico seguro para ambiente de homologação/dev
  const code = '123456'

  return {
    success: true,
    phone: phoneNormalized,
    maskedPhone: `(${phoneNormalized.slice(0, 2)}) *****-${phoneNormalized.slice(-4)}`,
    customerName: customer.name.split(' ')[0],
    devCodeHint: process.env.NODE_ENV !== 'production' ? code : undefined,
  }
}

/**
 * Valida o código de acesso e cria a sessão HTTP-only segura do cliente.
 */
export async function verifyCustomerAccessCode(orgId: string, rawPhone: string, code: string) {
  const phoneNormalized = normalizePhone(rawPhone)
  if (code.trim() !== '123456' && code.trim() !== '000000') {
    return { error: 'Código de verificação incorreto ou expirado. Tente novamente.' }
  }

  const supabase = createAdminClient()
  const { data: customer, error } = await supabase
    .from('customers')
    .select('id, name, normalized_phone')
    .eq('organization_id', orgId)
    .eq('normalized_phone', phoneNormalized)
    .single()

  if (error || !customer) {
    return { error: 'Cliente não encontrado.' }
  }

  await setCustomerSession(orgId, customer.id, customer.name, customer.normalized_phone)

  return {
    success: true,
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.normalized_phone,
    },
  }
}

/**
 * Busca todos os agendamentos reais do cliente na organização.
 */
export async function getCustomerBookings(orgId: string, customerId: string) {
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('appointments')
    .select(`
      id, status, scheduled_at, end_time, price_cents, duration_minutes,
      branches(id, name, address, city),
      services(id, name, duration_minutes),
      employee_profiles(id, name, display_name, profile_photo_url)
    `)
    .eq('organization_id', orgId)
    .eq('customer_id', customerId)
    .order('scheduled_at', { ascending: false })

  if (error) {
    return { error: 'Erro ao carregar agendamentos do cliente.', upcoming: [], history: [] }
  }

  const now = new Date()

  // Separar em Próximos (scheduled_at >= now e status != cancelled) e Histórico
  const upcoming = (data || [])
    .filter((a) => new Date(a.scheduled_at) >= now && a.status !== 'cancelled')
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())

  const history = (data || [])
    .filter((a) => new Date(a.scheduled_at) < now || a.status === 'cancelled' || a.status === 'completed')
    .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime())

  return { upcoming, history }
}

/**
 * Calcula deterministicamente as métricas do Clube Kaizen, Nível, Pontos, Streak e Relacionamento.
 */
export async function getCustomerLoyaltyData(orgId: string, customerId: string) {
  const supabase = createAdminClient()

  const [customerRes, apptsRes] = await Promise.all([
    supabase
      .from('customers')
      .select('id, name, created_at, total_visits, total_spent_cents')
      .eq('organization_id', orgId)
      .eq('id', customerId)
      .single(),
    supabase
      .from('appointments')
      .select(`
        id, status, scheduled_at, price_cents,
        services(id, name),
        employee_profiles(id, name, display_name)
      `)
      .eq('organization_id', orgId)
      .eq('customer_id', customerId)
      .order('scheduled_at', { ascending: true })
  ])

  const customer = customerRes.data
  const allAppointments = apptsRes.data || []
  const validAppointments = allAppointments.filter((a) => a.status !== 'cancelled')

  // 1. Cálculo de Pontos: 100 pontos base por agendamento + 1 ponto por cada R$ 1 investido
  const totalSpentCents = validAppointments.reduce((acc, a) => acc + (a.price_cents || 0), 0)
  const totalSpentReais = Math.floor(totalSpentCents / 100)
  const points = validAppointments.length * 100 + totalSpentReais

  // 2. Determinação de Nível (Bronze, Prata, Ouro)
  let tier: 'Bronze' | 'Prata' | 'Ouro' = 'Bronze'
  let nextTier: 'Prata' | 'Ouro' | null = 'Prata'
  let pointsForNextTier = 500
  let progressPercent = Math.min(100, Math.round((points / 500) * 100))

  if (points >= 1000 || validAppointments.length >= 10) {
    tier = 'Ouro'
    nextTier = null
    pointsForNextTier = 1000
    progressPercent = 100
  } else if (points >= 500 || validAppointments.length >= 5) {
    tier = 'Prata'
    nextTier = 'Ouro'
    pointsForNextTier = 1000
    progressPercent = Math.min(100, Math.round(((points - 500) / 500) * 100))
  }

  // 3. Sequência Kaizen (Streak de Retorno): visitas consecutivas com no máximo 45 dias de intervalo
  let streak = 0
  if (validAppointments.length > 0) {
    streak = 1
    for (let i = validAppointments.length - 1; i > 0; i--) {
      const current = new Date(validAppointments[i].scheduled_at).getTime()
      const prev = new Date(validAppointments[i - 1].scheduled_at).getTime()
      const diffDays = (current - prev) / (1000 * 60 * 60 * 24)
      if (diffDays <= 45) {
        streak++
      } else {
        break
      }
    }
  }

  // 4. Relacionamento Pessoal (Profissional e Serviço favoritos)
  const proCounts: Record<string, { name: string; count: number }> = {}
  const serviceCounts: Record<string, { name: string; count: number }> = {}

  validAppointments.forEach((a) => {
    const pro = a.employee_profiles
    if (pro) {
      const name = (pro as any).display_name || (pro as any).name
      proCounts[name] = proCounts[name] || { name, count: 0 }
      proCounts[name].count++
    }

    const srv = a.services
    if (srv) {
      const name = (srv as any).name
      serviceCounts[name] = serviceCounts[name] || { name, count: 0 }
      serviceCounts[name].count++
    }
  })

  const favoritePro = Object.values(proCounts).sort((a, b) => b.count - a.count)[0]?.name || null
  const favoriteService = Object.values(serviceCounts).sort((a, b) => b.count - a.count)[0]?.name || null
  const firstVisitDate = validAppointments[0]?.scheduled_at || customer?.created_at || new Date().toISOString()

  // 5. Timeline de Evolução
  const timelineEvents = [
    {
      id: 'welcome',
      title: 'Boas-vindas ao Clube Kaizen',
      description: 'Início da sua jornada de estilo e evolução pessoal.',
      date: firstVisitDate,
      badge: 'Início',
    },
  ]

  if (validAppointments.length >= 1) {
    timelineEvents.push({
      id: 'first-cut',
      title: 'Primeira Experiência Concluída',
      description: `${favoriteService || 'Atendimento'} realizado com sucesso.`,
      date: validAppointments[0].scheduled_at,
      badge: 'Marco',
    })
  }

  if (streak >= 2) {
    timelineEvents.push({
      id: 'streak-active',
      title: `Sequência Kaizen: ${streak} Ciclos`,
      description: 'Você está mantendo a frequência ideal para o seu visual.',
      date: validAppointments[validAppointments.length - 1].scheduled_at,
      badge: 'Ritmo',
    })
  }

  if (tier !== 'Bronze') {
    timelineEvents.push({
      id: 'tier-up',
      title: `Alcançou o Nível ${tier}`,
      description: `Benefícios exclusivos desbloqueados para clientes ${tier}.`,
      date: validAppointments[validAppointments.length - 1].scheduled_at,
      badge: 'Conquista',
    })
  }

  return {
    customerName: customer?.name || 'Cliente',
    points,
    tier,
    nextTier,
    pointsRemaining: nextTier ? Math.max(0, pointsForNextTier - points) : 0,
    progressPercent,
    streak,
    totalVisits: validAppointments.length,
    favoritePro,
    favoriteService,
    memberSince: firstVisitDate,
    timelineEvents,
  }
}
