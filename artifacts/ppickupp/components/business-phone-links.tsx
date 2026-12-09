import { businessPhones } from '@/lib/business-contacts';
import { Icon } from './icons';

export function BusinessPhoneLinks({ className }: { className: string }) {
  return businessPhones.map(({ name, number, href }) => (
    <a key={href} href={href} className={className}>
      <Icon.Phone className="h-4 w-4 shrink-0" />
      {name} · {number}
    </a>
  ));
}
