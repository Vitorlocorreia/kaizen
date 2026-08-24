import { resolvePublicOrg, listPublicBranches, listPublicServices } from '../actions'
import { notFound } from 'next/navigation'
import { getCustomerSession, getCustomerBookings, getCustomerLoyaltyData } from './actions'
import { CustomerAreaLayout } from '@/components/customer/CustomerAreaLayout'
import { CustomerIdentification } from '@/components/customer/CustomerIdentification'

export default async function CustomerAreaPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params

  let org
  try {
    org = await resolvePublicOrg(orgSlug)
  } catch (error) {
    notFound()
  }

  // 1. Validar sessão HTTP-only segura do cliente
  const session = await getCustomerSession(org.id)

  // 2. Se não houver sessão ativa, exibir fluxo de identificação segura por WhatsApp
  if (!session) {
    return (
      <div className="py-6 sm:py-10 flex items-center justify-center">
        <CustomerIdentification
          orgId={org.id}
          orgSlug={orgSlug}
          orgName={org.name}
        />
      </div>
    )
  }

  // 3. Se autenticado, buscar agendamentos reais, métricas do Clube Kaizen e serviços para busca
  const branches = await listPublicBranches(org.id).catch(() => [])
  const primaryBranchId = branches[0]?.id

  let services: any[] = []
  if (primaryBranchId) {
    services = await listPublicServices(org.id, primaryBranchId).catch(() => [])
  }

  const [{ upcoming = [], history = [] }, loyalty] = await Promise.all([
    getCustomerBookings(org.id, session.customerId),
    getCustomerLoyaltyData(org.id, session.customerId),
  ])

  return (
    <CustomerAreaLayout
      orgSlug={orgSlug}
      orgName={org.name}
      customerName={session.customerName}
      customerPhone={session.customerPhone}
      upcoming={upcoming}
      history={history}
      loyalty={loyalty}
      services={services}
    />
  )
}
