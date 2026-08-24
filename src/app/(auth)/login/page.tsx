import { LoginForm } from '@/components/auth/login-form'

export default async function LoginPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const searchParams = await props.searchParams
  const error = searchParams.error as string | undefined

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <h1 className="sr-only">KAIZEN Login</h1>
      <div className="flex w-full max-w-sm flex-col gap-6">
        {error && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <LoginForm />
      </div>
    </main>
  )
}
