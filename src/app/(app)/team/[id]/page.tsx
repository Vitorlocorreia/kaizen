import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'

export default async function EmployeeProfilePage({
  params
}: {
  params: { id: string }
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: employee, error } = await supabase
    .from('employee_profiles')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !employee) {
    return <div className="p-6 text-red-500">Profissional não encontrado.</div>
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <Link href={`/team`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
          &larr; Voltar para a equipe
        </Link>
        <h1 className="text-3xl font-bold tracking-tight mt-2">{employee.name}</h1>
        <p className="text-muted-foreground">{employee.display_name || 'Profissional'}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Disponibilidade</CardTitle>
            <CardDescription>
              Gerencie horários, exceções e férias deste profissional.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Link href={`/team/${id}/time-off`} className={buttonVariants({ variant: "outline", className: "w-full justify-start" })}>
              Bloqueios e Folgas
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
