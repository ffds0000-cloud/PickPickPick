import Image from 'next/image';
import Link from 'next/link';
import { Icon } from './icons';
import { articlePath, type Article } from '@/lib/articles';

export function ArticleCard({ article, compact = false, dark = false }: { article: Article; compact?: boolean; dark?: boolean }) {
  const Title = compact ? 'h3' : 'h2';
  const accent = dark ? 'text-[#efcee3]' : 'text-accent';
  return (
    <Link
      href={articlePath(article)}
      className={`group flex min-w-0 flex-col overflow-hidden rounded-card border shadow-card transition-shadow hover:shadow-lift ${dark ? 'border-white/15 bg-ink-900 text-white' : 'border-line bg-elevated'}`}
    >
      <div className="relative aspect-[2/1] border-b border-line bg-white">
        <Image src={article.image} alt="" fill sizes={compact ? '(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw' : '(min-width: 640px) 50vw, 100vw'} className="object-contain p-3" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <Title className={`font-display text-base font-bold ${dark ? 'group-hover:text-[#efcee3]' : 'group-hover:text-accent'}`}>{article.title}</Title>
        {!compact && <p className={`mt-2 text-sm ${dark ? 'text-ink-300' : 'text-muted'}`}>{article.description}</p>}
        <span className={`mt-auto flex items-center gap-2 pt-4 text-sm font-semibold ${accent}`}>
          Читать статью <Icon.Arrow className="size-4 shrink-0" />
        </span>
      </div>
    </Link>
  );
}
