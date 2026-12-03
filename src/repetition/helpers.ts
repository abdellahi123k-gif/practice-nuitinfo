import { useEffect, useState } from 'react'

/** État React gardé dans localStorage (protégé : le stockage peut être indisponible). */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* stockage indisponible : on garde en mémoire */
    }
  }, [key, value])
  return [value, setValue] as const
}

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

/** Message d'erreur en français, quelle que soit la langue du navigateur. */
export function messageFor(el: Control) {
  const v = el.validity
  if (v.valueMissing) return 'Champ obligatoire.'
  if (v.typeMismatch || v.patternMismatch)
    return 'Adresse web incomplète : elle doit commencer par https://'
  if (v.tooShort && !(el instanceof HTMLSelectElement))
    return `Au moins ${el.minLength} caractères.`
  if (v.badInput) return 'Chiffres uniquement.'
  if (v.rangeUnderflow && el instanceof HTMLInputElement) return `Minimum : ${el.min}.`
  if (v.rangeOverflow && el instanceof HTMLInputElement) return `Maximum : ${el.max}.`
  if (v.stepMismatch) return 'Nombre entier attendu.'
  return el.validationMessage
}

/** Valide un formulaire : déclenche les événements « invalid » (écoutés par Pli) et renvoie les erreurs par champ. */
export function validate(form: HTMLFormElement) {
  const errors: Record<string, string> = {}
  form.checkValidity()
  for (const el of Array.from(form.elements)) {
    if (
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement
    ) {
      if (!el.validity.valid) errors[el.name] = messageFor(el)
    }
  }
  return errors
}

export const btn =
  'inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#2F6B3A] bg-[#2F6B3A] px-4 py-2 font-semibold text-white hover:bg-[#245430] aria-disabled:cursor-not-allowed aria-disabled:border-[#CFC9BA] aria-disabled:bg-[#CFC9BA] aria-disabled:text-[#3F3F3A]'
export const btn2 =
  'inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#2F6B3A] bg-white px-4 py-2 font-semibold text-[#2F6B3A] hover:bg-[#EEF4EC]'
export const input =
  'w-full rounded-lg border-2 border-[#8C8676] bg-white px-3 py-2 text-base aria-invalid:border-[#A12D1F]'
export const errText = 'mt-1 min-h-5 text-sm text-[#A12D1F]'
export const hintText = 'mt-1 text-sm text-[#4A5548]'
