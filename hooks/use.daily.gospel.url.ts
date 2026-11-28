import { useContext } from 'react';
import type { Href } from 'expo-router';

import { GlobalContext } from '@/contexts/global.context';
import Page from '@/services/page';

export default function useDailyGospelUrl(): Href {
  const { dailyKeychain } = useContext(GlobalContext);
  return Page.getUrl(dailyKeychain) as Href;
}
