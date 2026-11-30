import { addons } from '@storybook/addons';
import { themes } from '@storybook/theming';
import wonderflowThemeLight from './wonderflow-theme-light';

addons.setConfig({
  theme: {...themes.light, ...wonderflowThemeLight},
  sidebar: {
    showRoots: true,
  },
});
