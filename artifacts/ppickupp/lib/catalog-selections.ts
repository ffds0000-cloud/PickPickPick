import { catalogVehicles, getCatalogCategoryProducts, products } from './products';
import { categoryMap } from './catalog-meta';

type Selection = {
  slug: string;
  title: string;
  category?: string;
  vehicles: string[];
  description: string;
};

const selections: Selection[] = [
  { slug: 'jac-t9', title: 'Тюнинг и оборудование для JAC T9', vehicles: ['JAC T9 2023+'], description: 'Подберите оснащение для пикапа JAC T9: роллеты, кунги, секционные крышки, дуги, бамперы и аксессуары для кузова. Сравните цены и комплектации.' },
  { slug: 'rolleta-jac-t9', title: 'Роллеты на кузов JAC T9', category: 'rollety', vehicles: ['JAC T9 2023+'], description: 'Механические и электрические роллеты для JAC T9 (Джак Т9). Сравните привод, комплектацию и цены. При установке с дугой проверьте её крепления.' },
  { slug: 'kung-jac-t9', title: 'Кунги для JAC T9', category: 'kungi', vehicles: ['JAC T9 2023+'], description: 'Подберите экспедиционный или туристический кунг для пикапа JAC T9 по остеклению, расположению створок и способу доступа в кузов.' },
  { slug: 'kryshka-jac-t9', title: 'Крышки кузова для JAC T9', category: 'kryshki', vehicles: ['JAC T9 2023+'], description: 'Сравните секционные крышки кузова для JAC T9. В карточках есть цены и характеристики, по которым можно проверить размеры и крепления.' },
  { slug: 'duga-jac-t8', title: 'Дуги и каркасы для JAC T8 и T8 Pro', category: 'dugi', vehicles: ['JAC T8 2020+', 'JAC T8 Pro 2020+'], description: 'Сравните дуги и экспедиционные каркасы в кузов JAC T8 и T8 Pro. Проверяйте версию пикапа и совместимость с установленной крышкой или роллетой.' },
  { slug: 'rolleta-changan-hunter-plus', title: 'Роллеты для Changan Hunter Plus', category: 'rollety', vehicles: ['Changan Hunter Plus 2020-2025', 'Changan Hunter Plus 2025+'], description: 'Роллеты на кузов Чанган Хантер Плюс. Сравните варианты привода и проверьте в карточке, для какого года выпуска предназначен комплект.' },
  { slug: 'kung-changan-hunter-plus', title: 'Кунги для Changan Hunter Plus', category: 'kungi', vehicles: ['Changan Hunter Plus 2020-2025', 'Changan Hunter Plus 2025+'], description: 'Кунги на кузов Changan Hunter Plus. Подберите остекление и способ открывания, затем проверьте совместимость с годом выпуска автомобиля.' },
  { slug: 'rolleta-great-wall-poer', title: 'Роллеты для Great Wall Poer', category: 'rollety', vehicles: ['Great Wall Poer 2019-2024', 'Great Wall Poer 2025+'], description: 'Выберите роллету на кузов Great Wall Poer. Сравните механический и электрический привод и проверьте, на какое поколение рассчитан комплект.' },
  { slug: 'kung-great-wall-poer', title: 'Кунги для Great Wall Poer', category: 'kungi', vehicles: ['Great Wall Poer 2019-2024', 'Great Wall Poer 2025+'], description: 'Кунги на кузов Great Wall Poer с подбором по поколению. Сравните остекление, открывание створок и цены в карточках.' },
  { slug: 'toyota-hilux', title: 'Тюнинг и оборудование для Toyota Hilux', vehicles: ['Toyota Hilux 2004-2014', 'Toyota Hilux 2015+'], description: 'Оборудование для тюнинга Тойота Хайлюкс: кунги, роллеты, крышки кузова и дуги. Перед заказом сверяйте поколение и размеры кузова.' },
  { slug: 'kung-toyota-hilux', title: 'Кунги для Toyota Hilux', category: 'kungi', vehicles: ['Toyota Hilux 2004-2014', 'Toyota Hilux 2015+'], description: 'Кунги для пикапа Тойота Хайлюкс. Сравните модели по остеклению и доступу к кузову, затем проверьте поколение автомобиля.' },
  { slug: 'duga-mitsubishi-l200', title: 'Дуги в кузов Mitsubishi L200', category: 'dugi', vehicles: ['Mitsubishi L200 2007-2013', 'Mitsubishi L200 2014', 'Mitsubishi L200 2015-2023', 'Mitsubishi L200 2024+'], description: 'Защитные и экспедиционные дуги для Mitsubishi L200. Сравните варианты крепления для нужного поколения пикапа и установки с крышкой кузова.' },
  { slug: 'sollers-st6', title: 'Оборудование и тюнинг для Sollers ST6', vehicles: ['Sollers ST6 2023+'], description: 'Роллеты, кунги, дуги и другие аксессуары для Соллерс СТ6. Смотрите цены и примеры работ. Возможность установки крышки кузова уточняйте при подборе.' },
  { slug: 'rolleta-ram-1500', title: 'Роллеты для RAM 1500', category: 'rollety', vehicles: ['Dodge 1500'], description: 'Роллеты на кузов RAM 1500. Проверьте длину кузова в карточке. Для автомобиля с RAM BOX откройте отдельную подборку.' },
  { slug: 'rolleta-ram-box', title: 'Роллеты для RAM с RAM BOX', category: 'rollety', vehicles: ['Dodge RAM BOX'], description: 'Роллеты для пикапов RAM с боковыми боксами RAM BOX. Подберите привод и проверьте длину кузова и поколение автомобиля.' },
  { slug: 'rolleta-ford-ranger', title: 'Роллеты для Ford Ranger', category: 'rollety', vehicles: ['Ford Ranger 2007-2011', 'Ford Ranger T6 2012-2021', 'Ford Ranger 2022+', 'Ford Ranger Wildtrak 2022+'], description: 'Роллеты на кузов Ford Ranger, включая версии T6 и Wildtrak. Сравните привод и характеристики, проверьте поколение в карточке.' },
  { slug: 'kung-nissan-navara', title: 'Кунги для Nissan Navara D23 и D40', category: 'kungi', vehicles: ['Nissan Navara D23', 'Nissan Navara D40'], description: 'Кунги для Nissan Navara D23 и D40. Сравните остекление, доступ к грузу и цены. Выбирайте комплект под своё поколение Navara.' },
];

export const catalogSelections = selections.map((selection) => {
  const candidates = selection.category ? getCatalogCategoryProducts(selection.category) : products;
  const items = candidates.filter((product) => selection.vehicles.some((vehicle) => product.compatible.includes(vehicle)));
  return { ...selection, items };
}).filter((selection) => selection.items.length > 0);

export function selectionPath(slug: string) {
  return '/podbor/' + slug;
}

export function selectionFilters(selection: typeof catalogSelections[number]) {
  const path = selection.category ? '/catalog/' + selection.category : '/catalog';
  return catalogVehicles.filter(({ label }) => selection.vehicles.includes(label)).map((vehicle) => ({
    name: vehicle.name,
    href: path + '?' + new URLSearchParams({ vehicle: vehicle.label }),
  }));
}

export function selectionCategories(selection: typeof catalogSelections[number]) {
  return [...new Set(selection.items.map((item) => item.category))].map((slug) => categoryMap[slug]);
}
