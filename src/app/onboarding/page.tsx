import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createOrganization } from './actions'

export default async function OnboardingPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const searchParams = await props.searchParams
  const error = searchParams.error as string | undefined

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Bem-vindo(a)!</CardTitle>
            <CardDescription>
              Vamos criar a sua primeira organização e filial para começar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <form action={createOrganization}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="orgName">Nome da Barbearia</Label>
                  <Input
                    id="orgName"
                    name="orgName"
                    type="text"
                    placeholder="Barbearia do João"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="branchName">Nome da Filial Principal</Label>
                  <Input
                    id="branchName"
                    name="branchName"
                    type="text"
                    placeholder="Matriz Centro"
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Criar e Acessar Dashboard
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
