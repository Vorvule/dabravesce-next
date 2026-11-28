/**
 * Other ways to style app:
 * [Nativewind](https://www.nativewind.dev/),
 * [Tamagui](https://tamagui.dev/),
 * [unistyles](https://reactnativeunistyles.vercel.app),
 *  etc.
 */

const lightColor = '#EEEEEE';
const darkColor = '#111111';

const Colors = {
  light: {
    text: 'darkslategray',
    background: lightColor,
    title: 'darkred',
    subtitle: 'sienna',
    primary: 'saddlebrown',
    link: 'maroon',
    heading: '#B83C08',
    today: 'firebrick',
    grey: '#666666',
    card: lightColor,
    border: 'grey',
    notification: 'grey',
  },
  dark: {
    text: lightColor,
    background: darkColor,
    title: 'bisque',
    subtitle: 'beige',
    primary: 'bisque',
    link: 'beige', // oldlace
    heading: 'orange',
    today: 'bisque',
    grey: '#BBBBBB',
    card: darkColor,
    border: 'grey',
    notification: 'grey',
  },
};

export default Colors;
