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
    text: darkColor,
    background: lightColor,
    primary: '#2b506e', // steelblue
    link: '#396a93', // steelblue
    heading: 'darkviolet',
    grey: '#666666',
    card: lightColor,
    border: 'grey',
    notification: 'grey',
  },
  dark: {
    text: lightColor,
    background: darkColor,
    primary: 'bisque',
    link: 'beige', // oldlace
    heading: 'orange',
    grey: '#BBBBBB',
    card: darkColor,
    border: 'grey',
    notification: 'grey',
  },
};

export default Colors;
