// FILE: src/components/useCompanyNews.ts
//
// THE HEADLINES FOR ONE COMPANY, fetched once and shared.
//
// Lifted out of `TerminalDashboard` on 29 November 2026 when Nihar moved the
// ticker to the Overview: the fetch and the thing that shows it were in the
// same component, so moving one meant moving the other. The request, the
// fallback and the loading state are unchanged.
import { useEffect, useState } from 'react';
import type { NewsItem } from './newsTicker';

export function useCompanyNews(
  ticker: string | undefined,
  name: string | undefined,
  fallback: NewsItem[] = []
): { items: NewsItem[]; loading: boolean } {
  const [live, setLive] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ticker) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLive([]);
    setLoading(true);

    fetch(`/api/news?ticker=${encodeURIComponent(ticker)}&name=${encodeURIComponent(name || '')}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.items) && data.items.length > 0) setLive(data.items);
      })
      .catch(() => {
        // Silent on purpose: the ticker says there is nothing rather than
        // sitting blank, and a failed news request is not a failed page.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ticker, name]);

  return { items: live.length > 0 ? live : fallback, loading };
}

export default useCompanyNews;
