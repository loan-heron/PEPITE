import s from './Button.module.css'

export type ButtonVariant =
  | 'primary'
  | 'dark'
  | 'outline'
  | 'outlineLight'
  | 'outlinePink'
  | 'white'
  | 'blue'
  | 'danger'

export type ButtonStyle = {
  variant?: ButtonVariant
  size?: 'md' | 'sm'
  block?: boolean
  className?: string
}

export function buttonClass({ variant = 'primary', size = 'md', block, className }: ButtonStyle) {
  return [s.btn, s[variant], size === 'sm' && s.sm, block && s.block, className]
    .filter(Boolean)
    .join(' ')
}

export const spinnerClass = s.spinner
