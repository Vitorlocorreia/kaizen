import { ServicesManager } from './services-manager'

export default function ServicesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Catálogo de Serviços</h3>
        <p className="text-sm text-muted-foreground">
          Gerencie as categorias, serviços e preços da sua barbearia.
        </p>
      </div>
      
      <ServicesManager />
    </div>
  )
}
