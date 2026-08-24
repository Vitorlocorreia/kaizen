import { getBranchSettings } from './actions'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { BranchSettingsForm } from '@/components/settings/BranchSettingsForm'
import Link from 'next/link'

export default async function BranchSettingsPage({
  params
}: {
  params: { branchId: string }
}) {
  const { data: settings, error } = await getBranchSettings(params.branchId)

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <Link href={`/settings/branches`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
          &larr; Voltar para Filiais
        </Link>
        <h1 className="text-3xl font-bold tracking-tight mt-2">Configurações da Filial</h1>
        <p className="text-muted-foreground">Ajuste as preferências gerais desta unidade.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agendamento</CardTitle>
          <CardDescription>
            Configure o intervalo de tempo para os slots de agendamento exibidos no calendário.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-red-500">Erro: {error}</div>
          ) : (
            <BranchSettingsForm branchId={params.branchId} initialData={settings} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
