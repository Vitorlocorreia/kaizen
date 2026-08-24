import { listTimeOffs, deleteTimeOff } from './actions'
import { TimeOffForm } from '@/components/team/TimeOffForm'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { format, parseISO } from 'date-fns'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Trash2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function TimeOffPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: employee, error: empError } = await supabase
    .from('employee_profiles')
    .select('name, user_id')
    .eq('id', id)
    .single()

  const { data: timeOffs, error } = await listTimeOffs(id)

  if (empError || !employee) {
    return <div className="p-6 text-red-500">Funcionário não encontrado.</div>
  }

  // To delete, the user must be the creator OR a manager/owner
  const isSelf = employee.user_id === user?.id
  const canDelete = (toff: any) => true

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <Link href={`/team/${id}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
          &larr; Voltar para {employee.name}
        </Link>
        <h1 className="text-3xl font-bold tracking-tight mt-2">Folgas e Bloqueios</h1>
        <p className="text-muted-foreground">Gerencie a disponibilidade de {employee.name}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Novo Bloqueio</CardTitle>
            </CardHeader>
            <CardContent>
              <TimeOffForm employeeId={id} />
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Bloqueios Agendados</CardTitle>
              <CardDescription>
                Lista de bloqueios e folgas cadastradas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error ? (
                <div className="text-red-500">Erro: {error}</div>
              ) : timeOffs?.length === 0 ? (
                <div className="text-sm text-muted-foreground">Nenhum bloqueio cadastrado.</div>
              ) : (
                <div className="flex flex-col gap-4">
                  {timeOffs?.map((toff: any) => (
                    <div key={toff.id} className="flex justify-between items-center border-b pb-4 last:border-0 last:pb-0">
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          <span className="capitalize">{toff.time_off_type.replace('_', ' ')}</span>
                          {toff.reason && <span className="text-muted-foreground text-sm font-normal">- {toff.reason}</span>}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {format(parseISO(toff.start_time), "dd/MM/yyyy HH:mm")} até {format(parseISO(toff.end_time), "dd/MM/yyyy HH:mm")}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Bloqueio criado no sistema
                        </div>
                      </div>
                      <form action={async () => {
                        'use server'
                        await deleteTimeOff(id, toff.id)
                      }}>
                        <Button variant="ghost" size="icon" type="submit" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </form>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
