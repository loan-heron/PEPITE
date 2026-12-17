import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { buttonClass, spinnerClass, type ButtonStyle } from './buttonClass'

type ButtonProps = ButtonStyle &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    loading?: boolean
    children: ReactNode
  }

/** Bouton de la maquette. `loading` désactive le bouton et affiche un indicateur. */
export function Button({
  variant,
  size,
  block,
  className,
  loading = false,
  disabled,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, block, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className={spinnerClass} aria-hidden="true" />}
      {children}
    </button>
  )
}

type ButtonLinkProps = ButtonStyle & LinkProps & { children: ReactNode }

/** Lien interne qui a l'apparence d'un bouton. */
export function ButtonLink({ variant, size, block, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClass({ variant, size, block, className })} {...rest}>
      {children}
    </Link>
  )
}
