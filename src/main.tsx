import {createRoot} from 'react-dom/client';
import {defineTheme, Theme} from '@astryxdesign/core/theme';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import App from './App';

const theme = defineTheme({
  name: 'bando',
  tokens: {
    '--color-background-surface': ['oklch(99% 0.009 90)', 'oklch(99% 0.009 90)'],
    '--color-plan-oak': ['oklch(86% 0.049 75)', 'oklch(86% 0.049 75)'],
    '--color-plan-stone': ['oklch(82% 0.018 198)', 'oklch(82% 0.018 198)'],
    '--color-plan-ink': ['oklch(35% 0.038 185)', 'oklch(35% 0.038 185)'],
  },
});

createRoot(document.getElementById('root')!).render(<Theme theme={theme} mode="light"><App /></Theme>);
