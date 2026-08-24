import { TeamManager } from './team-manager'

export default function TeamPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Equipe</h3>
        <p className="text-sm text-muted-foreground">
          Gerencie os profissionais, acessos e vínculos.
        </p>
      </div>
      
      <TeamManager />
    </div>
  )
}
