import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`
}

export function randomDigits(n: number) {
  let s = ''
  for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10)
  return s
}

export function addDays(d: Date | string, days: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + days)
  return x
}

export function addMonths(d: Date | string, months: number) {
  const x = new Date(d)
  x.setMonth(x.getMonth() + months)
  return x
}

export function iso(d: Date) {
  return d.toISOString()
}

export function dateInputValue(d: Date | string) {
  const x = new Date(d)
  const m = String(x.getMonth() + 1).padStart(2, '0')
  const day = String(x.getDate()).padStart(2, '0')
  return `${x.getFullYear()}-${m}-${day}`
}

export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim())
export const isValidPhone = (p: string) => /^(\+62|62|0)8[0-9]{7,12}$/.test(p.replace(/[\s-]/g, ''))
