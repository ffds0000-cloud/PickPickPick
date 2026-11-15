/* Индивидуальная векторная графика проекта: пикап в профиль,
   синька-чертёж и «стальные» текстуры. Ничего не скопировано с исходного
   сайта — нарисовано с нуля под тему внедорожного оснащения. */

/** Пикап в профиль, technical blueprint style */
export function PickupBlueprint({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 170"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {/* кузов */}
      <path d="M26 108h372" />
      <path d="M30 108V88c0-3 2-5 5-5h96l30-32c4-4 9-6 14-6h84c9 0 17 3 23 10l24 28h50c6 0 10 5 10 11v14" />
      {/* борта */}
      <path d="M30 88h30v20M60 108l4-24M366 108l-6-24M360 108l6-24" />
      {/* окна */}
      <path d="M172 47v30h122" />
      <path d="M172 47l-30 30M184 77h-18M294 77h-14" />
      {/* колёса */}
      <circle cx="98" cy="108" r="27" />
      <circle cx="98" cy="108" r="11" />
      <path d="M98 81v8M98 127v8M71 108h8M117 108h8M79 89l6 6M117 89l-6 6M79 127l6-6M117 127l-6-6" />
      <circle cx="330" cy="108" r="27" />
      <circle cx="330" cy="108" r="11" />
      <path d="M330 81v8M330 127v8M303 108h8M349 108h8M311 89l6 6M349 89l-6 6M311 127l6-6M349 127l-6-6" />
      {/* роллета в кузове */}
      <path d="M124 88h66" />
      <path d="M124 88v-4M190 88v-4M124 84h66" />
      {/* размерные линии */}
      <path d="M30 140v10M390 140v10M30 146h360" />
      <path d="M30 141l5 5M30 146l5-5M390 141l-5 5M390 146l-5-5" />
      <path d="M206 140v14M228 140v14M206 148h22" />
      {/* оси */}
      <path d="M98 117v22M330 117v22" strokeDasharray="3 4" />
    </svg>
  );
}

/** Профиль кузова: роллета / крышка / кунг — схематично */
export function BedSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 110"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 88h164" />
      <path d="M24 88V62c0-3 2-5 5-5h142c3 0 5 2 5 5v26" />
      <path d="M34 57h132" />
      {/* рёбра */}
      <path d="M52 57v31M84 57v31M116 57v31M148 57v31" />
      {/* роллета в сборе */}
      <path d="M24 62h152v-9H24z" />
      <path d="M40 53v-6M160 53v-6" />
    </svg>
  );
}

/** Гусеничный протектор — текстура для фонов */
export function TreadPattern({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M0 20h120M0 50h120M0 80h120M0 110h120" />
      <path d="M20 0v20M60 0v20M100 0v20M40 20v30M80 20v30M0 50v30M120 50v30M40 80v30M80 80v30M20 110v10M60 110v10M100 110v10" />
    </svg>
  );
}

/** Контур леса — мотив тайги */
export function TaigaRidge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 90"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M0 90 40 44l26 30 34-52 30 44 26-26 40 50 34-38 28 26 40-56 36 48 40-24 56 44v0H0Z" />
      <path d="M0 90h480" />
    </svg>
  );
}

/** Иконка-«печать» категории: шестиугольник с буквой */
export function StampIcon({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <span className={className}>
      <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" aria-hidden>
        <path
          d="M24 3 42 13v22L24 45 6 35V13L24 3Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M24 8.5 37.5 16v16L24 39.5 10.5 32V16L24 8.5Z"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="3 3"
          opacity="0.55"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
