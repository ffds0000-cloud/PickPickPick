import { businessPhones } from '@/lib/business-contacts';
import { Icon } from './icons';

export function BusinessPhoneLinks({ className = '' }: { className?: string }) {
  return businessPhones.map(({ name, number, href }) => (
    <a key={href} href={href} className={`btn btn-outline min-w-0 !justify-start !gap-3 !border-line !bg-[linear-gradient(145deg,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_85%)] !px-3 !py-2 hover:!border-accent hover:shadow-lift ${className}`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-fg" aria-hidden="true">
        <Icon.Phone className="size-4" />
      </span>
      <span className="grid min-w-0 gap-0.5 text-left">
        <span className="text-xs font-medium">{name}</span>
        <span className="text-sm font-extrabold tabular-nums">{number}</span>
      </span>
    </a>
  ));
}
