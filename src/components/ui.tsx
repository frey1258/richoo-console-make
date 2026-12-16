import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { Check, CheckCircle2, ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon, Info, Loader2, Search, TriangleAlert, X } from 'lucide-react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ---------------- Button ---------------- */
type Variant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger' | 'ai' | 'link'
type Size = 'xs' | 'sm' | 'md'

const variantCls: Record<Variant, string> = {
  primary:
    'bg-brand-600 text-white shadow-[0_1px_0_rgb(255_255_255/0.2)_inset,0_1px_2px_rgb(67_56_202/0.4)] hover:bg-brand-700 active:bg-brand-800',
  secondary:
    'bg-white text-ink-700 shadow-[0_1px_2px_rgb(15_18_34/0.05)] ring-1 ring-line hover:ring-ink-300 hover:text-ink-900 active:bg-line-soft',
  ghost: 'text-ink-500 hover:bg-ink-900/[0.05] hover:text-ink-900',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  ai: 'text-white bg-[linear-gradient(120deg,#4f46e5,#7c3aed_55%,#2563eb)] bg-[length:200%_100%] bg-left hover:bg-right shadow-[0_6px_18px_-6px_rgb(99_70_229/0.6)] transition-[background-position,box-shadow] duration-500',
  link: 'text-brand-600 hover:text-brand-800 px-0! h-auto!',
}
const sizeCls: Record<Size, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1 rounded-lg',
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-[9px]',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-ctl',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconRight,
  loading,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconRight?: ReactNode
  loading?: boolean
}) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={cx(
        'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-colors select-none disabled:pointer-events-none disabled:opacity-45',
        sizeCls[size],
        variantCls[variant],
        className,
      )}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
      {iconRight}
    </button>
  )
}

export function IconButton({
  label,
  children,
  className,
  tone = 'default',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: 'default' | 'danger' | 'outline' }) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] transition-colors [&_svg]:size-4',
        tone === 'default' && 'text-ink-400 hover:bg-ink-900/[0.05] hover:text-ink-900',
        tone === 'danger' && 'text-ink-400 hover:bg-rose-50 hover:text-rose-600',
        tone === 'outline' && 'bg-white text-ink-500 ring-1 ring-line hover:text-ink-900 hover:ring-ink-300',
        className,
      )}
    >
      {children}
    </button>
  )
}

/* ---------------- Tag / Status ---------------- */
export type Tone = 'brand' | 'green' | 'amber' | 'slate' | 'rose' | 'sky' | 'violet'
const toneCls: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-700 ring-amber-100',
  slate: 'bg-slate-100/80 text-slate-600 ring-slate-200/60',
  rose: 'bg-rose-50 text-rose-700 ring-rose-100',
  sky: 'bg-sky-50 text-sky-700 ring-sky-100',
  violet: 'bg-violet-50 text-violet-700 ring-violet-100',
}
const dotCls: Record<Tone, string> = {
  brand: 'bg-brand-500',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  slate: 'bg-slate-400',
  rose: 'bg-rose-500',
  sky: 'bg-sky-500',
  violet: 'bg-violet-500',
}

export function Tag({
  tone = 'slate',
  dot,
  pulse,
  children,
  className,
}: {
  tone?: Tone
  dot?: boolean
  pulse?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        toneCls[tone],
        className,
      )}
    >
      {dot && (
        <span className="relative flex size-1.5">
          {pulse && <span className={cx('absolute inset-0 animate-ping rounded-full opacity-60', dotCls[tone])} />}
          <span className={cx('relative size-1.5 rounded-full', dotCls[tone])} />
        </span>
      )}
      {children}
    </span>
  )
}

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx('font-mono text-[12px] tracking-tight text-ink-400', className)}>{children}</span>
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-white px-1 font-sans text-[11px] font-medium text-ink-400 ring-1 ring-line">
      {children}
    </kbd>
  )
}

