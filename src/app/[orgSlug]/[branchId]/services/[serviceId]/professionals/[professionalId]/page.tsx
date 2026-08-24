import {
  resolvePublicOrg,
  listPublicBranches,
  listPublicServices,
  listPublicProfessionals,
} from '../../../../../actions'
import { notFound } from 'next/navigation'
import { TimeSlotSelector } from '@/components/public-booking/TimeSlotSelector'

export default async function PublicTimeSelectionPage({
  params,
}: {
  params: Promise<{
    orgSlug: string
    branchId: string
    serviceId: string
    professionalId: string
  }>
}) {
  const { orgSlug, branchId, serviceId, professionalId } = await params

  let org
  try {
    org = await resolvePublicOrg(orgSlug)
  } catch (error) {
    notFound()
  }

  const [branches, services, professionals] = await Promise.all([
    listPublicBranches(org.id),
    listPublicServices(org.id, branchId),
    listPublicProfessionals(org.id, branchId, serviceId),
  ])

  const currentBranch = branches.find((b) => b.id === branchId)
  const currentService = services.find((s) => s.id === serviceId)
  const currentProfessional = professionals.find((p) => p.id === professionalId)

  if (!currentBranch || !currentService || !currentProfessional) {
    notFound()
  }

  return (
    <TimeSlotSelector
      orgId={org.id}
      orgSlug={orgSlug}
      branchId={branchId}
      branchName={currentBranch.name}
      serviceId={serviceId}
      serviceName={currentService.name}
      servicePriceCents={currentService.price}
      serviceDurationMinutes={currentService.duration_minutes}
      professionalId={professionalId}
      professionalName={currentProfessional.name}
    />
  )
}
