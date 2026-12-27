import { createApp } from "vue";
import { createPinia } from 'pinia';
// import "./style.css";
import App from "./App.vue";
import router from "./router";

// Import global design system
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.css";
import "bootstrap/js/dist/dropdown";

// Import global design system (Must be after frameworks to override)
import "./assets/css/design-system.css";
import "./assets/css/utilities.css";

import "viewerjs/dist/viewer.css";
import VueViewer from "v-viewer";

// Import PrimeVue
import PrimeVue from "primevue/config";
import Aura from "@primevue/themes/aura";
import "primeicons/primeicons.css";

import axios from "axios";
import VueAxios from "vue-axios";
import Cookies from "js-cookie";
import i18n from "@/core/plugins/i18n";

// Import axios interceptors for automatic token refresh
import "@/utils/axios-interceptors";
import { mainApi } from "@/utils/apiEndpoints";

// Import token manager for monitoring token expiration
import tokenManager from "@/utils/token-manager";

// Import CSRF manager for CSRF protection
import csrfManager from "@/utils/csrf-manager";
import { clearMfaCredentials } from "@/utils/mfa-utils";

const app = createApp(App);

axios.defaults.baseURL = mainApi;

// Initialize authentication and CSRF protection
const initializeSecurity = async () => {
  // Discard credentials persisted by older console releases.
  clearMfaCredentials();
  try {
    await csrfManager.init();
    console.log("CSRF protection initialized");
  } catch (error) {
    console.warn("CSRF initialization failed. The next write will retry.", error.message);
  }

  // Initialize authentication if user is logged in
  if (Cookies.get("l_t")) {
    // Initialize token monitoring if user is authenticated
    tokenManager.init();
  }
};

// Initialize security before mounting the app
const mountApp = () => {
  initializeSecurity().finally(() => {

    // Initialize theme from localStorage or default to light
    const initializeTheme = () => {
      const savedTheme = localStorage.getItem("theme") || "light";
      document.documentElement.setAttribute("data-bs-theme", savedTheme);
      return savedTheme;
    };

    // Initialize theme before PrimeVue setup
    initializeTheme();

    app.use(PrimeVue, {
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: '[data-bs-theme="dark"]',
        },
      },
    });

    app.use(i18n);

    app.use(VueAxios, axios);

    app.use(VueViewer);

    app.use(createPinia());

    app.use(router);
    window.addEventListener('rs-session-expired', () => router.replace({ name: 'login' }));

    // Provide global helpers to prevent injection warnings/errors
    app.provide('showMessage', (options) => console.log('Global Message:', options));
    app.provide('setGlobalLoading', (isLoading) => console.log('Global Loading:', isLoading));

    app.mount("#app");
  });
};

mountApp();
