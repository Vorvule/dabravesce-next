import { Pressable, StyleProp, TextStyle } from 'react-native';

import appSources from '@/assets/albums/app.sources.js';
import AlbumList from '@/applets/menu/album.list';
import MenuFooter from './menu.footer';
import ThemedLink from '@/components/themed/themed.link';
import ThemedText from '@/components/themed/themed.text';
import ThemedView from '@/components/themed/themed.view';

import useDailyGospelUrl from '@/hooks/use.daily.gospel.url';

export default function MenuContent({ onSearch }: { onSearch: () => void }) {
  const style = { textAlign: 'center', paddingTop: 14 } as StyleProp<TextStyle>;

  return (
    <>
      <AlbumList albums={appSources} />

      <ThemedView style={{ paddingTop: 26 }}>
        <ThemedLink
          style={style}
          type="heading"
          href={useDailyGospelUrl()}
          text="Евангелле дня"
        />
        <ThemedLink
          style={style}
          type="heading"
          href="/saints"
          text="Звод імёнаў Святых"
        />
        <Pressable onPress={onSearch}>
          <ThemedText type="heading" style={style}>Пошук па змесце</ThemedText>
        </Pressable>
      </ThemedView>

      <MenuFooter />
    </>
  );
}
