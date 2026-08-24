'use client'

import * as React from 'react'
import Image from 'next/image'
import { Camera, Plus, Trash2, Maximize2, X, Sparkles, Image as ImageIcon, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { uploadCustomerAttachment, deleteCustomerAttachment, CustomerAttachmentItem } from '@/app/(app)/customers/[customerId]/attachments-actions'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/toast'

export interface CustomerPhotoGalleryProps {
  customerId: string
  attachments?: CustomerAttachmentItem[]
  className?: string
}

const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  cut_reference: { label: 'Corte de Cabelo', color: 'bg-[var(--primary-soft)] text-[var(--primary)]' },
  beard_reference: { label: 'Barba & Bigode', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  before_after: { label: 'Antes & Depois', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  general: { label: 'Referência Geral', color: 'bg-[var(--surface-subtle)] text-[var(--foreground-muted)]' },
}

export function CustomerPhotoGallery({
  customerId,
  attachments = [],
  className,
}: CustomerPhotoGalleryProps) {
  const [openUpload, setOpenUpload] = React.useState(false)
  const [selectedImage, setSelectedImage] = React.useState<CustomerAttachmentItem | null>(null)
  
  // Upload form state
  const [file, setFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [category, setCategory] = React.useState<'cut_reference' | 'beard_reference' | 'before_after' | 'general'>('cut_reference')
  const [caption, setCaption] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected) {
      setFile(selected)
      setPreviewUrl(URL.createObjectURL(selected))
      setError(null)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setError('Por favor, selecione uma foto.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('category', category)
      if (caption.trim()) formData.append('caption', caption.trim())

      const res = await uploadCustomerAttachment(customerId, formData)
      if (res.error) {
        setError(res.error)
      } else {
        toast.add({
          title: 'Foto anexada com sucesso',
          description: 'A imagem foi adicionada à galeria do cliente.',
        } as any)
        setOpenUpload(false)
        setFile(null)
        setPreviewUrl(null)
        setCaption('')
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao enviar foto.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (attachmentId: string) => {
    if (!confirm('Deseja realmente remover esta foto da galeria?')) return

    try {
      const res = await deleteCustomerAttachment(attachmentId, customerId)
      if (res.error) {
        alert(res.error)
      } else {
        setSelectedImage(null)
        toast.add({
          title: 'Foto removida',
          description: 'A imagem foi excluída com sucesso.',
        } as any)
      }
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir.')
    }
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Topo da Galeria com Botão de Upload */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]/70">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
            <Camera className="h-4 w-4 text-[var(--primary)]" />
            <span>Fotos & Referências de Estilo</span>
          </h3>
          <p className="text-xs text-[var(--foreground-muted)]">
            Registro visual de cortes anteriores, fichas técnicas e referências do cliente.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setOpenUpload(true)}
          className="h-8 gap-1.5 px-3 text-xs font-semibold shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Anexar Foto</span>
        </Button>
      </div>

      {/* Grid de Fotos */}
      {attachments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
          <ImageIcon className="h-8 w-8 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
          <h4 className="text-xs font-semibold text-foreground">
            Nenhuma foto anexada ainda
          </h4>
          <p className="text-[11px] text-[var(--foreground-muted)] max-w-xs mt-0.5 mb-3">
            Tire ou anexe fotos de cortes anteriores e preferências de acabamento para consultas futuras.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setOpenUpload(true)}
            className="text-xs h-8 gap-1.5"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Adicionar Primeira Foto</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {attachments.map((item) => {
            const catInfo = CATEGORY_LABELS[item.category] || CATEGORY_LABELS.general
            return (
              <div
                key={item.id}
                onClick={() => setSelectedImage(item)}
                className="group relative flex flex-col rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-2xs cursor-pointer hover:border-[var(--primary)]/50 transition-all"
              >
                {/* Thumbnail */}
                <div className="relative aspect-square w-full bg-[var(--surface-subtle)] overflow-hidden">
                  <img
                    src={item.file_url}
                    alt={item.caption || 'Foto do cliente'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <Maximize2 className="h-5 w-5 drop-shadow-md" />
                  </div>
                </div>

                {/* Info Card */}
                <div className="p-2 space-y-1">
                  <span className={cn('inline-block px-1.5 py-0.2 rounded-[2px] text-[9px] font-bold uppercase tracking-wider', catInfo.color)}>
                    {catInfo.label}
                  </span>

                  {item.caption && (
                    <p className="text-[11px] text-foreground font-medium truncate" title={item.caption}>
                      {item.caption}
                    </p>
                  )}

                  <span className="text-[10px] text-[var(--foreground-subtle)] block">
                    {format(new Date(item.created_at), 'dd/MM/yyyy')}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal de Upload de Foto */}
      <Dialog open={openUpload} onOpenChange={setOpenUpload}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleUpload}>
            <DialogHeader>
              <DialogTitle>Anexar Foto de Estilo</DialogTitle>
              <DialogDescription>
                Selecione uma foto da câmera ou da galeria para salvar no perfil do cliente.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3">
              {error && (
                <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Input File & Preview */}
              <div className="space-y-2">
                <Label htmlFor="photo-file" className="text-xs">Foto (JPG, PNG ou WebP) *</Label>
                
                {previewUrl ? (
                  <div className="relative aspect-video w-full rounded-[var(--radius-sm)] border border-[var(--border)] overflow-hidden bg-black/5">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => { setFile(null); setPreviewUrl(null); }}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black transition-colors"
                      title="Remover foto selecionada"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="photo-file"
                    className="flex flex-col items-center justify-center p-6 rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/50 hover:bg-[var(--surface-subtle)] cursor-pointer transition-colors text-center"
                  >
                    <Camera className="h-7 w-7 text-[var(--foreground-muted)] mb-1.5 stroke-[1.5]" />
                    <span className="text-xs font-semibold text-foreground">Clique para escolher ou tirar foto</span>
                    <span className="text-[10px] text-[var(--foreground-subtle)] mt-0.5">Tamanho máximo: 10MB</span>
                    <input
                      id="photo-file"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Seletor de Categoria */}
              <div className="space-y-1.5">
                <Label htmlFor="photo-category" className="text-xs">Categoria</Label>
                <select
                  id="photo-category"
                  value={category}
                  onChange={(e: any) => setCategory(e.target.value)}
                  className="flex h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--primary)]"
                >
                  <option value="cut_reference">Corte de Cabelo</option>
                  <option value="beard_reference">Barba & Bigode</option>
                  <option value="before_after">Antes & Depois</option>
                  <option value="general">Referência Geral / Estilo</option>
                </select>
              </div>

              {/* Legenda / Notas técnicas */}
              <div className="space-y-1.5">
                <Label htmlFor="photo-caption" className="text-xs">Legenda / Notas Técnicas (Opcional)</Label>
                <Input
                  id="photo-caption"
                  placeholder="Ex: Degradê navalhado 0.5 alto com risca lateral"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenUpload(false)}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={!file || loading}>
                {loading ? 'Enviando...' : 'Salvar Foto'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lightbox / Modal de Foto em Tela Cheia */}
      {selectedImage && (
        <Dialog open={Boolean(selectedImage)} onOpenChange={(open) => !open && setSelectedImage(null)}>
          <DialogContent className="sm:max-w-xl p-4">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2">
                <DialogTitle className="text-sm font-bold">
                  {selectedImage.caption || 'Foto do Cliente'}
                </DialogTitle>
                <span className={cn('px-2 py-0.5 rounded-[2px] text-[9px] font-bold uppercase tracking-wider', CATEGORY_LABELS[selectedImage.category]?.color)}>
                  {CATEGORY_LABELS[selectedImage.category]?.label}
                </span>
              </div>
              <DialogDescription className="text-xs">
                Registrado em {format(new Date(selectedImage.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </DialogDescription>
            </DialogHeader>

            <div className="my-2 rounded-[var(--radius-sm)] overflow-hidden border border-[var(--border)] bg-black/5 flex items-center justify-center max-h-[60vh]">
              <img
                src={selectedImage.file_url}
                alt={selectedImage.caption || 'Foto do cliente'}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>

            <DialogFooter className="flex sm:justify-between items-center w-full">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => handleDelete(selectedImage.id)}
                className="gap-1.5 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Excluir Foto</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedImage(null)}
              >
                Fechar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
