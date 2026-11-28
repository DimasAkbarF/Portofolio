import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_PORTFOLIO_DATA,
  fetchPortfolioData,
  type PortfolioPayload,
} from '@/lib/portfolio-api';

/**
 * Provides SSR-safe portfolio data: renders immediately with static defaults
 * (zero hydration mismatch & instant SSG markup), then hydrates live rows from
 * Supabase when configured.
 */
export function usePortfolioData() {
  const [data, setData] = useState<PortfolioPayload>(DEFAULT_PORTFOLIO_DATA);
  const [loading, setLoading] = useState(false);
  const [fromDatabase, setFromDatabase] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPortfolioData();
      setData(res.data);
      setFromDatabase(res.fromDatabase);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchPortfolioData().then((res) => {
      if (!active) return;
      setData(res.data);
      setFromDatabase(res.fromDatabase);
    });
    return () => {
      active = false;
    };
  }, []);

  return { data, loading, fromDatabase, refresh };
}
