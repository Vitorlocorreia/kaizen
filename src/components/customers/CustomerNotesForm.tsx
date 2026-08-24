'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import { addNote } from '@/app/(app)/customers/notes-actions'

export function CustomerNotesForm({ customerId }: { customerId: string }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setLoading(true)
    const formData = new FormData()
    formData.append('content', content)

    const result = await addNote(customerId, formData)
    setLoading(false)

    if (result.error) {
      toast.add({
        title: 'Erro ao adicionar anotação',
        description: result.error,
        variant: 'destructive'
      } as any)
    } else {
      toast.add({
        title: 'Anotação adicionada',
        description: 'A anotação foi salva com sucesso.'
      } as any)
      setContent('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <textarea
        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
        placeholder="Adicionar uma anotação sobre o cliente..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={!content.trim() || loading} size="sm">
          {loading ? 'Adicionando...' : 'Adicionar'}
        </Button>
      </div>
    </form>
  )
}
