import { ImmovableEvent, MovableEvent } from '@/applets/calendar/types/calendar.types';

class FeastSources {
  #palmSunday = 'Уваход Гасподні ў Іерусалім,\nВербная нядзеля';

  GREAT_12_MOVABLE_FEASTS: MovableEvent[] = [
    { offset: -7, event: { feastName: this.#palmSunday, fastKind: 'Lent', fastLevel: 'Fish' } },
    /** Саракавы дзень па Вялікадні */
    { offset: 39, event: { feastName: 'Узнясенне Гасподняе' } },
    /** Сёмая нядзеля па Вялікадні */
    { offset: 49, event: { feastName: 'Дзень Святой Троіцы,\nПяцідзесятніца' } },
    /** Трэцяя нядзеля па Пяцідзесятніцы */
    { offset: 70, event: { feastName: 'Сабор Беларускіх святых' } },
  ];

  #christTitle = 'Госпада Бога і Спасіцеля нашага Іісуса Хрыста';
  #virginTitle = 'Прасвятой Уладычыцы нашай Багародзіцы і Вечнадзевы Марыі';
  #exaltation = 'Уздзвіжанне пачэснага і жыватворнага Крыжа Гасподняга';

  GREAT_12_IMMOVABLE_FEASTS: ImmovableEvent[] = [
    {
      date: { month: 1, day: 7 },
      event: { feastName: `Ражджаство ${this.#christTitle}` },
    },
    {
      date: { month: 1, day: 19 },
      event: { feastName: 'Святое Богаяўленне,\n' + `Хрышчэнне ${this.#christTitle}` },
    },
    {
      date: { month: 2, day: 15 },
      event: { feastName: `Стрэчанне ${this.#christTitle}` },
    },
    {
      date: { month: 4, day: 7 },
      event: { feastName: 'Благавешчанне', fastKind: 'Lent', fastLevel: 'Oil' },
    },
    {
      date: { month: 8, day: 19 },
      event: { feastName: `Праабражэнне ${this.#christTitle}`, fastLevel: 'Fish' },
    },
    {
      date: { month: 8, day: 28 },
      event: { feastName: `Успенне ${this.#virginTitle}`, fastKind: 'Festal', fastLevel: 'Fish' },
    },
    {
      date: { month: 9, day: 21 },
      event: { feastName: `Нараджэнне ${this.#virginTitle}` },
    },
    {
      date: { month: 9, day: 27 },
      event: { feastName: this.#exaltation, fastKind: 'Festal', fastLevel: 'Ordinary' },
    },
    {
      date: { month: 12, day: 4 },
      event: { feastName: `Увядзенне ў храм ${this.#virginTitle}`, fastKind: 'Christmas', fastLevel: 'Fish' },
    },
  ];

  #baptistTitle = 'Прарока, Прадцечы і Хрысціцеля Гасподняга Іаана';
  #circumcision = 'Абрэзанне Гасподняе.\nСвяціцеля Васілія Вялікага, архіепіскапа Кесарыі Кападакійскай';

  GREAT_FEASTS: ImmovableEvent[] = [
    {
      date: { month: 1, day: 14 },
      event: { feastName: this.#circumcision, fastKind: 'None' },
    },
    {
      date: { month: 7, day: 7 },
      event: { feastName: `Нараджэнне слаўнага ${this.#baptistTitle}` },
    },
    {
      date: { month: 7, day: 12 },
      event: { feastName: 'Слаўных і ўсяхвальных першавярхоўных апосталаў Пятра і Паўла' },
    },
    {
      date: { month: 9, day: 11 },
      event: { feastName: `Усекнавенне галавы ${this.#baptistTitle}`, fastLevel: 'Ordinary' },
    },
    {
      date: { month: 10, day: 14 },
      event: { feastName: 'Пакроў Прасвятой Багародзіцы', fastLevel: 'Fish' },
    },
    {
      date: { month: 12, day: 19 },
      event: { feastName: 'Свяціцеля Мікалая, архіепіскапа Мір Лікійскіх, цудатворца' },
    },
  ];

  /** Дата — 28 кастрычніка; свята адзначаецца ў гэтую нядзелю або ў бліжэйшую пасля */
  SUNDAY_AFTER_FEASTS: ImmovableEvent[] = [
    {
      date: { month: 10, day: 28 },
      event: { feastName: 'Сабор навамучанікаў і вызнаўцаў зямлі Беларускай' },
    },
  ];
}

export const FEAST_SOURCES = new FeastSources();
