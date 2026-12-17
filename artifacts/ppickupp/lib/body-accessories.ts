import accessoryIds from './mbm-body-accessories.json';
import { productsById } from './products';

export const bodyAccessoriesPath = '/catalog/aksessuary-kuzova';
export const bodyAccessoriesTitle = 'Аксессуары для кузова';

export const bodyAccessoryProducts = accessoryIds.map(id => productsById[id]).filter(Boolean);
