import { businessEmail } from '@/lib/business-contacts';
import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';

export const metadata = pageMetadata('/privacy', {
  title: "Политика конфиденциальности",
  description: "Как Pickup King обрабатывает и защищает персональные данные посетителей и покупателей.",
});

export default function PrivacyPage() {
  return (
    <>
      <PremiumHero scene="wheels">
        <div className="container-app py-12">
          <p className="section-label">Документы</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Политика обработки данных
          </h1>
        </div>
      </PremiumHero>

      <div className="container-app max-w-3xl py-12">
        <div className="space-y-4 text-sm leading-relaxed text-muted">
          <p>
            Настоящая Политика описывает, как мы обращаемся с персональными
            данными пользователей сайта. Отправляя заявку через формы на
            сайте, вы соглашаетесь с условиями ниже.
          </p>
          <h2 className="font-display text-lg font-extrabold text-app">
            Какие данные мы собираем
          </h2>
          <p>
            Имя, номер телефона, сведения об автомобиле и текст обращения —
            только то, что вы указали сами. Дополнительно фиксируются обезличенные
            данные о посещении: источник перехода, страницы и устройство.
          </p>
          <h2 className="font-display text-lg font-extrabold text-app">
            Зачем мы их используем
          </h2>
          <p>
            Только для обработки обращения: уточнить совместимость
            оборудования, рассчитать стоимость, согласовать доставку и
            установку. Мы не передаём данные третьим лицам, кроме служб
            доставки и подрядчиков по монтажу — с их стороны действует тот же
            уровень защиты.
          </p>
          <h2 className="font-display text-lg font-extrabold text-app">
            Сколько храним
          </h2>
          <p>
            Данные хранятся не дольше, чем необходимо для целей обработки, но
            не более 3 лет с момента последнего обращения. Вы можете
            потребовать удаления данных, написав на {businessEmail}.
          </p>
          <h2 className="font-display text-lg font-extrabold text-app">
            Cookie
          </h2>
          <p id="cookies">
            Мы используем cookie, чтобы запоминать выбранную тему оформления,
            содержимое корзины и источник перехода. Отключить cookie можно в
            настройках браузера — базовая функциональность сайта при этом
            сохранится.
          </p>
          <p>
            Яндекс Метрика помогает нам подсчитывать посещения, отправки заявок
            и переходы по ссылкам на телефон и мессенджеры. Содержимое полей заявок
            не передаётся в события аналитики.
          </p>
          <h2 className="font-display text-lg font-extrabold text-app">
            Согласие и отзыв
          </h2>
          <p>
            Согласие даётся проставлением отметки в форме. Отозвать его можно
            в любой момент письмом на {businessEmail}.
          </p>
          <p className="pt-4 text-xs text-subtle">
            Редакция от 5 ноября 2026 года.
          </p>
        </div>
      </div>
    </>
  );
}
