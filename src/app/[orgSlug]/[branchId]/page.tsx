import { resolvePublicOrg, listPublicBranches, listPublicServices } from '../actions'
import { notFound } from 'next/navigation'
import { ServiceSelectionView } from '@/components/public-booking/ServiceSelectionView'

export default async function PublicServiceSelectionPage({
  params,
}: {
  params: Promise<{ orgSlug: string; branchId: string }>
}) {
  const { orgSlug, branchId } = await params

  let org
  try {
    org = await resolvePublicOrg(orgSlug)
  } catch (error) {
    notFound()
  }

  const branches = await listPublicBranches(org.id)
  const currentBranch = branches.find((b) => b.id === branchId)

  if (!currentBranch) {
    notFound()
  }

  const services = await listPublicServices(org.id, branchId)

  return (
    <ServiceSelectionView
      orgSlug={orgSlug}
      branchId={branchId}
      branchName={currentBranch.name}
      branchAddress={currentBranch.address}
      services={services}
    />
  )
}
