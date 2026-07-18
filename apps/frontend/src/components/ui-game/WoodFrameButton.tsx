import type { ButtonHTMLAttributes } from "react"
import buttonBg from '../../assets/image/button-bg.webp'
import { cn } from "./cn"
interface WoodFrameButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  labelClassName?: string
}

export default function WoodFrameButton({ label, className, labelClassName, type = 'button', ...props }: WoodFrameButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'group relative flex h-[60px] w-[144px] items-center justify-center bg-transparent',
        className,
      )}
      {...props}
    >
      <img
        src={buttonBg}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
      />
      <span
        className={cn(
          'absolute left-[51%] top-[40%] z-10 flex h-[30px] group-active:h-[34px] group-active:-translate-y-[14px] w-[74px] -translate-x-[50%] -translate-y-[14px] items-center justify-center rounded-[999px]',
          'bg-gradient-to-b from-[rgb(var(--wood-light))] via-[rgb(var(--wood))] to-[rgb(var(--wood-dark))]',
          'shadow-[0_4px_0_rgb(var(--wood-border)),inset_0_2px_0_rgb(var(--cream)_/_0.28)]',
          'transition-transform duration-100 group-active:-translate-y-[10px] group-active:shadow-[0_2px_2px_rgb(var(--wood-border)),inset_0_1px_0_rgb(var(--cream)_/_0.18)]',
        )}
      >
        <span className={cn(
          'pb-0.5 text-center font-display text-xs font-black uppercase tracking-[0.24em] text-cream [text-shadow:0_1px_0_rgb(var(--wood-border))]',
          labelClassName,
        )}>
          {label}
        </span>
      </span>
    </button>
  )
}