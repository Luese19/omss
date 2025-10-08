import { createSlice } from '@reduxjs/toolkit';

// Initial state
const initialState = {
  // Sidebar
  sidebarCollapsed: false,
  sidebarMobileOpen: false,

  // Theme
  theme: 'light',

  // Language
  language: 'en',

  // Loading states
  globalLoading: false,
  pageLoading: false,

  // Modals and dialogs
  modals: {
    confirmDialog: { open: false, title: '', message: '', onConfirm: null },
    userForm: { open: false, user: null },
    taskForm: { open: false, task: null },
    documentForm: { open: false, document: null },
    settingsDialog: { open: false },
  },

  // Notifications
  notifications: [],

  // Breadcrumbs
  breadcrumbs: [],

  // Search
  searchQuery: '',
  searchFilters: {},

  // Table states
  tableStates: {},

  // Form states
  formStates: {},
};

// UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Sidebar actions
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      localStorage.setItem('oms_sidebar_collapsed', state.sidebarCollapsed.toString());
    },
    setSidebarCollapsed: (state, action) => {
      state.sidebarCollapsed = action.payload;
      localStorage.setItem('oms_sidebar_collapsed', action.payload.toString());
    },
    toggleSidebarMobile: (state) => {
      state.sidebarMobileOpen = !state.sidebarMobileOpen;
    },
    setSidebarMobileOpen: (state, action) => {
      state.sidebarMobileOpen = action.payload;
    },

    // Theme actions
    setTheme: (state, action) => {
      state.theme = action.payload;
      localStorage.setItem('oms_theme', action.payload);
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('oms_theme', state.theme);
    },

    // Language actions
    setLanguage: (state, action) => {
      state.language = action.payload;
      localStorage.setItem('oms_language', action.payload);
    },

    // Loading actions
    setGlobalLoading: (state, action) => {
      state.globalLoading = action.payload;
    },
    setPageLoading: (state, action) => {
      state.pageLoading = action.payload;
    },

    // Modal actions
    openModal: (state, action) => {
      const { modalName, data } = action.payload;
      state.modals[modalName] = { ...state.modals[modalName], open: true, ...data };
    },
    closeModal: (state, action) => {
      const modalName = action.payload;
      state.modals[modalName] = { ...state.modals[modalName], open: false };
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(modalName => {
        state.modals[modalName] = { ...state.modals[modalName], open: false };
      });
    },

    // Notification actions
    addNotification: (state, action) => {
      const notification = {
        id: Date.now(),
        type: 'info',
        autoHide: true,
        duration: 5000,
        ...action.payload,
      };
      state.notifications.push(notification);
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        notification => notification.id !== action.payload
      );
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },

    // Breadcrumb actions
    setBreadcrumbs: (state, action) => {
      state.breadcrumbs = action.payload;
    },
    addBreadcrumb: (state, action) => {
      state.breadcrumbs.push(action.payload);
    },
    clearBreadcrumbs: (state) => {
      state.breadcrumbs = [];
    },

    // Search actions
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSearchFilters: (state, action) => {
      state.searchFilters = action.payload;
    },
    clearSearch: (state) => {
      state.searchQuery = '';
      state.searchFilters = {};
    },

    // Table state actions
    setTableState: (state, action) => {
      const { tableName, tableState } = action.payload;
      state.tableStates[tableName] = tableState;
    },
    getTableState: (state, tableName) => {
      return state.tableStates[tableName] || {};
    },

    // Form state actions
    setFormState: (state, action) => {
      const { formName, formState } = action.payload;
      state.formStates[formName] = formState;
    },
    updateFormField: (state, action) => {
      const { formName, field, value } = action.payload;
      if (!state.formStates[formName]) {
        state.formStates[formName] = {};
      }
      state.formStates[formName][field] = value;
    },
    clearFormState: (state, action) => {
      const formName = action.payload;
      delete state.formStates[formName];
    },

    // Utility actions
    resetUI: (state) => {
      return { ...initialState };
    },
  },
});

// Actions
export const {
  toggleSidebar,
  setSidebarCollapsed,
  toggleSidebarMobile,
  setSidebarMobileOpen,
  setTheme,
  toggleTheme,
  setLanguage,
  setGlobalLoading,
  setPageLoading,
  openModal,
  closeModal,
  closeAllModals,
  addNotification,
  removeNotification,
  clearNotifications,
  setBreadcrumbs,
  addBreadcrumb,
  clearBreadcrumbs,
  setSearchQuery,
  setSearchFilters,
  clearSearch,
  setTableState,
  getTableState,
  setFormState,
  updateFormField,
  clearFormState,
  resetUI,
} = uiSlice.actions;

// Selectors
export const selectSidebarCollapsed = (state) => state.ui.sidebarCollapsed;
export const selectSidebarMobileOpen = (state) => state.ui.sidebarMobileOpen;
export const selectTheme = (state) => state.ui.theme;
export const selectLanguage = (state) => state.ui.language;
export const selectGlobalLoading = (state) => state.ui.globalLoading;
export const selectPageLoading = (state) => state.ui.pageLoading;
export const selectModals = (state) => state.ui.modals;
export const selectNotifications = (state) => state.ui.notifications;
export const selectBreadcrumbs = (state) => state.ui.breadcrumbs;
export const selectSearchQuery = (state) => state.ui.searchQuery;
export const selectSearchFilters = (state) => state.ui.searchFilters;
export const selectTableState = (tableName) => (state) =>
  state.ui.tableStates[tableName] || {};
export const selectFormState = (formName) => (state) =>
  state.ui.formStates[formName] || {};

export default uiSlice.reducer;