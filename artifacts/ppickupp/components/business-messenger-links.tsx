import { businessPhones } from '@/lib/business-contacts';
import { Icon } from './icons';
import styles from './business-messenger-links.module.css';

export function BusinessMessengerLinks({ className, accent = false, dark = false }: { className?: string; accent?: boolean; dark?: boolean }) {
  return (
    <div className={className}>
      {businessPhones.map(({ name, href, whatsapp, telegram, max }) => {
        const links = [
          { label: 'MAX', href: max },
          { label: 'WhatsApp', href: whatsapp },
          { label: 'Telegram', href: 'https://t.me/' + telegram },
        ];

        return (
          <div key={href} className={`min-w-0 rounded-card border p-4 text-left sm:p-5 ${dark ? 'border-white/15 bg-ink-900 text-white' : 'border-line bg-elevated text-app'}`}>
            <h3 className="font-display text-lg font-bold">{name}</h3>
            <div className="mt-3 flex flex-wrap gap-3">
              {links.map(({ label, href: messengerHref }) => (
                <a
                  key={label}
                  href={messengerHref}
                  aria-label={label + ' · ' + name}
                  className={'btn flex-1 !gap-1.5 !px-2.5 !py-2 !text-xs ' + (accent ? 'btn-accent ' + styles.animated : 'btn-outline')}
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
