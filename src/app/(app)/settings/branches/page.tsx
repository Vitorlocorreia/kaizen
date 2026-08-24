import { BranchesManager } from './branches-manager'

export default function BranchesSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Unidades e Filiais</h3>
        <p className="text-sm text-muted-foreground">
          Gerencie as diferentes localizações físicas da sua barbearia.
        </p>
      </div>
      
      <BranchesManager />
    </div>
  )
}
