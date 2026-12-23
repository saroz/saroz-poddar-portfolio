import Link from 'next/link';
import type { MouseEventHandler, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

// One button for the whole site, built from Tailwind utilities only.
// The site's original shape (6px corners, 36/52px tall) with a light-weight label and an optional
// trailing arrow that nudges in its direction on hover. Colours are solid (no gradients).
// data-pinch opts every button into the pointer pinch (PinchBorders), which also bends filled
// buttons, not just outlined ones.

// Call-to-action buttons come in two fills only, dark and red, and neither changes colour, background
// or border on hover: the pinch is their only hover effect. The dark one is dark in both themes.
// outline and ghost are for controls that are not calls to action (game controls, back links).
type Variant = 'dark' | 'red' | 'outline' | 'ghost';
type Tone = 'default' | 'onRed';
type Size = 'sm' | 'lg';

type Props = {
  /** Left out for a button that shows only its `lead` icon; `title` then names it. */
  children?: ReactNode;
  href?: string;
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  type?: 'button' | 'submit';
  /** Buttons only (not links). Dims the button and blocks clicks. */
  disabled?: boolean;
  variant?: Variant;
  /** onRed: for buttons placed on the signature red surface. */
  tone?: Tone;
  size?: Size;
  /** Trailing arrow that nudges on hover. */
  arrow?: 'arrow-right' | 'arrow-down' | 'arrow-up-right';
  /** Leading plain icon (e.g. a back arrow or a logo). */
  lead?: IconName;
  /** Tooltip. On a button that shows only an icon it is also the button's name for screen readers. */
  title?: string;
  className?: string;
};

const base =
  'group/btn inline-flex items-center justify-center rounded-[6px] border font-light tracking-[-0.005em] whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-px';

const sizes: Record<Size, { box: string; icon: number }> = {
  sm: { box: 'h-9 gap-1.5 px-3.5 text-[14px]', icon: 14 },
  lg: { box: 'h-13 gap-2.5 px-[22px] text-[16px]', icon: 18 },
};

const looks: Record<Tone, Record<Variant, { btn: string }>> = {
  default: {
    dark: {
      btn: 'border-ink bg-ink text-bg focus-visible:outline-accent dark:border-dock-edge dark:bg-dock dark:text-dock-text',
    },
    red: {
      btn: 'border-red-hi bg-red-hi text-on-red focus-visible:outline-accent',
    },
    outline: {
      btn: 'border-line-strong bg-surface text-ink hover:border-ink focus-visible:outline-accent',
    },
    ghost: {
      btn: 'border-transparent bg-transparent text-muted hover:bg-subtle hover:text-ink focus-visible:outline-accent',
    },
  },
  onRed: {
    dark: {
      btn: 'border-night bg-night text-white focus-visible:outline-white',
    },
    // Red on red would vanish, so on the red surface red is the same as dark.
    red: {
      btn: 'border-night bg-night text-white focus-visible:outline-white',
    },
    outline: {
      btn: 'border-on-red/45 bg-transparent text-on-red hover:border-on-red focus-visible:outline-on-red',
    },
    ghost: {
      btn: 'border-transparent bg-transparent text-on-red hover:border-on-red focus-visible:outline-on-red',
    },
  },
};

// How far the arrow nudges on hover, in the direction it points.
const nudge: Record<NonNullable<Props['arrow']>, string> = {
  'arrow-right': 'group-hover/btn:translate-x-[3px]',
  'arrow-down': 'group-hover/btn:translate-y-[3px]',
  'arrow-up-right': 'group-hover/btn:translate-x-[2px] group-hover/btn:-translate-y-[2px]',
};

export function Button({
  children,
  href,
  external,
  onClick,
  type = 'button',
  disabled,
  variant = 'dark',
  tone = 'default',
  size = 'lg',
  arrow,
  lead,
  title,
  className = '',
}: Props) {
  const s = sizes[size];
  const look = looks[tone][variant];
  const classes = `${base} ${s.box} ${look.btn} ${className}`;

  const name = children == null ? title : undefined;

  const content = (
    <>
      {lead ? <Icon name={lead} size={s.icon} /> : null}
      {children != null ? <span>{children}</span> : null}
      {arrow ? <Icon name={arrow} size={s.icon} className={`flex-none transition-transform duration-200 ${nudge[arrow]}`} /> : null}
    </>
  );

  if (!href) {
    return (
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        title={title}
        aria-label={name}
        data-pinch=""
        className={`${classes} disabled:pointer-events-none disabled:opacity-45`}
      >
        {content}
      </button>
    );
  }
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} title={title} aria-label={name} data-pinch="" className={classes}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} onClick={onClick} title={title} aria-label={name} data-pinch="" className={classes}>
      {content}
    </Link>
  );
}
