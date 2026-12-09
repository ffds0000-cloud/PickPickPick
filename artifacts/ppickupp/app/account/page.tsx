import type { Metadata } from 'next';
import { PremiumHero } from '@/components/premium-hero';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { getLeads, getOrders } from '@/lib/db';
import { AccountDashboard } from '@/components/account-dashboard';

export const metadata: Metadata = {
  title: 'Личный кабинет',
  robots: { index: false, follow: false },
  description: 'Заявки, заказы и избранное.',
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const [leads, orders] = await Promise.all([
    getLeads(user.id),
    getOrders(user.id),
  ]);

  return (
    <>
      <PremiumHero scene="contact">
        <div className="container-app py-10">
          <p className="section-label">Личный кабинет</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            {user.name}
          </h1>
          <p className="mt-1.5 text-sm text-muted">{user.email}</p>
        </div>
      </PremiumHero>

      <div className="container-app py-10">
        <AccountDashboard initialLeads={leads} initialOrders={orders} />
      </div>
    </>
  );
}
