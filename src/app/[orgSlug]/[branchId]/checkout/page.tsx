import {
  resolvePublicOrg,
  listPublicBranches,
  listPublicServices,
  listPublicProfessionals,
} from '../../actions'
import { notFound, redirect } from 'next/navigation'
import { CheckoutView } from '@/components/public-booking/CheckoutView'

export default async function PublicCheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgSlug: string; branchId: string }>
  searchParams: Promise<{ service_id?: string; employee_id?: string; time?: string }>
}) {
  const { orgSlug, branchId } = await params
  const { service_id, employee_id, time } = await searchParams

  if (!service_id || !employee_id || !time) {
    redirect(`/${orgSlug}/${branchId}`)
  }

  let org
  try {
    org = await resolvePublicOrg(orgSlug)
  } catch (error) {
    notFound()
  }

  const [branches, services, professionals] = await Promise.all([
    listPublicBranches(org.id),
    listPublicServices(org.id, branchId),
    listPublicProfessionals(org.id, branchId, service_id),
  ])

  const currentBranch = branches.find((b) => b.id === branchId)
  const currentService = services.find((s) => s.id === service_id)
  const currentProfessional = professionals.find((p) => p.id === employee_id)

  if (!currentBranch || !currentService || !currentProfessional) {
    redirect(`/${orgSlug}/${branchId}`)
  }

  return (
    <CheckoutView
      orgId={org.id}
      orgSlug={orgSlug}
      branchId={branchId}
      branchName={currentBranch.name}
      serviceId={service_id}
      serviceName={currentService.name}
      servicePriceCents={currentService.price}
      serviceDurationMinutes={currentService.duration_minutes}
      professionalId={employee_id}
      professionalName={currentProfessional.name}
      scheduledAtIso={time}
    />
  )
}
