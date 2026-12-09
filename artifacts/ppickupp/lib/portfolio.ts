import works from './portfolio-works.json';

export const portfolioWorks = works;
export type PortfolioWork = typeof works[number];

export function workPath(work: PortfolioWork) {
  return '/portfolio/' + work.slug;
}
