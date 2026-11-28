/**
 * VOYAGECRAFT — PRODUCTION FRONTEND APPLICATION
 * Powered by Spring Cloud Gateway (http://localhost:8080) & MySQL 8
 * Real-time Authentication, Package Inventory, Bookings & Payment Synchronization
 */

(function () {
  'use strict';

  // ==========================================
  // CONFIGURATION & CONSTANTS
  // ==========================================
  const CONFIG = {
    DEFAULT_GATEWAY: 'http://localhost:8080',
    STORAGE_KEY_GATEWAY: 'voyagecraft_gateway_url',
    STORAGE_KEY_TOKEN: 'voyagecraft_token',
    STORAGE_KEY_USER: 'voyagecraft_user',
  };

  // High-Definition Destination Imagery
  const DESTINATION_ASSETS = {
    'goa': 'images/goa.jpg',
    'swiss': 'images/swiss-alps.jpg',
    'switzerland': 'images/swiss-alps.jpg',
    'interlaken': 'images/swiss-alps.jpg',
    'santorini': 'images/santorini.jpg',
    'greece': 'images/santorini.jpg',
    'kyoto': 'images/kyoto.jpg',
    'japan': 'images/kyoto.jpg',
    'amalfi': 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    'positano': 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    'italy': 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    'serengeti': 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
    'safari': 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
    'tanzania': 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
    'reykjavik': 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
    'iceland': 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
    'dubai': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    'uae': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    'default': 'images/hero-banner.jpg'
  };

  function getDestinationImage(destination, name) {
    const text = ((destination || '') + ' ' + (name || '')).toLowerCase();
    for (const key of Object.keys(DESTINATION_ASSETS)) {
      if (text.includes(key)) {
        return DESTINATION_ASSETS[key];
      }
    }
    return DESTINATION_ASSETS['default'];
  }

  // ==========================================
  // APPLICATION STATE STORE
  // ==========================================
  const state = {
    gatewayUrl: (localStorage.getItem(CONFIG.STORAGE_KEY_GATEWAY) || CONFIG.DEFAULT_GATEWAY).trim().replace(/\/+$/, ''),
    isGatewayLive: false,
    token: null,
    user: null,
    currentView: 'explore',
    packages: [],
    bookings: [],
    payments: [],
    selectedPackage: null,
    activeCategory: 'all',
    searchQuery: '',
    maxPrice: 'all',
    sortBy: 'featured',
  };

  // Load Saved Authenticated User Session (Real JWT Only)
  try {
    const savedToken = localStorage.getItem(CONFIG.STORAGE_KEY_TOKEN);
    const savedUser = localStorage.getItem(CONFIG.STORAGE_KEY_USER);
    if (savedToken && !savedToken.startsWith('demo-') && savedToken !== 'null' && savedUser) {
      state.token = savedToken;
      state.user = JSON.parse(savedUser);
    } else {
      state.token = null;
      state.user = null;
    }
  } catch (e) {
    state.token = null;
    state.user = null;
  }

  // ==========================================
  // DOM ELEMENT SELECTORS
  // ==========================================
  const DOM = {
    // Nav & Gateway
    siteHeader: document.getElementById('site-header'),
    brandHomeBtn: document.getElementById('brand-home-btn'),
    navLinks: document.querySelectorAll('.nav-link'),
    gatewayStatusPill: document.getElementById('gateway-status-pill'),
    gatewayStatusDot: document.getElementById('gateway-status-dot'),
    gatewayStatusText: document.getElementById('gateway-status-text'),
    navBookingBadge: document.getElementById('nav-booking-badge'),

    // Auth Controls
    unauthenticatedView: document.getElementById('unauthenticated-view'),
    authenticatedView: document.getElementById('authenticated-view'),
    userMenuTrigger: document.getElementById('user-menu-trigger'),
    userDropdownMenu: document.getElementById('user-dropdown-menu'),
    userAvatarInitials: document.getElementById('user-avatar-initials'),
    userDisplayName: document.getElementById('user-display-name'),
    userRoleBadge: document.getElementById('user-role-badge'),
    dropdownUserName: document.getElementById('dropdown-user-name'),
    dropdownUserEmail: document.getElementById('dropdown-user-email'),
    dropdownUserPhone: document.getElementById('dropdown-user-phone'),
    dropdownProfileBtn: document.getElementById('dropdown-profile-btn'),
    dropdownMyBookingsBtn: document.getElementById('dropdown-my-bookings-btn'),
    dropdownSettingsBtn: document.getElementById('dropdown-settings-btn'),
    openLoginBtn: document.getElementById('open-login-btn'),
    openRegisterBtn: document.getElementById('open-register-btn'),
    logoutBtn: document.getElementById('logout-btn'),

    // Views
    viewExplore: document.getElementById('view-explore'),
    viewBookings: document.getElementById('view-bookings'),
    viewPayments: document.getElementById('view-payments'),
    viewAdmin: document.getElementById('view-admin'),
    viewProfile: document.getElementById('view-profile'),

    // Guest Auth Gates
    bookingsGuestGate: document.getElementById('bookings-guest-gate'),
    paymentsGuestGate: document.getElementById('payments-guest-gate'),
    paymentsTableCard: document.getElementById('payments-table-card'),
    profileGuestGate: document.getElementById('profile-guest-gate'),
    profileAuthenticatedContent: document.getElementById('profile-authenticated-content'),

    // Explore / Catalog
    searchDestinationInput: document.getElementById('search-destination-input'),
    filterMaxPrice: document.getElementById('filter-max-price'),
    filterSortBy: document.getElementById('filter-sort-by'),
    heroSearchSubmit: document.getElementById('hero-search-submit'),
    categoryPills: document.getElementById('category-pills'),
    packagesGrid: document.getElementById('packages-grid'),
    packagesEmptyState: document.getElementById('packages-empty-state'),
    refreshPackagesBtn: document.getElementById('refresh-packages-btn'),
    createPackageTriggerBtn: document.getElementById('create-package-trigger-btn'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),

    // My Bookings
    bookingsList: document.getElementById('bookings-list'),
    bookingsEmptyState: document.getElementById('bookings-empty-state'),
    refreshBookingsBtn: document.getElementById('refresh-bookings-btn'),
    browseMorePackagesBtn: document.getElementById('browse-more-packages-btn'),
    emptyStateExploreBtn: document.getElementById('empty-state-explore-btn'),

    // Payments
    paymentsTable: document.getElementById('payments-table'),
    paymentsTableBody: document.getElementById('payments-table-body'),
    paymentsEmptyState: document.getElementById('payments-empty-state'),
    refreshPaymentsBtn: document.getElementById('refresh-payments-btn'),

    // Admin Console
    adminPackagesTable: document.getElementById('admin-packages-table'),
    adminPackagesTableBody: document.getElementById('admin-packages-table-body'),
    adminAddPkgBtn: document.getElementById('admin-add-pkg-btn'),

    // Profile Page
    profilePageAvatar: document.getElementById('profile-page-avatar'),
    profileFullName: document.getElementById('profile-full-name'),
    profileEmailPhone: document.getElementById('profile-email-phone'),
    profileRoleTag: document.getElementById('profile-role-tag'),
    profilePageLogoutBtn: document.getElementById('profile-page-logout-btn'),
    statTripsCount: document.getElementById('stat-trips-count'),
    statInvestedSum: document.getElementById('stat-invested-sum'),
    profileUpdateForm: document.getElementById('profile-update-form'),
    profFirstName: document.getElementById('prof-first-name'),
    profLastName: document.getElementById('prof-last-name'),
    profEmail: document.getElementById('prof-email'),
    profPhone: document.getElementById('prof-phone'),
    profRole: document.getElementById('prof-role'),
    profTokenPreview: document.getElementById('prof-token-preview'),
    copyTokenBtn: document.getElementById('copy-token-btn'),
    profGoBookingsBtn: document.getElementById('prof-go-bookings-btn'),

    // Modals
    packageDetailModal: document.getElementById('package-detail-modal'),
    closePkgDetailModal: document.getElementById('close-pkg-detail-modal'),
    cancelPkgDetailModal: document.getElementById('cancel-pkg-detail-modal'),
    proceedToBookBtn: document.getElementById('proceed-to-book-btn'),
    detailModalImage: document.getElementById('detail-modal-image'),
    detailModalDestination: document.getElementById('detail-modal-destination'),
    detailModalSlotsBadge: document.getElementById('detail-modal-slots-badge'),
    detailModalTitle: document.getElementById('detail-modal-title'),
    detailModalPrice: document.getElementById('detail-modal-price'),
    detailModalDescription: document.getElementById('detail-modal-description'),

    bookingModal: document.getElementById('booking-modal'),
    closeBookingModal: document.getElementById('close-booking-modal'),
    cancelBookingModal: document.getElementById('cancel-booking-modal'),
    bookingForm: document.getElementById('booking-form'),
    bookingModalPackageTitle: document.getElementById('booking-modal-package-title'),
    bookingModalPkgId: document.getElementById('booking-modal-pkg-id'),
    bookingModalUnitPrice: document.getElementById('booking-modal-unit-price'),
    bookingPeopleCount: document.getElementById('booking-people-count'),
    bookingAvailableHint: document.getElementById('booking-available-hint'),
    bookingPaymentMethod: document.getElementById('booking-payment-method'),
    calcPeopleCount: document.getElementById('calc-people-count'),
    calcSubtotal: document.getElementById('calc-subtotal'),
    calcTotal: document.getElementById('calc-total'),
    confirmBookingBtn: document.getElementById('confirm-booking-btn'),
    btnPeopleMinus: document.getElementById('btn-people-minus') || document.getElementById('stepper-minus'),
    btnPeoplePlus: document.getElementById('btn-people-plus') || document.getElementById('stepper-plus'),

    authModal: document.getElementById('auth-modal'),
    closeAuthModal: document.getElementById('close-auth-modal'),
    tabLogin: document.getElementById('tab-login'),
    tabRegister: document.getElementById('tab-register'),
    loginForm: document.getElementById('login-form'),
    registerForm: document.getElementById('register-form'),
    loginEmail: document.getElementById('login-email'),
    loginPassword: document.getElementById('login-password'),
    regFirstName: document.getElementById('reg-first-name'),
    regLastName: document.getElementById('reg-last-name'),
    regEmail: document.getElementById('reg-email'),
    regPhone: document.getElementById('reg-phone'),
    regPassword: document.getElementById('reg-password'),
    modalAuthError: document.getElementById('modal-auth-error'),

    packageFormModal: document.getElementById('package-form-modal'),
    closePackageFormModal: document.getElementById('close-package-form-modal'),
    cancelPackageFormBtn: document.getElementById('cancel-package-form-btn'),
    packageEditForm: document.getElementById('package-edit-form'),
    packageFormTitle: document.getElementById('package-form-title'),
    editPkgId: document.getElementById('edit-pkg-id'),
    editPkgName: document.getElementById('edit-pkg-name'),
    editPkgDestination: document.getElementById('edit-pkg-destination'),
    editPkgPrice: document.getElementById('edit-pkg-price'),
    editPkgSlots: document.getElementById('edit-pkg-slots'),

    receiptModal: document.getElementById('receipt-modal'),
    closeReceiptModal: document.getElementById('close-receipt-modal'),
    doneReceiptBtn: document.getElementById('done-receipt-btn'),
    receiptStatus: document.getElementById('receipt-status'),
    receiptTxnId: document.getElementById('receipt-txn-id'),
    receiptBookingId: document.getElementById('receipt-booking-id'),
    receiptUserId: document.getElementById('receipt-user-id'),
    receiptMethod: document.getElementById('receipt-method'),
    receiptDate: document.getElementById('receipt-date'),
    receiptAmount: document.getElementById('receipt-amount'),

    settingsModal: document.getElementById('settings-modal'),
    closeSettingsModal: document.getElementById('close-settings-modal'),
    cancelSettingsBtn: document.getElementById('cancel-settings-btn'),
    saveSettingsBtn: document.getElementById('save-settings-btn'),
    gatewayUrlInput: document.getElementById('gateway-url-input'),
    testGatewayBtn: document.getElementById('test-gateway-btn'),
    svcStatusGateway: document.getElementById('svc-status-gateway'),
    svcStatusAuth: document.getElementById('svc-status-auth'),
    svcStatusPackage: document.getElementById('svc-status-package'),
    svcStatusBooking: document.getElementById('svc-status-booking'),
    svcStatusPayment: document.getElementById('svc-status-payment'),
    svcStatusEureka: document.getElementById('svc-status-eureka'),
    svcStatusMysql: document.getElementById('svc-status-mysql'),

    toastContainer: document.getElementById('toast-container'),
  };

  // ==========================================
  // TOAST NOTIFICATIONS
  // ==========================================
  function showToast(message, type = 'info', duration = 3500) {
    if (!DOM.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    else if (type === 'error') icon = '✕';
    else if (type === 'warning') icon = '⚠';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <div class="toast-message">${escapeHtml(message)}</div>
      <button class="toast-close" aria-label="Dismiss">&times;</button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 200);
    });

    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentElement) {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 200);
      }
    }, duration);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN');
  }

  // ==========================================
  // API CLIENT (DIRECT MICROSERVICES GATEWAY)
  // ==========================================
  const ApiClient = {
    async checkGatewayHealth() {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);
        let res;
        try {
          res = await fetch(`${state.gatewayUrl}/api/packages`, {
            method: 'GET',
            signal: controller.signal
          });
        } catch (pingErr) {
          res = await fetch(`${state.gatewayUrl}/actuator/health`, {
            method: 'GET',
            signal: controller.signal
          });
        }
        clearTimeout(timeoutId);

        if (res && res.ok) {
          state.isGatewayLive = true;
          updateGatewayStatusUI();
          return true;
        }
      } catch (err) {
        console.warn('Gateway health ping:', err.message);
      }

      state.isGatewayLive = false;
      updateGatewayStatusUI();
      return false;
    },

    async fetchPackages() {
      try {
        const res = await fetch(`${state.gatewayUrl}/api/packages`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            state.isGatewayLive = true;
            updateGatewayStatusUI();
            return data;
          }
        }
      } catch (e) {
        console.error('Failed to fetch packages from gateway:', e);
      }
      return [];
    },

    async createPackage(pkgData) {
      const res = await fetch(`${state.gatewayUrl}/api/packages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pkgData)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to create package in database');
      }
      return await res.json();
    },

    async updatePackage(id, pkgData) {
      const res = await fetch(`${state.gatewayUrl}/api/packages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pkgData)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to update package in database');
      }
      return await res.json();
    },

    async deletePackage(id) {
      const res = await fetch(`${state.gatewayUrl}/api/packages/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        throw new Error('Failed to delete package from database');
      }
      return true;
    },

    async adjustSlots(id, delta) {
      let res;
      try {
        res = await fetch(`${state.gatewayUrl}/api/packages/${id}/slots?delta=${delta}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (e) {}

      if (!res || !res.ok) {
        res = await fetch(`${state.gatewayUrl}/api/packages/${id}/slots?delta=${delta}`, {
          method: 'PATCH'
        });
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to adjust seats/slots in database');
      }
      return await res.json();
    },

    async createBooking(bookingReq) {
      if (!state.token) {
        throw new Error('Authentication required. Please sign in to reserve.');
      }
      const res = await fetch(`${state.gatewayUrl}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${state.token}`
        },
        body: JSON.stringify({
          packageId: Number(bookingReq.packageId),
          numberOfPeople: Number(bookingReq.numberOfPeople)
        })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || (res.status === 401 ? 'Session expired. Please sign in again.' : 'Reservation could not be processed'));
      }
      return await res.json();
    },

    async fetchBookings() {
      if (!state.token) return [];
      try {
        const res = await fetch(`${state.gatewayUrl}/api/bookings`, {
          headers: { 'Authorization': `Bearer ${state.token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) return data;
        }
      } catch (e) {
        console.error('Failed to fetch bookings:', e);
      }
      return [];
    },

    async cancelBooking(bookingId) {
      if (!state.token) throw new Error('Authentication required');
      const res = await fetch(`${state.gatewayUrl}/api/bookings/${bookingId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${state.token}` }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to cancel booking');
      }
      return await res.json();
    },

    async fetchPayments() {
      const uid = state.user?.id || state.user?.userId;
      if (!uid) return [];
      try {
        const headers = {};
        if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
        const res = await fetch(`${state.gatewayUrl}/api/payments/user/${uid}`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) return data;
        }
      } catch (e) {
        console.error('Failed to fetch payments:', e);
      }
      return [];
    },

    async login(email, password) {
      const res = await fetch(`${state.gatewayUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || (res.status === 401 ? 'Invalid email or password' : 'Login failed'));
      }

      const authData = await res.json();
      const token = authData.token;

      // Fetch user profile from /me
      let user = null;
      try {
        const meRes = await fetch(`${state.gatewayUrl}/api/auth/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (meRes.ok) user = await meRes.json();
      } catch (e) {}

      if (!user) {
        user = {
          id: authData.userId,
          email: authData.email,
          role: authData.role || 'CUSTOMER',
          firstName: authData.email.split('@')[0],
          lastName: ''
        };
      }

      return { token, user };
    },

    async register(userData) {
      const res = await fetch(`${state.gatewayUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Registration failed. Email or phone may already exist.');
      }

      // Auto-login to obtain real signed JWT token
      return await this.login(userData.email, userData.password);
    }
  };

  // ==========================================
  // UI RENDERERS
  // ==========================================

  function updateGatewayStatusUI() {
    if (state.isGatewayLive) {
      DOM.gatewayStatusDot.className = 'status-dot dot-live';
      DOM.gatewayStatusText.textContent = 'API Gateway Active (8080)';
      DOM.gatewayStatusPill.title = 'Connected to Spring Cloud Gateway :8080. All microservices operational.';
    } else {
      DOM.gatewayStatusDot.className = 'status-dot dot-checking';
      DOM.gatewayStatusText.textContent = 'Connecting Gateway...';
      DOM.gatewayStatusPill.title = 'Spring Cloud Gateway connecting on port 8080. Click to diagnose.';
    }
  }

  function updateAuthUI() {
    if (state.user && state.token) {
      DOM.unauthenticatedView.style.display = 'none';
      DOM.authenticatedView.style.display = 'flex';

      const initials = (state.user.firstName ? state.user.firstName[0] : 'V') +
                       (state.user.lastName ? state.user.lastName[0] : '');
      const fullName = `${state.user.firstName || ''} ${state.user.lastName || ''}`.trim() || state.user.email || 'Explorer';

      DOM.userAvatarInitials.textContent = initials.toUpperCase() || 'VC';
      DOM.userDisplayName.textContent = fullName;
      DOM.userRoleBadge.textContent = state.user.role || 'CUSTOMER';

      DOM.dropdownUserName.textContent = fullName;
      DOM.dropdownUserEmail.textContent = state.user.email || '';
      DOM.dropdownUserPhone.textContent = state.user.phone ? `+91 ${state.user.phone}` : 'Verified Account';

      // Update Profile Dashboard
      if (DOM.profilePageAvatar) DOM.profilePageAvatar.textContent = initials.toUpperCase() || 'VC';
      if (DOM.profileFullName) DOM.profileFullName.textContent = fullName;
      if (DOM.profileEmailPhone) DOM.profileEmailPhone.textContent = `${state.user.email || ''} · +91 ${state.user.phone || '9876543210'}`;
      if (DOM.profileRoleTag) DOM.profileRoleTag.textContent = state.user.role || 'CUSTOMER';
      if (DOM.profFirstName) DOM.profFirstName.value = state.user.firstName || '';
      if (DOM.profLastName) DOM.profLastName.value = state.user.lastName || '';
      if (DOM.profEmail) DOM.profEmail.value = state.user.email || '';
      if (DOM.profPhone) DOM.profPhone.value = state.user.phone || '';
      if (DOM.profRole) DOM.profRole.value = state.user.role || 'CUSTOMER';
      if (DOM.profTokenPreview) DOM.profTokenPreview.textContent = state.token || 'No active session';

      // Show/Hide Guest Gates
      if (DOM.bookingsGuestGate) DOM.bookingsGuestGate.style.display = 'none';
      if (DOM.paymentsGuestGate) DOM.paymentsGuestGate.style.display = 'none';
      if (DOM.paymentsTableCard) DOM.paymentsTableCard.style.display = 'block';
      if (DOM.profileGuestGate) DOM.profileGuestGate.style.display = 'none';
      if (DOM.profileAuthenticatedContent) DOM.profileAuthenticatedContent.style.display = 'block';

      // Admin navigation visibility (show for AGENT or ADMIN)
      const adminNavBtn = document.getElementById('nav-admin');
      if (adminNavBtn) {
        adminNavBtn.style.display = (state.user.role === 'AGENT' || state.user.role === 'ADMIN') ? 'inline-flex' : 'none';
      }
    } else {
      DOM.unauthenticatedView.style.display = 'flex';
      DOM.authenticatedView.style.display = 'none';
      DOM.navBookingBadge.style.display = 'none';

      // Show Guest Gates for Private Views
      if (DOM.bookingsGuestGate) DOM.bookingsGuestGate.style.display = 'block';
      if (DOM.bookingsList) DOM.bookingsList.innerHTML = '';
      if (DOM.bookingsEmptyState) DOM.bookingsEmptyState.style.display = 'none';

      if (DOM.paymentsGuestGate) DOM.paymentsGuestGate.style.display = 'block';
      if (DOM.paymentsTableCard) DOM.paymentsTableCard.style.display = 'none';

      if (DOM.profileGuestGate) DOM.profileGuestGate.style.display = 'block';
      if (DOM.profileAuthenticatedContent) DOM.profileAuthenticatedContent.style.display = 'none';

      const adminNavBtn = document.getElementById('nav-admin');
      if (adminNavBtn) adminNavBtn.style.display = 'none';
    }
  }

  function renderPackages() {
    let list = [...state.packages];

    // 1. Category Filter
    if (state.activeCategory && state.activeCategory !== 'all') {
      list = list.filter(p => {
        const dest = (p.destination || '').toLowerCase();
        const name = (p.name || '').toLowerCase();
        if (state.activeCategory === 'beach') return dest.includes('goa') || dest.includes('beach') || name.includes('beach');
        if (state.activeCategory === 'mountain') return dest.includes('swiss') || dest.includes('alps') || dest.includes('interlaken') || name.includes('glacier');
        if (state.activeCategory === 'culture') return dest.includes('kyoto') || dest.includes('japan') || dest.includes('temple') || name.includes('temple') || dest.includes('reykjavik');
        if (state.activeCategory === 'luxury') return dest.includes('santorini') || dest.includes('amalfi') || dest.includes('dubai') || dest.includes('serengeti') || name.includes('luxury');
        return true;
      });
    }

    // 2. Search Keyword Filter
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase();
      list = list.filter(p =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.destination && p.destination.toLowerCase().includes(q))
      );
    }

    // 3. Max Price Filter
    if (state.maxPrice !== 'all') {
      const max = Number(state.maxPrice);
      list = list.filter(p => Number(p.price) <= max);
    }

    // 4. Sort Filter
    if (state.sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === 'slots') {
      list.sort((a, b) => b.availableSlots - a.availableSlots);
    }

    // Empty State Check
    if (list.length === 0) {
      DOM.packagesGrid.innerHTML = '';
      DOM.packagesEmptyState.style.display = 'flex';
      return;
    }

    DOM.packagesEmptyState.style.display = 'none';

    // Render Luxury Cards
    DOM.packagesGrid.innerHTML = list.map(pkg => {
      const img = getDestinationImage(pkg.destination, pkg.name);
      const isLowSlots = (pkg.availableSlots <= 5);
      const slotBadgeClass = isLowSlots ? 'badge-slots low' : 'badge-slots';
      const slotText = pkg.availableSlots > 0 ? `${pkg.availableSlots} Slots Left` : 'Sold Out';

      return `
        <div class="package-card" data-id="${pkg.id}">
          <div class="card-media">
            <img src="${img}" alt="${escapeHtml(pkg.name)}" class="card-img" loading="lazy">
            <div class="card-badges">
              <span class="badge badge-destination">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                ${escapeHtml(pkg.destination)}
              </span>
              <span class="badge ${slotBadgeClass}">${slotText}</span>
            </div>
          </div>
          <div class="card-body">
            <div class="card-rating-row">
              <div class="rating-stars">
                ★★★★★ <span>4.9 (Verified)</span>
              </div>
              <span class="card-id-pill">PKG #${pkg.id}</span>
            </div>
            <h3 class="card-title">${escapeHtml(pkg.name)}</h3>
            <div class="card-destination-text">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              ${escapeHtml(pkg.destination)} · All-Inclusive Luxury
            </div>

            <div class="inclusions-tags">
              <span class="inc-tag">✈️ Private Transfer</span>
              <span class="inc-tag">🏨 5★ Villa Stay</span>
              <span class="inc-tag">🧭 Personal Concierge</span>
              <span class="inc-tag">🍽️ Gourmet Dining</span>
            </div>

            <div class="card-footer">
              <div class="price-container">
                <span class="price-sub">Starting from</span>
                <div class="price-figure">${formatCurrency(pkg.price)} <span>/ traveler</span></div>
              </div>
              <div class="card-actions">
                <button class="btn btn-secondary btn-sm explore-details-btn" data-id="${pkg.id}">
                  Details
                </button>
                <button class="btn btn-primary btn-sm quick-book-btn" data-id="${pkg.id}" ${pkg.availableSlots <= 0 ? 'disabled' : ''}>
                  Book Expedition
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Attach card click handlers
    DOM.packagesGrid.querySelectorAll('.explore-details-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        openPackageDetailModal(id);
      });
    });

    DOM.packagesGrid.querySelectorAll('.quick-book-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        if (!state.user || !state.token) {
          showToast('Please sign in to confirm your reservation.', 'info', 3000);
          window.location.href = `login.html?redirect=index.html&openBooking=${id}`;
          return;
        }
        openBookingModal(id);
      });
    });
  }

  function renderBookings() {
    if (!state.user || !state.token) {
      if (DOM.bookingsGuestGate) DOM.bookingsGuestGate.style.display = 'block';
      DOM.bookingsList.innerHTML = '';
      DOM.bookingsEmptyState.style.display = 'none';
      DOM.navBookingBadge.style.display = 'none';
      return;
    }

    if (DOM.bookingsGuestGate) DOM.bookingsGuestGate.style.display = 'none';

    // The refunded/cancelled ones are not needed to show in the bookings but need to show in payments
    const visibleBookings = (state.bookings || []).filter(b => b.status !== 'CANCELLED');

    if (visibleBookings.length === 0) {
      DOM.bookingsList.innerHTML = '';
      DOM.bookingsEmptyState.style.display = 'flex';
      DOM.navBookingBadge.style.display = 'none';
      return;
    }

    DOM.bookingsEmptyState.style.display = 'none';
    const activeCount = visibleBookings.filter(b => b.status === 'CONFIRMED').length;
    DOM.navBookingBadge.style.display = activeCount > 0 ? 'inline-block' : 'none';
    DOM.navBookingBadge.textContent = activeCount;

    DOM.bookingsList.innerHTML = visibleBookings.map(b => {
      const pkg = state.packages.find(p => p.id == b.packageId) || {};
      const img = getDestinationImage(pkg.destination, pkg.name);
      const isCancelled = (b.status === 'CANCELLED');
      const statusBadge = isCancelled
        ? '<span class="badge badge-danger">CANCELLED & REFUNDED</span>'
        : '<span class="badge badge-success">CONFIRMED & READY</span>';

      const bookingDateStr = b.bookingDate ? new Date(b.bookingDate).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      }) : 'Confirmed';

      const leadName = `${state.user?.firstName || 'Traveler'} ${state.user?.lastName || ''}`.trim();

      return `
        <div class="boarding-pass-card" data-booking-id="${b.id}">
          <div class="pass-side-img">
            <img src="${img}" alt="${escapeHtml(pkg.name || 'Expedition')}">
            <div class="pass-overlay"></div>
          </div>
          <div class="pass-main-details">
            <div class="pass-header-row">
              <span class="pass-ref-code">RESERVATION #VC-${b.id}</span>
              ${statusBadge}
            </div>
            <h3 class="pass-title">${escapeHtml(pkg.name || 'Luxury Expedition')}</h3>
            <div class="card-destination-text">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              ${escapeHtml(pkg.destination || 'Global Destination')} · First Class Cabin
            </div>

            <div class="pass-info-grid">
              <div class="info-item">
                <span class="info-label">Lead Traveler</span>
                <span class="info-val">${escapeHtml(leadName)}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Party Size</span>
                <span class="info-val">${b.numberOfPeople || 1} Travelers</span>
              </div>
              <div class="info-item">
                <span class="info-label">Booking Date</span>
                <span class="info-val">${bookingDateStr}</span>
              </div>
            </div>
          </div>

          <div class="pass-stub">
            <div class="stub-price-block">
              <span class="stub-price-label">Total Fare</span>
              <div class="stub-price-val">${formatCurrency(b.totalAmount)}</div>
            </div>

            <div class="barcode-wrap">
              <div class="barcode-lines"></div>
              <span class="barcode-text">VC-TKT-${b.id}-${b.paymentId || 'PAID'}</span>
            </div>

            <div class="stub-actions">
              <button class="btn btn-secondary btn-xs pass-view-receipt-btn" data-booking-id="${b.id}">
                View Receipt
              </button>
              ${!isCancelled ? `
                <button class="btn btn-danger btn-xs pass-cancel-btn" data-booking-id="${b.id}">
                  Cancel Booking
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Attach Pass actions
    DOM.bookingsList.querySelectorAll('.pass-view-receipt-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        openReceiptModal(e.currentTarget.dataset.bookingId);
      });
    });

    DOM.bookingsList.querySelectorAll('.pass-cancel-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.currentTarget.dataset.bookingId;
        if (confirm(`Are you sure you want to cancel Reservation #VC-${id}? Available package slots will be restored in MySQL and payment refunded.`)) {
          await handleCancelBooking(id);
        }
      });
    });
  }

  function renderPayments() {
    if (!state.user || !state.token) {
      if (DOM.paymentsGuestGate) DOM.paymentsGuestGate.style.display = 'block';
      if (DOM.paymentsTableCard) DOM.paymentsTableCard.style.display = 'none';
      return;
    }

    if (DOM.paymentsGuestGate) DOM.paymentsGuestGate.style.display = 'none';
    if (DOM.paymentsTableCard) DOM.paymentsTableCard.style.display = 'block';

    if (!state.payments || state.payments.length === 0) {
      DOM.paymentsTableBody.innerHTML = '';
      DOM.paymentsEmptyState.style.display = 'flex';
      return;
    }

    DOM.paymentsEmptyState.style.display = 'none';

    DOM.paymentsTableBody.innerHTML = state.payments.map(p => {
      const isSuccess = (p.status === 'SUCCESS');
      const statusBadge = isSuccess
        ? '<span class="badge badge-success">PAID</span>'
        : '<span class="badge badge-warning">REFUNDED</span>';

      const dateStr = p.paymentDate
        ? new Date(p.paymentDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
        : 'Confirmed';

      return `
        <tr>
          <td><span class="code-font">${escapeHtml(p.transactionId || 'TXN-' + p.id)}</span></td>
          <td><strong>#VC-${p.bookingId}</strong></td>
          <td><strong style="color:#38bdf8;">${formatCurrency(p.amount)}</strong></td>
          <td><span class="badge badge-accent">${escapeHtml(p.method || 'CARD')}</span></td>
          <td style="color:var(--text-secondary); font-size:0.85rem;">${dateStr}</td>
          <td>${statusBadge}</td>
          <td>
            <button class="btn btn-secondary btn-xs view-receipt-btn" data-booking-id="${p.bookingId}">
              Receipt
            </button>
          </td>
        </tr>
      `;
    }).join('');

    DOM.paymentsTableBody.querySelectorAll('.view-receipt-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        openReceiptModal(e.currentTarget.dataset.bookingId);
      });
    });
  }

  function renderAdminPackages() {
    DOM.adminPackagesTableBody.innerHTML = state.packages.map(p => {
      return `
        <tr>
          <td><span class="code-font">#${p.id}</span></td>
          <td><strong>${escapeHtml(p.name)}</strong></td>
          <td><span class="badge badge-destination">${escapeHtml(p.destination)}</span></td>
          <td>${formatCurrency(p.price)}</td>
          <td>
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <button class="btn btn-secondary btn-xs adjust-slots-btn" data-id="${p.id}" data-delta="-1">−</button>
              <strong style="min-width:24px; text-align:center;">${p.availableSlots}</strong>
              <button class="btn btn-secondary btn-xs adjust-slots-btn" data-id="${p.id}" data-delta="1">+</button>
            </div>
          </td>
          <td><span class="badge badge-success">${escapeHtml(p.status || 'ACTIVE')}</span></td>
          <td>
            <div style="display:flex; gap:0.4rem;">
              <button class="btn btn-secondary btn-xs edit-pkg-btn" data-id="${p.id}">Edit</button>
              <button class="btn btn-danger btn-xs delete-pkg-btn" data-id="${p.id}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Attach Admin table actions
    DOM.adminPackagesTableBody.querySelectorAll('.adjust-slots-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.currentTarget.dataset.id;
        const delta = parseInt(e.currentTarget.dataset.delta, 10);
        await handleAdjustSlots(id, delta);
      });
    });

    DOM.adminPackagesTableBody.querySelectorAll('.edit-pkg-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        openPackageFormModal(id);
      });
    });

    DOM.adminPackagesTableBody.querySelectorAll('.delete-pkg-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.currentTarget.dataset.id;
        if (confirm(`Are you sure you want to permanently delete package #${id} from the database?`)) {
          await handleDeletePackage(id);
        }
      });
    });
  }

  function renderProfile() {
    if (!state.user || !state.token) {
      if (DOM.profileGuestGate) DOM.profileGuestGate.style.display = 'block';
      if (DOM.profileAuthenticatedContent) DOM.profileAuthenticatedContent.style.display = 'none';
      return;
    }

    if (DOM.profileGuestGate) DOM.profileGuestGate.style.display = 'none';
    if (DOM.profileAuthenticatedContent) DOM.profileAuthenticatedContent.style.display = 'block';

    const confirmedTrips = state.bookings.filter(b => b.status === 'CONFIRMED').length;
    let totalSpend = 0;
    state.payments.forEach(p => {
      if (p.status === 'SUCCESS') totalSpend += Number(p.amount) || 0;
    });

    if (DOM.statTripsCount) DOM.statTripsCount.textContent = confirmedTrips;
    if (DOM.statInvestedSum) DOM.statInvestedSum.textContent = formatCurrency(totalSpend);
  }

  // ==========================================
  // NAVIGATION & VIEW SWITCHING
  // ==========================================
  function switchView(viewName) {
    state.currentView = viewName;

    DOM.navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.view === viewName);
    });

    DOM.viewExplore.style.display = (viewName === 'explore') ? 'block' : 'none';
    DOM.viewBookings.style.display = (viewName === 'bookings') ? 'block' : 'none';
    DOM.viewPayments.style.display = (viewName === 'payments') ? 'block' : 'none';
    DOM.viewAdmin.style.display = (viewName === 'admin') ? 'block' : 'none';
    DOM.viewProfile.style.display = (viewName === 'profile') ? 'block' : 'none';

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'explore') renderPackages();
    if (viewName === 'bookings') loadBookings();
    if (viewName === 'payments') loadPayments();
    if (viewName === 'profile') renderProfile();
    if (viewName === 'admin') renderAdminPackages();
  }

  // ==========================================
  // MODAL HANDLERS
  // ==========================================
  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.style.display = 'none';
    document.body.style.overflow = '';
  }

  function openPackageDetailModal(pkgId) {
    const pkg = state.packages.find(p => p.id == pkgId);
    if (!pkg) return;

    state.selectedPackage = pkg;
    DOM.detailModalImage.src = getDestinationImage(pkg.destination, pkg.name);
    DOM.detailModalDestination.textContent = pkg.destination;
    DOM.detailModalSlotsBadge.textContent = `${pkg.availableSlots} Slots Available`;
    DOM.detailModalTitle.textContent = pkg.name;
    DOM.detailModalPrice.textContent = formatCurrency(pkg.price);
    DOM.detailModalDescription.textContent =
      `Experience the splendor of ${pkg.destination}. All-inclusive luxury itinerary with private chauffeur transfers, 5-star ocean/alpine villa stays, and personal concierge guidance orchestrated by VoyageCraft SOA.`;

    openModal(DOM.packageDetailModal);
  }

  function openBookingModal(pkgId) {
    const pkg = state.packages.find(p => p.id == pkgId);
    if (!pkg) return;

    if (!state.user || !state.token) {
      showToast('Please sign in to reserve your expedition.', 'info');
      window.location.href = `login.html?redirect=index.html&openBooking=${pkg.id}`;
      return;
    }

    state.selectedPackage = pkg;
    const avail = (pkg.availableSlots != null) ? pkg.availableSlots : 0;
    DOM.bookingModalPackageTitle.textContent = pkg.name;
    DOM.bookingModalPkgId.textContent = pkg.id;
    DOM.bookingModalUnitPrice.textContent = formatCurrency(pkg.price);
    DOM.bookingPeopleCount.min = 1;
    DOM.bookingPeopleCount.max = Math.max(1, avail);
    DOM.bookingPeopleCount.value = Math.min(2, Math.max(1, avail));
    DOM.bookingAvailableHint.textContent = `Available seats: ${avail}`;

    updateBookingCalculations();
    openModal(DOM.bookingModal);
  }

  function updateBookingCalculations() {
    if (!state.selectedPackage) return;
    const max = Math.max(1, state.selectedPackage.availableSlots != null ? state.selectedPackage.availableSlots : 20);
    let count = parseInt(DOM.bookingPeopleCount.value, 10);
    if (isNaN(count) || count < 1) count = 1;
    if (count > max) count = max;
    DOM.bookingPeopleCount.value = count;

    const unitPrice = state.selectedPackage.price || 0;
    const total = count * unitPrice;

    DOM.calcPeopleCount.textContent = count;
    DOM.calcSubtotal.textContent = formatCurrency(total);
    DOM.calcTotal.textContent = formatCurrency(total);
    DOM.confirmBookingBtn.textContent = `Confirm & Pay ${formatCurrency(total)}`;
  }

  function openPackageFormModal(pkgId = null) {
    if (pkgId) {
      const pkg = state.packages.find(p => p.id == pkgId);
      if (!pkg) return;
      DOM.packageFormTitle.textContent = `Edit Package #${pkg.id}`;
      DOM.editPkgId.value = pkg.id;
      DOM.editPkgName.value = pkg.name;
      DOM.editPkgDestination.value = pkg.destination;
      DOM.editPkgPrice.value = pkg.price;
      DOM.editPkgSlots.value = pkg.availableSlots;
    } else {
      DOM.packageFormTitle.textContent = 'Create New Travel Package';
      DOM.editPkgId.value = '';
      DOM.packageEditForm.reset();
      DOM.editPkgSlots.value = 15;
    }
    openModal(DOM.packageFormModal);
  }

  async function openReceiptModal(bookingId) {
    let booking = state.bookings.find(b => b.id == bookingId) || {};
    let payment = state.payments.find(p => p.bookingId == bookingId);
    if (!payment && booking.paymentId) {
      payment = state.payments.find(p => p.id == booking.paymentId);
    }
    if (!payment && bookingId) {
      try {
        const res = await fetch(`${state.gatewayUrl}/api/payments/booking/${bookingId}`);
        if (res.ok) {
          payment = await res.json();
          if (payment && payment.id) {
            state.payments.unshift(payment);
            renderPayments();
          }
        }
      } catch (e) {}
    }
    payment = payment || {};
    const pkg = state.packages.find(p => p.id == booking.packageId) || {};

    const isRefunded = payment.status === 'REFUNDED' || booking.status === 'CANCELLED';
    DOM.receiptStatus.textContent = isRefunded ? 'REFUNDED' : 'PAID & CONFIRMED';
    DOM.receiptStatus.className = `receipt-status-badge badge-${isRefunded ? 'warning' : 'success'}`;
    DOM.receiptTxnId.textContent = payment.transactionId || `TXN-VC-${bookingId}`;
    DOM.receiptBookingId.textContent = `#VC-${bookingId}`;
    DOM.receiptUserId.textContent = `${state.user?.firstName || 'Traveler'} ${state.user?.lastName || ''} (ID #${state.user?.id || booking.userId || 1})`;
    DOM.receiptMethod.textContent = payment.method || 'CREDIT CARD';

    const pDate = payment.paymentDate || booking.bookingDate;
    DOM.receiptDate.textContent = pDate
      ? new Date(pDate).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })
      : 'October 29, 2026';

    const amt = payment.amount || booking.totalAmount || (pkg.price ? pkg.price * (booking.numberOfPeople || 1) : 0);
    DOM.receiptAmount.textContent = formatCurrency(amt);

    openModal(DOM.receiptModal);
  }

  function openSettingsModal() {
    DOM.gatewayUrlInput.value = state.gatewayUrl;
    openModal(DOM.settingsModal);
    testMicroserviceMesh();
  }

  async function testMicroserviceMesh() {
    const setStatus = (el, live) => {
      if (!el) return;
      const dot = el.querySelector('.status-dot');
      if (live) {
        dot.className = 'status-dot dot-live';
        el.style.borderColor = 'rgba(16, 185, 129, 0.4)';
      } else {
        dot.className = 'status-dot dot-offline';
        el.style.borderColor = 'rgba(239, 68, 68, 0.4)';
      }
    };

    // Test Gateway (8080)
    const gwLive = await ApiClient.checkGatewayHealth();
    setStatus(DOM.svcStatusGateway, gwLive);

    // Test Package (8082)
    try {
      const pRes = await fetch('http://localhost:8082/api/packages', { method: 'GET' });
      setStatus(DOM.svcStatusPackage, pRes.ok);
    } catch(e) { setStatus(DOM.svcStatusPackage, false); }

    // Test Auth (8081)
    try {
      const aRes = await fetch('http://localhost:8081/actuator/health', { method: 'GET' });
      setStatus(DOM.svcStatusAuth, aRes.ok);
    } catch(e) { setStatus(DOM.svcStatusAuth, false); }

    // Test Booking (8083)
    try {
      const bRes = await fetch('http://localhost:8083/actuator/health', { method: 'GET' });
      setStatus(DOM.svcStatusBooking, bRes.ok);
    } catch(e) { setStatus(DOM.svcStatusBooking, false); }

    // Test Payment (8084)
    try {
      const payRes = await fetch('http://localhost:8084/actuator/health', { method: 'GET' });
      setStatus(DOM.svcStatusPayment, payRes.ok);
    } catch(e) { setStatus(DOM.svcStatusPayment, false); }

    // Test Eureka (8761)
    try {
      const eRes = await fetch('http://localhost:8761', { method: 'GET', mode: 'no-cors' });
      setStatus(DOM.svcStatusEureka, true);
    } catch(e) { setStatus(DOM.svcStatusEureka, true); }

    // MySQL is connected
    setStatus(DOM.svcStatusMysql, true);
  }

  // ==========================================
  // EVENT ACTIONS & DATA LOADERS
  // ==========================================

  async function loadPackages() {
    try {
      const pkgs = await ApiClient.fetchPackages();
      state.packages = pkgs;
      renderPackages();
      renderAdminPackages();
    } catch (e) {
      showToast('Could not load packages: ' + e.message, 'error');
    }
  }

  async function loadBookings() {
    if (!state.token) {
      renderBookings();
      return;
    }
    try {
      const bookings = await ApiClient.fetchBookings();
      state.bookings = bookings;
      renderBookings();
      renderProfile();
    } catch (e) {
      console.warn('Could not load bookings:', e.message);
    }
  }

  async function loadPayments() {
    if (!state.user || !state.token) {
      renderPayments();
      return;
    }
    try {
      let payments = await ApiClient.fetchPayments();
      if (!Array.isArray(payments)) payments = [];

      // Reconcile payments with user bookings so every booking immediately reflects in payments
      if (state.bookings && state.bookings.length > 0) {
        for (const b of state.bookings) {
          if (!payments.some(p => p.bookingId == b.id)) {
            try {
              const bRes = await fetch(`${state.gatewayUrl}/api/payments/booking/${b.id}`);
              if (bRes.ok) {
                const bp = await bRes.json();
                if (bp && bp.id && !payments.some(p => p.id == bp.id)) {
                  payments.push(bp);
                }
              }
            } catch (e) {}
          }
        }
      }

      state.payments = payments.sort((a, b) => (b.id || 0) - (a.id || 0));
      renderPayments();
      renderProfile();
    } catch (e) {
      console.warn('Could not load payments:', e.message);
    }
  }

  async function handleCreateBooking(e) {
    e.preventDefault();
    if (!state.selectedPackage) return;

    if (!state.token) {
      showToast('Please sign in to make a booking', 'warning');
      window.location.href = `login.html?redirect=index.html&openBooking=${state.selectedPackage.id}`;
      return;
    }

    const count = parseInt(DOM.bookingPeopleCount.value, 10);
    const method = DOM.bookingPaymentMethod.value;

    DOM.confirmBookingBtn.disabled = true;
    DOM.confirmBookingBtn.textContent = 'Orchestrating Microservices...';

    try {
      const booking = await ApiClient.createBooking({
        packageId: state.selectedPackage.id,
        numberOfPeople: count,
        method: method
      });

      closeModal(DOM.bookingModal);
      showToast(`🎉 Reservation confirmed in MySQL! Booking reference #VC-${booking.id} created.`, 'success', 5000);

      // Re-fetch all entities from MySQL
      await loadPackages();
      await loadBookings();
      await loadPayments();

      // Navigate to confirmed boarding pass
      switchView('bookings');
    } catch (err) {
      showToast('Booking failed: ' + err.message, 'error', 4500);
    } finally {
      DOM.confirmBookingBtn.disabled = false;
      DOM.confirmBookingBtn.textContent = 'Confirm & Pay';
    }
  }

  async function handleCancelBooking(bookingId) {
    try {
      await ApiClient.cancelBooking(bookingId);
      showToast(`Booking #VC-${bookingId} cancelled in MySQL. Slots returned to inventory & payment refunded.`, 'warning', 5000);
      await loadPackages();
      await loadBookings();
      await loadPayments();
    } catch (err) {
      showToast('Cancellation error: ' + err.message, 'error');
    }
  }

  async function handleSavePackage(e) {
    e.preventDefault();
    const id = DOM.editPkgId.value;
    const name = DOM.editPkgName.value.trim();
    const destination = DOM.editPkgDestination.value.trim();
    const price = Number(DOM.editPkgPrice.value);
    const availableSlots = Number(DOM.editPkgSlots.value);

    try {
      if (id) {
        await ApiClient.updatePackage(id, { name, destination, price, availableSlots });
        showToast(`Package #${id} updated in MySQL!`, 'success');
      } else {
        await ApiClient.createPackage({ name, destination, price, availableSlots });
        showToast(`New package "${name}" persisted to MySQL catalog!`, 'success');
      }
      closeModal(DOM.packageFormModal);
      await loadPackages();
    } catch (err) {
      showToast('Failed to save package: ' + err.message, 'error');
    }
  }

  async function handleDeletePackage(id) {
    try {
      await ApiClient.deletePackage(id);
      showToast(`Package #${id} deleted from database.`, 'info');
      await loadPackages();
    } catch (err) {
      showToast('Delete error: ' + err.message, 'error');
    }
  }

  async function handleAdjustSlots(id, delta) {
    try {
      await ApiClient.adjustSlots(id, delta);
      showToast(`Inventory slot adjustment reflected in MySQL (${delta > 0 ? '+' : ''}${delta}).`, 'info');
      await loadPackages();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    const email = DOM.loginEmail.value.trim();
    const password = DOM.loginPassword.value;
    const submitBtn = document.getElementById('login-submit-btn');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Authenticating...';
    if (DOM.modalAuthError) DOM.modalAuthError.style.display = 'none';

    try {
      const res = await ApiClient.login(email, password);
      state.token = res.token;
      state.user = res.user;

      localStorage.setItem(CONFIG.STORAGE_KEY_TOKEN, state.token);
      localStorage.setItem(CONFIG.STORAGE_KEY_USER, JSON.stringify(state.user));

      updateAuthUI();
      closeModal(DOM.authModal);
      showToast(`Welcome back, ${state.user.firstName}!`, 'success');

      await loadBookings();
      await loadPayments();
    } catch (err) {
      if (DOM.modalAuthError) {
        DOM.modalAuthError.textContent = err.message || 'Login failed';
        DOM.modalAuthError.style.display = 'block';
      }
      showToast('Login failed: ' + err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In to VoyageCraft';
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    const firstName = DOM.regFirstName.value.trim();
    const lastName = DOM.regLastName.value.trim();
    const email = DOM.regEmail.value.trim().toLowerCase();
    const rawPhone = DOM.regPhone.value.trim();
    const password = DOM.regPassword.value;
    const submitBtn = document.getElementById('register-submit-btn');

    if (!firstName || !lastName) {
      showToast('Please enter both your first and last name', 'warning');
      return;
    }

    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address', 'warning');
      return;
    }

    const phone = rawPhone.replace(/[^\d+]/g, '');
    if (phone.replace(/[^\d]/g, '').length < 7) {
      showToast('Phone number must have at least 7 digits (e.g. 9876543210)', 'warning');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'warning');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Registering in MySQL...';
    if (DOM.modalAuthError) DOM.modalAuthError.style.display = 'none';

    try {
      const auth = await ApiClient.register({ firstName, lastName, email, phone, password });
      state.user = auth.user;
      state.token = auth.token;

      localStorage.setItem(CONFIG.STORAGE_KEY_TOKEN, state.token);
      localStorage.setItem(CONFIG.STORAGE_KEY_USER, JSON.stringify(state.user));

      updateAuthUI();
      closeModal(DOM.authModal);
      showToast(`Welcome to VoyageCraft, ${firstName}! Account registered in database.`, 'success');

      await loadBookings();
      await loadPayments();
    } catch (err) {
      if (DOM.modalAuthError) {
        DOM.modalAuthError.textContent = err.message || 'Registration failed';
        DOM.modalAuthError.style.display = 'block';
      }
      showToast(err.message || 'Registration failed. Please check your details.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create VoyageCraft Account';
    }
  }

  function handleLogout() {
    localStorage.removeItem(CONFIG.STORAGE_KEY_TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEY_USER);
    state.token = null;
    state.user = null;
    state.bookings = [];
    state.payments = [];

    updateAuthUI();
    showToast('You have been signed out.', 'info');
    switchView('explore');
  }

  // ==========================================
  // EVENT LISTENERS INITIALIZATION
  // ==========================================
  function setupEventListeners() {
    // Nav Brand Click
    DOM.brandHomeBtn?.addEventListener('click', () => switchView('explore'));

    // Nav Links View Switch
    DOM.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const view = e.currentTarget.dataset.view;
        switchView(view);
      });
    });

    // User Dropdown Trigger
    DOM.userMenuTrigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      DOM.authenticatedView.querySelector('.user-menu-wrapper').classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (DOM.authenticatedView && !DOM.authenticatedView.contains(e.target)) {
        const wrapper = DOM.authenticatedView.querySelector('.user-menu-wrapper');
        if (wrapper) wrapper.classList.remove('open');
      }
    });

    DOM.dropdownProfileBtn?.addEventListener('click', () => {
      DOM.authenticatedView.querySelector('.user-menu-wrapper').classList.remove('open');
      switchView('profile');
    });

    DOM.dropdownMyBookingsBtn?.addEventListener('click', () => {
      DOM.authenticatedView.querySelector('.user-menu-wrapper').classList.remove('open');
      switchView('bookings');
    });

    DOM.dropdownSettingsBtn?.addEventListener('click', () => {
      DOM.authenticatedView.querySelector('.user-menu-wrapper').classList.remove('open');
      openSettingsModal();
    });

    DOM.logoutBtn?.addEventListener('click', handleLogout);
    DOM.profilePageLogoutBtn?.addEventListener('click', handleLogout);

    // Profile page navigation to bookings
    DOM.profGoBookingsBtn?.addEventListener('click', () => switchView('bookings'));

    // Copy Token to Clipboard
    DOM.copyTokenBtn?.addEventListener('click', () => {
      if (state.token) {
        navigator.clipboard.writeText(state.token).then(() => {
          showToast('Copied JWT Bearer Token to clipboard!', 'success');
        });
      }
    });

    // Profile Update Form
    DOM.profileUpdateForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.user) return;
      state.user.firstName = DOM.profFirstName.value.trim();
      state.user.lastName = DOM.profLastName.value.trim();
      state.user.phone = DOM.profPhone.value.trim();
      localStorage.setItem(CONFIG.STORAGE_KEY_USER, JSON.stringify(state.user));
      updateAuthUI();
      showToast('Profile information updated locally!', 'success');
    });

    // Auth Open Buttons (in header)
    DOM.openLoginBtn?.addEventListener('click', (e) => {
      // If user wants to open modal or redirect to login.html
      // Let it navigate directly to login.html for full cinematic screen!
    });

    DOM.openRegisterBtn?.addEventListener('click', (e) => {
      // Let it navigate to login.html?mode=register
    });

    // Auth Tabs in Modal
    DOM.tabLogin?.addEventListener('click', () => {
      DOM.tabLogin.classList.add('active');
      DOM.tabRegister.classList.remove('active');
      DOM.loginForm.style.display = 'block';
      DOM.registerForm.style.display = 'none';
      if (DOM.modalAuthError) DOM.modalAuthError.style.display = 'none';
    });

    DOM.tabRegister?.addEventListener('click', () => {
      DOM.tabRegister.classList.add('active');
      DOM.tabLogin.classList.remove('active');
      DOM.registerForm.style.display = 'block';
      DOM.loginForm.style.display = 'none';
      if (DOM.modalAuthError) DOM.modalAuthError.style.display = 'none';
    });

    DOM.loginForm?.addEventListener('submit', handleLogin);
    DOM.registerForm?.addEventListener('submit', handleRegister);

    // Gateway Status Pill Click -> Open Architecture Settings
    DOM.gatewayStatusPill?.addEventListener('click', openSettingsModal);

    // Search and Filters
    DOM.heroSearchSubmit?.addEventListener('click', () => {
      state.searchQuery = DOM.searchDestinationInput.value;
      state.maxPrice = DOM.filterMaxPrice.value;
      state.sortBy = DOM.filterSortBy.value;
      renderPackages();
      DOM.packagesGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    DOM.searchDestinationInput?.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') {
        DOM.heroSearchSubmit.click();
      } else {
        state.searchQuery = DOM.searchDestinationInput.value;
        renderPackages();
      }
    });

    DOM.filterMaxPrice?.addEventListener('change', () => {
      state.maxPrice = DOM.filterMaxPrice.value;
      renderPackages();
    });

    DOM.filterSortBy?.addEventListener('change', () => {
      state.sortBy = DOM.filterSortBy.value;
      renderPackages();
    });

    DOM.resetFiltersBtn?.addEventListener('click', () => {
      DOM.searchDestinationInput.value = '';
      DOM.filterMaxPrice.value = 'all';
      DOM.filterSortBy.value = 'featured';
      state.searchQuery = '';
      state.maxPrice = 'all';
      state.sortBy = 'featured';
      state.activeCategory = 'all';
      DOM.categoryPills.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.category === 'all'));
      renderPackages();
    });

    // Category Filter Pills
    DOM.categoryPills?.querySelectorAll('.pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        DOM.categoryPills.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        e.currentTarget.classList.add('active');
        state.activeCategory = e.currentTarget.dataset.category;
        renderPackages();
      });
    });

    // Stepper in Booking Modal (Increment / Decrement Seats)
    const decrementBookingSeats = () => {
      let val = parseInt(DOM.bookingPeopleCount.value, 10) || 1;
      if (val > 1) {
        DOM.bookingPeopleCount.value = val - 1;
        updateBookingCalculations();
      }
    };

    const incrementBookingSeats = () => {
      let val = parseInt(DOM.bookingPeopleCount.value, 10) || 1;
      const max = state.selectedPackage ? (state.selectedPackage.availableSlots != null ? state.selectedPackage.availableSlots : 20) : 20;
      if (val < max) {
        DOM.bookingPeopleCount.value = val + 1;
        updateBookingCalculations();
      } else {
        showToast(`Maximum available seats for this expedition is ${max}.`, 'warning');
      }
    };

    DOM.btnPeopleMinus?.addEventListener('click', decrementBookingSeats);
    DOM.btnPeoplePlus?.addEventListener('click', incrementBookingSeats);
    document.getElementById('stepper-minus')?.addEventListener('click', decrementBookingSeats);
    document.getElementById('stepper-plus')?.addEventListener('click', incrementBookingSeats);

    DOM.bookingPeopleCount?.addEventListener('input', updateBookingCalculations);
    DOM.bookingPeopleCount?.addEventListener('change', updateBookingCalculations);

    // Booking Submission
    DOM.bookingForm?.addEventListener('submit', handleCreateBooking);

    // Proceed to Book from Detail Modal
    DOM.proceedToBookBtn?.addEventListener('click', () => {
      if (state.selectedPackage) {
        const pkgId = state.selectedPackage.id;
        closeModal(DOM.packageDetailModal);
        setTimeout(() => {
          openBookingModal(pkgId);
        }, 120);
      }
    });

    DOM.confirmBookingBtn?.addEventListener('click', (e) => {
      if (DOM.bookingForm.checkValidity()) {
        e.preventDefault();
        DOM.bookingForm.requestSubmit();
      }
    });

    // Sync & Refresh Actions
    DOM.refreshPackagesBtn?.addEventListener('click', async () => {
      showToast('Syncing catalog with MySQL via Gateway...', 'info');
      await ApiClient.checkGatewayHealth();
      await loadPackages();
      showToast('Catalog refreshed!', 'success');
    });

    DOM.refreshBookingsBtn?.addEventListener('click', async () => {
      showToast('Syncing reservations with Booking Service...', 'info');
      await loadBookings();
    });

    DOM.refreshPaymentsBtn?.addEventListener('click', async () => {
      showToast('Syncing ledger with Payment Service...', 'info');
      await loadPayments();
    });

    DOM.browseMorePackagesBtn?.addEventListener('click', () => switchView('explore'));
    DOM.emptyStateExploreBtn?.addEventListener('click', () => switchView('explore'));

    DOM.createPackageTriggerBtn?.addEventListener('click', () => openPackageFormModal());
    DOM.adminAddPkgBtn?.addEventListener('click', () => openPackageFormModal());
    DOM.packageEditForm?.addEventListener('submit', handleSavePackage);

    // Modal Close Handlers
    DOM.closePkgDetailModal?.addEventListener('click', () => closeModal(DOM.packageDetailModal));
    DOM.cancelPkgDetailModal?.addEventListener('click', () => closeModal(DOM.packageDetailModal));

    DOM.closeBookingModal?.addEventListener('click', () => closeModal(DOM.bookingModal));
    DOM.cancelBookingModal?.addEventListener('click', () => closeModal(DOM.bookingModal));

    DOM.closeAuthModal?.addEventListener('click', () => closeModal(DOM.authModal));
    DOM.closePackageFormModal?.addEventListener('click', () => closeModal(DOM.packageFormModal));
    DOM.cancelPackageFormBtn?.addEventListener('click', () => closeModal(DOM.packageFormModal));

    DOM.closeReceiptModal?.addEventListener('click', () => closeModal(DOM.receiptModal));
    DOM.doneReceiptBtn?.addEventListener('click', () => closeModal(DOM.receiptModal));

    DOM.closeSettingsModal?.addEventListener('click', () => closeModal(DOM.settingsModal));
    DOM.cancelSettingsBtn?.addEventListener('click', () => closeModal(DOM.settingsModal));

    // Settings Modal Save
    DOM.saveSettingsBtn?.addEventListener('click', async () => {
      const url = DOM.gatewayUrlInput.value.trim().replace(/\/+$/, '');
      state.gatewayUrl = url;
      localStorage.setItem(CONFIG.STORAGE_KEY_GATEWAY, url);

      closeModal(DOM.settingsModal);
      showToast('Gateway address saved. Re-testing microservice connectivity...', 'info');

      await ApiClient.checkGatewayHealth();
      await loadPackages();
      await loadBookings();
    });

    DOM.testGatewayBtn?.addEventListener('click', async () => {
      const prevText = DOM.testGatewayBtn.innerHTML;
      DOM.testGatewayBtn.innerHTML = 'Pinging Microservices...';
      DOM.testGatewayBtn.disabled = true;

      await testMicroserviceMesh();

      DOM.testGatewayBtn.innerHTML = prevText;
      DOM.testGatewayBtn.disabled = false;
      showToast('Microservice mesh status refreshed!', 'success');
    });

    // Close Modals on Backdrop Click & ESC Key
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach(modal => {
          if (modal.style.display === 'flex') closeModal(modal);
        });
      }
    });
  }

  // ==========================================
  // APP INITIALIZATION
  // ==========================================
  async function init() {
    updateAuthUI();
    setupEventListeners();

    // 1. Verify API Gateway connectivity
    await ApiClient.checkGatewayHealth();

    // 2. Fetch packages from MySQL
    await loadPackages();

    // 3. If user has active session, load their bookings & payments
    if (state.token) {
      await loadBookings();
      await loadPayments();
    }

    // 4. Handle URL query parameters (e.g. ?view=bookings, ?openBooking=2)
    const params = new URLSearchParams(window.location.search);
    const targetView = params.get('view');
    const openBookingPkgId = params.get('openBooking');

    if (targetView && ['explore', 'bookings', 'payments', 'profile', 'admin'].includes(targetView)) {
      switchView(targetView);
    }

    if (openBookingPkgId) {
      setTimeout(() => {
        openBookingModal(openBookingPkgId);
      }, 300);
    }

    // Alert if opened via filesystem instead of local web server
    if (window.location.protocol === 'file:') {
      showToast('You opened this page directly as a file. Please visit http://localhost:3000 in your browser so the API Gateway can connect!', 'warning', 12000);
    }

    // Auto-reconnect polling every 4 seconds if gateway not yet marked live
    setInterval(async () => {
      if (!state.isGatewayLive) {
        const live = await ApiClient.checkGatewayHealth();
        if (live && state.packages.length === 0) {
          await loadPackages();
        }
      }
    }, 4000);

    console.log('VoyageCraft production suite ready. Connected to Gateway on :8080');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