/* ---------------- Inputs ---------------- */
const fieldBase =
  'w-full rounded-ctl bg-white text-sm text-ink-900 ring-1 ring-line placeholder:text-ink-300 transition-shadow outline-none hover:ring-ink-300 focus:ring-2 focus:ring-brand-500 focus-visible:outline-none'

export function TextInput({
  invalid,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...rest}
      className={cx(fieldBase, 'h-9 px-3', invalid && 'ring-rose-300 focus:ring-rose-500', className)}
    />
  )
}

export function TextArea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...rest} className={cx(fieldBase, 'min-h-24 resize-none px-3 py-2 leading-relaxed', className)} />
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <label className={cx('relative block', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cx(fieldBase, 'h-9 pr-8 pl-9')}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          aria-label="清空"
          className="absolute top-1/2 right-2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full bg-ink-900/[0.06] text-ink-500 hover:bg-ink-900/10"
        >
          <X className="size-3" />
        </button>
      )}
    </label>
  )
}

export function Field({
  label,
  required,
  hint,
  error,
  extra,
  children,
}: {
  label: string
  required?: boolean
  hint?: ReactNode
  error?: string
  extra?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-ink-700">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </span>
        {extra}
      </div>
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-xs text-rose-600">
          <TriangleAlert className="size-3" />
          {error}
        </p>
      ) : (
        hint && <p className="text-xs leading-relaxed text-ink-400">{hint}</p>
      )}
    </div>
  )
}

export function Checkbox({
  checked,
  indeterminate,
  onChange,
  label,
  className,
}: {
  checked: boolean
  indeterminate?: boolean
  onChange: (v: boolean) => void
  label?: string
  className?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation()
        onChange(!checked)
      }}
      className={cx(
        'flex size-4 shrink-0 items-center justify-center rounded-[5px] transition-colors',
        checked || indeterminate
          ? 'bg-brand-600 text-white'
          : 'bg-white ring-1 ring-ink-300 ring-inset hover:ring-brand-500',
        className,
      )}
    >
      {indeterminate ? (
        <span className="h-0.5 w-2 rounded bg-white" />
      ) : (
        checked && <Check className="size-3" strokeWidth={3} />
      )}
    </button>
  )
}

export function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative h-5 w-9 shrink-0 rounded-full transition-colors',
        checked ? 'bg-brand-600' : 'bg-ink-300/70',
      )}
    >
      <span
        className={cx(
          'absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform',
          checked && 'translate-x-4',
        )}
      />
    </button>
  )
}

