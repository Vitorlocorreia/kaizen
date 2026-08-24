'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

export type Organization = {
  id: string
  name: string
  slug: string
}

export type Branch = {
  id: string
  organization_id: string
  name: string
  slug: string
}

type TenantContextType = {
  activeOrganization: Organization | null
  organizations: Organization[]
  setActiveOrganization: (org: Organization) => void
  activeBranch: Branch | null
  branches: Branch[]
  setActiveBranch: (branch: Branch | null) => void
}

const TenantContext = createContext<TenantContextType | undefined>(undefined)

export function TenantProvider({
  children,
  organizations,
  initialBranches,
}: {
  children: React.ReactNode
  organizations: Organization[]
  initialBranches: Record<string, Branch[]> // Map of orgId to branches
}) {
  const [activeOrganization, setActiveOrg] = useState<Organization | null>(() => {
    if (organizations.length === 0) return null
    // Prioriza a primeira organização que possui filiais ativas cadastradas
    const orgWithBranches = organizations.find(
      (o) => (initialBranches[o.id] || []).length > 0
    )
    return orgWithBranches || organizations[0]
  })

  const orgBranches = activeOrganization ? (initialBranches[activeOrganization.id] || []) : []

  const [activeBranch, setActiveBranchState] = useState<Branch | null>(() => {
    if (orgBranches.length === 0) return null
    return orgBranches[0]
  })

  // Restore persistent choice from localStorage on client mount
  useEffect(() => {
    try {
      const savedOrgId = localStorage.getItem('kaizen_active_org_id')
      if (savedOrgId) {
        const foundOrg = organizations.find((o) => o.id === savedOrgId)
        if (foundOrg) {
          setActiveOrg(foundOrg)
          const branchesForOrg = initialBranches[foundOrg.id] || []
          const savedBranchId = localStorage.getItem('kaizen_active_branch_id')
          const foundBranch = branchesForOrg.find((b) => b.id === savedBranchId)
          if (foundBranch) {
            setActiveBranchState(foundBranch)
            return
          } else if (branchesForOrg.length > 0) {
            setActiveBranchState(branchesForOrg[0])
            return
          }
        }
      }
    } catch {
      // Ignore in environments without localStorage
    }
  }, [organizations, initialBranches])

  const setActiveOrganization = (org: Organization) => {
    setActiveOrg(org)
    try {
      localStorage.setItem('kaizen_active_org_id', org.id)
    } catch {}

    const branchesForOrg = initialBranches[org.id] || []
    const firstBranch = branchesForOrg.length > 0 ? branchesForOrg[0] : null
    setActiveBranchState(firstBranch)
    try {
      if (firstBranch) {
        localStorage.setItem('kaizen_active_branch_id', firstBranch.id)
      } else {
        localStorage.removeItem('kaizen_active_branch_id')
      }
    } catch {}
  }

  const setActiveBranch = (branch: Branch | null) => {
    setActiveBranchState(branch)
    try {
      if (branch) {
        localStorage.setItem('kaizen_active_branch_id', branch.id)
      } else {
        localStorage.removeItem('kaizen_active_branch_id')
      }
    } catch {}
  }

  // Ensure activeBranch is kept valid when organization changes
  useEffect(() => {
    if (activeOrganization) {
      const branchesForOrg = initialBranches[activeOrganization.id] || []
      if (activeBranch && activeBranch.organization_id !== activeOrganization.id) {
        setActiveBranchState(branchesForOrg.length > 0 ? branchesForOrg[0] : null)
      } else if (!activeBranch && branchesForOrg.length > 0) {
        setActiveBranchState(branchesForOrg[0])
      }
    } else {
      setActiveBranchState(null)
    }
  }, [activeOrganization, initialBranches, activeBranch])

  return (
    <TenantContext.Provider
      value={{ 
        activeOrganization, 
        organizations, 
        setActiveOrganization,
        activeBranch,
        branches: orgBranches,
        setActiveBranch
      }}
    >
      {children}
    </TenantContext.Provider>
  )
}

export function useTenant() {
  const context = useContext(TenantContext)
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider')
  }
  return context
}
