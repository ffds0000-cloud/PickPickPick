import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import Link from 'next/link';
import { Icon } from '@/components/icons';

export const metadata = pageMetadata('/blog', {
  title: "Подбор оборудования и подготовка пикапа — блог",
  description: "Статьи о выборе оборудования для кузова, подготовке пикапа и оснащении для поездок и экспедиций.",
});

const posts = [
  {
    slug: 'kak-vybrat-rollety',
    title: 'Как выбрать роллеты: электро, механика и их ресурс',
    excerpt:
      'Разбираем типы приводов, грузоподъёмность и подводимость под климат. Когда механика лучше электро, а когда наоборот.',
    tag: 'Оборудование',
    date: '12 ноября',
    read: '7 мин',
  },
  {
    slug: 'podgotovka-k-ekspedicii',
    title: 'Подготовка пикапа к экспедиции: чек-лист из 24 пунктов',
    excerpt:
      'Что проверить перед выездом: нагрузка, крепёж, запас топлива, связь и кузов. Проверенный список на две страницы.',
    tag: 'Экспедиции',
    date: '28 октября',
    read: '12 мин',
  },
  {
    slug: 'shumoizolyaciya-svoimi',
    title: 'Шумоизоляция кузова: что реально работает',
    excerpt:
      'Какие слои дают эффект, а какие — только тратят деньги. Разбираем на реальном пикапе с замерами до и после.',
    tag: 'Услуги',
    date: '14 октября',
    read: '9 мин',
  },
  {
    slug: 'vkladysh-ili-nastil',
    title: 'Вкладыш или настил: что выбрать под задачи',
    excerpt:
      'Сравниваем алюминиевые вкладыши с ящиками, резиновые настилы и комбинированные решения под разные сценарии.',
    tag: 'Кузов',
    date: '30 сентября',
    read: '6 мин',
  },
  {
    slug: 'zima-na-pickape',
    title: 'Эксплуатация в мороз: на что влияет материал роллеты',
    excerpt:
      'Алюминий, композит и сталь при минусовых температурах. Что смазывать, что менять перед зимой.',
    tag: 'Эксплуатация',
    date: '18 сентября',
    read: '8 мин',
  },
  {
    slug: 'kak-prinimat-garantiyu',
    title: 'Гарантия без споров: как оформить документы правильно',
    excerpt:
      'Что должно быть в акте, какие документы хранить и что делать, если обнаружили производственный дефект.',
    tag: 'Документы',
    date: '5 сентября',
    read: '5 мин',
  },
];

export default function BlogPage() {
  return (
    <>
      <PremiumHero scene="wheels">
        <div className="container-app py-12">
          <p className="section-label">Блог</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Разбираемся в деталях
          </h1>
        </div>
      </PremiumHero>

      <div className="container-app py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <article
              key={p.slug}
              className="group flex flex-col rounded-card border border-line bg-elevated shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="relative aspect-[16/9] border-b border-line bg-sunken">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Icon.Car className="h-12 w-12 text-steel/40 transition-transform group-hover:scale-110" />
                </div>
                <span className="absolute top-3 left-3 rounded-md bg-accent px-2 py-0.5 text-[10px] font-bold tracking-wide text-accent-fg uppercase">
                  {p.tag}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-[11px] text-subtle">
                  <span>{p.date}</span>
                  <span>·</span>
                  <span>{p.read}</span>
                </div>
                <h2 className="mt-2 text-sm leading-snug font-semibold transition-colors group-hover:text-accent">
                  <Link href="/blog">{p.title}</Link>
                </h2>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">
                  {p.excerpt}
                </p>
                <Link
                  href="/blog"
                  className="btn btn-ghost mt-3 !px-0 !text-xs"
                >
                  Читать
                  <Icon.Arrow className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
