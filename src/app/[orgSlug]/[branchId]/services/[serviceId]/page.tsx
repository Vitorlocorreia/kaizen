import { resolvePublicOrg, listPublicBranches, listPublicServices, listPublicProfessionals } from '../../../actions'
import { notFound } from 'next/navigation'
import { ProfessionalSelectionView } from '@/components/public-booking/ProfessionalSelectionView'

export default async function PublicProfessionalSelectionPage({
  params,
}: {
  params: Promise<{ orgSlug: string; branchId: string; serviceId: string }>
}) {
  const { orgSlug, branchId, serviceId } = await params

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

  if (!currentBranch || !currentService) {
    notFound()
  }

  return (
    <ProfessionalSelectionView
      orgSlug={orgSlug}
      branchId={branchId}
      branchName={currentBranch.name}
      serviceId={serviceId}
      serviceName={currentService.name}
      servicePriceCents={currentService.price}
      serviceDurationMinutes={currentService.duration_minutes}
      professionals={professionals}
    />
  )
}
