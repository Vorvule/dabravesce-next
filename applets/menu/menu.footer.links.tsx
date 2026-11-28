import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useThemeColor } from '@/hooks/use.theme.color';
import ThemedText from '@/components/themed/themed.text';
import { ExternalLink } from '@/components/external.link';

const PLAY_MARKET_URL = 'https://play.google.com/store/apps/details?id=by.dabravesce';

export default function MenuFooterLinks() {
  const linkColor = useThemeColor({}, 'link');
  const iconColor = useThemeColor({}, 'primary');

  return (
    <View style={styles.links}>
      <ExternalLink asChild href="https://www.youtube.com/@Dabravesce">
        <Pressable style={styles.button}>
          <Ionicons name="logo-youtube" size={28} color={iconColor} />
          <ThemedText type="link" style={{ color: linkColor }}>УТ-канал</ThemedText>
        </Pressable>
      </ExternalLink>

      <Link href="/donation" asChild>
        <Pressable style={styles.button}>
          <FontAwesome5 name="heartbeat" size={28} color={iconColor} />
          <ThemedText type="link" style={{ color: linkColor }}>Ахвяраванне</ThemedText>
        </Pressable>
      </Link>

      {Platform.OS === 'android' ? (
        <ExternalLink asChild href="https://dabravesce.by">
          <Pressable style={styles.button}>
            <Ionicons name="link" size={28} color={iconColor} />
            <ThemedText type="link" style={{ color: linkColor }}>Веб-сайт</ThemedText>
          </Pressable>
        </ExternalLink>
      ) : (
        <ExternalLink asChild href={PLAY_MARKET_URL}>
          <Pressable style={styles.button}>
            <FontAwesome5 name="google-play" size={28} color={iconColor} />
            <ThemedText type="link" style={{ color: linkColor }}>Дачыненне</ThemedText>
          </Pressable>
        </ExternalLink>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  links: {
    alignItems: 'center',
    gap: 14,
    marginTop: 14,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
