import React from 'react';

import { calendarOutput } from '@/applets/calendar/model/calendar.output';
import ThemedText from '@/components/themed/themed.text';
import Styles from '@/constants/styles/common.styles';
import ThemedView from '@/components/themed/themed.view';

export default function CalendarDay({ event }: any) {
  const style = Styles.centered;

  const feastNameColor = event?.feastType === 'Easter' ? 'crimson' : 'orangered';
  const feastNameStyle = feastNameColor ? { ...style, color: feastNameColor } : style;

  const fastKindText = calendarOutput.getFastNameText(event?.fastKind);
  const fastLevelText = calendarOutput.getFastTypeText(event?.fastLevel);

  return (
    <ThemedView style={Styles.padded}>
      {event?.feastName &&
        <ThemedText type="header" style={feastNameStyle}>{event.feastName}</ThemedText>}

      <ThemedView style={Styles.padded}>
        <ThemedText type="heading" style={style}>{fastKindText}</ThemedText>
        <ThemedText type="heading" style={style}>{fastLevelText}</ThemedText>
      </ThemedView>
    </ThemedView>
  );
}