/* ---------------- Segmented ---------------- */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  size = 'md',
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode; count?: number; icon?: ReactNode }[]
  size?: 'sm' | 'md'
}) {
  return (
    <div role="tablist" className="inline-flex items-center gap-0.5 rounded-[11px] bg-ink-900/[0.045] p-[3px]">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-lg font-medium whitespace-nowrap transition-all [&_svg]:size-3.5',
              size === 'md' ? 'h-[30px] px-3 text-[13px]' : 'h-6 px-2 text-xs',
              active ? 'bg-white text-ink-900 shadow-[0_1px_3px_rgb(15_18_34/0.12)]' : 'text-ink-500 hover:text-ink-900',
            )}
          >
            {o.icon}
            {o.label}
            {o.count !== undefined && (
              <span
                className={cx(
                  'min-w-4 rounded px-1 text-[11px] tabular-nums',
                  active ? 'bg-brand-50 text-brand-700' : 'text-ink-400',
                )}
              >
                {o.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ---------------- Card ---------------- */
export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('rounded-panel bg-white shadow-card', className)}>{children}</div>
}

/* ---------------- Popover menu ---------------- */
export type MenuItem =
  | { label: string; icon?: ReactNode; onClick: () => void; danger?: boolean; hint?: string; disabled?: boolean }
  | 'divider'

export function Menu({
  trigger,
  items,
  align = 'right',
}: {
  trigger: (open: boolean, toggle: () => void) => ReactNode
  items: MenuItem[]
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', h)
      document.removeEventListener('keydown', k)
    }
  }, [open])
  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      {trigger(open, () => setOpen((o) => !o))}
      {open && (
        <div
          role="menu"
          className={cx(
            'absolute z-40 mt-1.5 min-w-44 animate-pop-in rounded-xl bg-white p-1 shadow-pop',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((it, i) =>
            it === 'divider' ? (
              <div key={i} className="my-1 h-px bg-line-soft" />
            ) : (
              <button
                key={i}
                role="menuitem"
                disabled={it.disabled}
                onClick={() => {
                  setOpen(false)
                  it.onClick()
                }}
                className={cx(
                  'flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-colors disabled:opacity-40 [&_svg]:size-4',
                  it.danger
                    ? 'text-rose-600 hover:bg-rose-50'
                    : 'text-ink-700 hover:bg-ink-900/[0.04] [&_svg]:text-ink-400',
                )}
              >
                {it.icon}
                <span className="flex-1">{it.label}</span>
                {it.hint && <span className="text-[11px] text-ink-300">{it.hint}</span>}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  )
}

/* ---------------- Overlay: Modal & Drawer ---------------- */
function useEsc(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [open, onClose])
}

export function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  width = 'max-w-xl',
  footer,
  children,
  bare,
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  width?: string
  footer?: ReactNode
  children: ReactNode
  bare?: boolean
}) {
  useEsc(open, onClose)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 animate-fade-in bg-ink-900/30 backdrop-blur-[3px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cx(
          'relative flex max-h-[min(860px,calc(100vh-48px))] w-full animate-pop-in flex-col overflow-hidden rounded-panel bg-white shadow-pop',
          width,
        )}
      >
        {bare ? (
          children
        ) : (
          <>
            <header className="flex items-start gap-3 px-6 pt-5 pb-4">
              {icon && (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-ctl bg-brand-50 text-brand-600 [&_svg]:size-[18px]">
                  {icon}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-ink-900">{title}</h2>
                {description && <p className="mt-0.5 text-[13px] text-ink-500">{description}</p>}
              </div>
              <IconButton label="关闭" onClick={onClose} className="-mt-1 -mr-2">
                <X />
              </IconButton>
            </header>
            <div className="scroll-thin flex-1 overflow-y-auto px-6 pb-6">{children}</div>
            {footer && (
              <footer className="flex items-center justify-end gap-2 border-t border-line-soft bg-canvas/60 px-6 py-3.5">
                {footer}
              </footer>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export function Drawer({
  open,
  onClose,
  width = 'max-w-[560px]',
  children,
}: {
  open: boolean
  onClose: () => void
  width?: string
  children: ReactNode
}) {
  useEsc(open, onClose)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 animate-fade-in bg-ink-900/20 backdrop-blur-[2px]" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        className={cx(
          'relative m-2 flex w-full animate-slide-in flex-col overflow-hidden rounded-panel bg-white shadow-pop',
          width,
        )}
      >
        {children}
      </aside>
    </div>
  )
}

/* ---------------- Empty state ---------------- */
export function Empty({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="relative mb-4">
        <div className="absolute inset-0 -m-3 rounded-full bg-brand-50/70" />
        <div className="relative flex size-12 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-card [&_svg]:size-5">
          {icon}
        </div>
      </div>
      <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-ink-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* ---------------- Avatar ---------------- */
const avatarColors = ['bg-sky-100 text-sky-700', 'bg-violet-100 text-violet-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700', 'bg-brand-100 text-brand-700']
export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md'; className?: string }) {
  const c = avatarColors[name.charCodeAt(0) % avatarColors.length]
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-medium',
        size === 'sm' ? 'size-6 text-[11px]' : 'size-8 text-[13px]',
        c,
        className,
      )}
    >
      {name.slice(0, 1)}
    </span>
  )
}

/* ---------------- Toast ---------------- */
type Toast = { id: number; title: string; desc?: string; tone: 'success' | 'info' | 'danger'; undo?: () => void }
const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([])
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random()
    setList((l) => [...l.slice(-2), { ...t, id }])
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 4200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 flex-col items-center gap-2">
        {list.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex min-w-72 animate-rise-in items-center gap-3 rounded-2xl bg-ink-900 py-2.5 pr-2.5 pl-3.5 text-white shadow-pop"
          >
            {t.tone === 'success' && <CheckCircle2 className="size-4 text-emerald-400" />}
            {t.tone === 'info' && <Info className="size-4 text-brand-300" />}
            {t.tone === 'danger' && <TriangleAlert className="size-4 text-rose-400" />}
            <div className="flex-1">
              <p className="text-[13px] font-medium">{t.title}</p>
              {t.desc && <p className="text-xs text-white/60">{t.desc}</p>}
            </div>
            {t.undo && (
              <button
                onClick={() => {
                  t.undo?.()
                  setList((l) => l.filter((x) => x.id !== t.id))
                }}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-brand-200 hover:bg-white/10"
              >
                撤销
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------------- Page header ---------------- */
export function PageHeader({
  title,
  description,
  actions,
  meta,
  back,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  meta?: ReactNode
  back?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {back}
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-ink-900">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-ink-500">{description}</p>}
        {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ---------------- Bulk action bar ---------------- */
export function BulkBar({ count, onClear, children }: { count: number; onClear: () => void; children: ReactNode }) {
  if (!count) return null
  return (
    <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 animate-rise-in items-center gap-1 rounded-2xl bg-ink-900 p-1.5 pl-4 text-white shadow-pop">
      <span className="mr-2 text-[13px]">
        已选 <b className="tabular-nums">{count}</b> 项
      </span>
      <div className="h-5 w-px bg-white/15" />
      <div className="flex items-center gap-0.5 [&_button]:text-white/85 [&_button:hover]:bg-white/10 [&_button:hover]:text-white">
        {children}
      </div>
      <div className="h-5 w-px bg-white/15" />
      <button onClick={onClear} aria-label="取消选择" className="flex size-8 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white">
        <X className="size-4" />
      </button>
    </div>
  )
}

/* ---------------- Callout ---------------- */
export function Callout({
  icon,
  tone = 'brand',
  children,
  action,
  className,
}: {
  icon?: ReactNode
  tone?: 'brand' | 'amber' | 'green'
  children: ReactNode
  action?: ReactNode
  className?: string
}) {
  const t = {
    brand: 'bg-brand-25 text-brand-800 ring-brand-100 [&>svg]:text-brand-500',
    amber: 'bg-amber-50/70 text-amber-900 ring-amber-100 [&>svg]:text-amber-500',
    green: 'bg-emerald-50/70 text-emerald-900 ring-emerald-100 [&>svg]:text-emerald-500',
  }[tone]
  return (
    <div className={cx('flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ring-1 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0', t, className)}>
      {icon ?? <Info />}
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  )
}

/* ---------------- Pagination ---------------- */
export function Pagination({ total, page, size, onPage }: { total: number; page: number; size: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / size))
  return (
    <div className="flex items-center justify-between text-xs text-ink-400">
      <span>
        共 <b className="font-semibold text-ink-700 tabular-nums">{total}</b> 条
      </span>
      <div className="flex items-center gap-1">
        <IconButton label="上一页" disabled={page <= 1} onClick={() => onPage(page - 1)} className="disabled:opacity-30">
          <ChevronLeftIcon />
        </IconButton>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={cx('size-8 rounded-[9px] text-[13px] tabular-nums transition', p === page ? 'bg-ink-900 font-medium text-white' : 'text-ink-500 hover:bg-ink-900/[0.05]')}
          >
            {p}
          </button>
        ))}
        <IconButton label="下一页" disabled={page >= pages} onClick={() => onPage(page + 1)} className="disabled:opacity-30">
          <ChevronRightIcon />
        </IconButton>
      </div>
    </div>
  )
}
