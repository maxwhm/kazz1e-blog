import { createApp } from 'vue';
import App from './App.vue';
import { useLanguage } from './composables/useLanguage';
import { useTheme } from './composables/useTheme';
import router from './router';
import './styles.css';

useTheme();
useLanguage();

createApp(App).use(router).mount('#app');
