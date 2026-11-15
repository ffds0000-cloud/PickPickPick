'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type AccountUser = {
  id: string;
  email: string;
  name: string;
};

type AccountContext = {
  user: AccountUser | null;
  ready: boolean;
  wishlist: string[];
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isWishlisted: (productId: string) => boolean;
  refreshWishlist: () => Promise<void>;
};

const AccountContext = createContext<AccountContext | null>(null);

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch('/api/wishlist');
      if (!res.ok) return;
      const data = (await res.json()) as { items?: Array<{ productId: string }> };
      setWishlist((data.items ?? []).map((i) => i.productId));
    } catch {
      /* не авторизован или сеть недоступна */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch('/api/account');
        if (res.ok) {
          const data = (await res.json()) as { user?: AccountUser | null };
          if (!cancelled && data.user) {
            setUser(data.user);
            await refreshWishlist();
          }
        }
      } catch {
        /* гость */
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [refreshWishlist]);

  const value = useMemo<AccountContext>(
    () => ({
      user,
      ready,
      wishlist,
      login: async (email, password) => {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json()) as { user?: AccountUser; error?: string };
        if (!res.ok || !data.user) {
          throw new Error(data.error ?? 'Не удалось войти');
        }
        setUser(data.user);
        await refreshWishlist();
      },
      register: async (name, email, password) => {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const data = (await res.json()) as { user?: AccountUser; error?: string };
        if (!res.ok || !data.user) {
          throw new Error(data.error ?? 'Не удалось зарегистрироваться');
        }
        setUser(data.user);
      },
      logout: async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        setUser(null);
        setWishlist([]);
      },
      toggleWishlist: async (productId) => {
        const res = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId }),
        });
        const data = (await res.json()) as { inWishlist?: boolean };
        if (!res.ok) return false;
        await refreshWishlist();
        return data.inWishlist ?? false;
      },
      isWishlisted: (productId) => wishlist.includes(productId),
      refreshWishlist,
    }),
    [user, ready, wishlist, refreshWishlist],
  );

  return (
    <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
  );
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used within AccountProvider');
  return ctx;
}
