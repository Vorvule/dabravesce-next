import { easterProvider } from '@/applets/calendar/logic/easter.provider';
import { calendarEaster } from '@/applets/calendar/model/calendar.easter';
import { calendarDates } from '@/applets/calendar/model/calendar.dates';
import { FEAST_SOURCES } from '@/applets/calendar/data/feast.sources';
import { Calendar, ImmovableEvent, MovableEvent } from '@/applets/calendar/types/calendar.types';

class CalendarFeasts {
  getGreatMovableFeasts(year: number): Calendar {
    const easter: Date = easterProvider.getOrthodoxEaster(year);
    const events: Calendar = {};

    FEAST_SOURCES.GREAT_12_MOVABLE_FEASTS.forEach(({ offset, event }: MovableEvent) => {
      const easterDate = new Date(easter);

      easterDate.setUTCDate(easterDate.getUTCDate() + offset);
      const isoDate = calendarDates.getISODate(easterDate);

      events[isoDate] = { ...event, feastType: 'GreatTwelve' };
    });

    return events;
  }

  getGreatImmovableFeasts(year: number): Calendar {
    const events: Calendar = {};

    FEAST_SOURCES.GREAT_12_IMMOVABLE_FEASTS.forEach(({ date, event }: ImmovableEvent) => {
      const feastDate = Date.UTC(year, date.month - 1, date.day);
      const isoDate = calendarDates.getISODate(new Date(feastDate));

      events[isoDate] = { ...event, feastType: 'GreatTwelve' };
    });

    return events;
  }

  getGreatFeasts(year: number): Calendar {
    const events: Calendar = {};

    FEAST_SOURCES.GREAT_FEASTS.forEach(({ date, event }: ImmovableEvent) => {
      const feastDate = new Date(Date.UTC(year, date.month - 1, date.day));
      const isoDate = calendarDates.getISODate(feastDate);

      events[isoDate] = { ...event, feastType: 'Great' };
    });

    return events;
  }

  getSundayAfterFeasts(year: number): Calendar {
    const events: Calendar = {};

    FEAST_SOURCES.SUNDAY_AFTER_FEASTS.forEach(({ date, event }: ImmovableEvent) => {
      const feastDate = new Date(Date.UTC(year, date.month - 1, date.day));
      const daysToSunday = (7 - feastDate.getUTCDay()) % 7;

      feastDate.setUTCDate(feastDate.getUTCDate() + daysToSunday);
      const isoDate = calendarDates.getISODate(feastDate);

      events[isoDate] = { ...events[isoDate], ...event };
    });

    return events;
  }

  getYule(year: number): Calendar {
    const events: Calendar = {};
    const christmasDate: Date = new Date(Date.UTC(year, 0, 7));

    /** Ад Каляд да Вадохрышча */
    for (let i = 1; i < 12; i++) {
      const isoDate: string = calendarDates.calculateISODate(christmasDate, i);

      events[isoDate] = {
        feastName: 'Калядныя святкі (Святыя вечары)',
        feastType: 'None',
        fastKind: 'None',
        fastLevel: 'None',
      };
    }

    return events;
  }

  getFeastsCalendar(year: number): Calendar {
    const events: Calendar = {
      ...this.getYule(year),
      ...this.getGreatFeasts(year),
      ...this.getGreatImmovableFeasts(year),
      ...this.getGreatMovableFeasts(year),
      ...calendarEaster.getEasterFeasts(year),
    };

    const sundayAfterFeasts = this.getSundayAfterFeasts(year);

    for (const [isoDate, event] of Object.entries(sundayAfterFeasts)) {
      events[isoDate] = { ...events[isoDate], ...event };
    }

    return events;
  }
}

export const calendarFeasts = new CalendarFeasts();
