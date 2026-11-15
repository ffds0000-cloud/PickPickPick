export const premiumScenes = {
  contact: {
    desktop: '/images/contact-pickup-atelier.webp',
    mobile: '/images/contact-pickup-atelier-mobile.webp',
  },
  expedition: {
    desktop: '/images/premium/expedition.webp',
    mobile: '/images/premium/expedition-mobile.webp',
  },
  installation: {
    desktop: '/images/premium/installation.webp',
    mobile: '/images/premium/installation-mobile.webp',
  },
  wheels: {
    desktop: '/images/premium/wheels.webp',
    mobile: '/images/premium/wheels-mobile.webp',
  },
  service: {
    desktop: '/images/premium/service.webp',
    mobile: '/images/premium/service-mobile.webp',
  },
  fleet: {
    desktop: '/images/premium/fleet.webp',
    mobile: '/images/premium/fleet-mobile.webp',
  },
  front: {
    desktop: '/images/premium/front.webp',
    mobile: '/images/premium/front-mobile.webp',
  },
} as const;

export type PremiumScene = keyof typeof premiumScenes;

export function categoryHeroScene(category: string): PremiumScene {
  const scenes: Record<string, PremiumScene> = {
    rollety: 'installation',
    kryshki: 'installation',
    kungi: 'fleet',
    dugi: 'expedition',
    diski: 'wheels',
    vkladysh: 'installation',
    tyuning: 'front',
    ekspediciya: 'expedition',
    oborudovanie: 'service',
  };
  return scenes[category] ?? 'front';
}
