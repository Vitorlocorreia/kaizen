import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}

export function parseCurrency(value: string): number {
  if (!value) return 0;
  // Remove tudo que não for dígito
  const digits = value.replace(/\D/g, '');
  return parseInt(digits, 10) || 0;
}
