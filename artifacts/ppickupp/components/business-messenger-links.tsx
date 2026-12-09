import { businessPhones } from '@/lib/business-contacts';
import { Icon } from './icons';

export function BusinessMessengerLinks({ className, accent = false }: { className?: string; accent?: boolean }) {
  return (
    <div className={className}>
      {businessPhones.map(({ name, href, telegram, max }) => {
        const links = [
          { label: 'MAX', href: max },
          { label: 'WhatsApp', href: 'https://wa.me/' + href.slice('tel:+'.length) },
          { label: 'Telegram', href: 'https://t.me/' + telegram },
        ];

        return (
          <div key={href} className="min-w-0 rounded-card border border-line bg-elevated p-4 text-left text-app sm:p-5">
            <h3 className="font-display text-lg font-bold">{name}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {links.map(({ label, href: messengerHref }) => (
                <a
                  key={label}
                  href={messengerHref}
                  aria-label={label + ' · ' + name}
                  className={'btn flex-1 !gap-1.5 !px-2.5 !py-2 !text-xs ' + (accent ? 'btn-accent' : 'btn-outline')}
                >
                  {label}
                  <Icon.Arrow className={'size-3.5 shrink-0 -rotate-45 ' + (accent ? 'text-accent-fg' : 'text-accent')} />
                </a>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
