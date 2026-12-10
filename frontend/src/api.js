const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

let refreshPromise = null;

async function refreshAccessToken() {
  const refresh = localStorage.getItem('refresh_token');
  if (!refresh) return null;

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/api/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.access) {
          throw new Error('Session expired');
        }

        localStorage.setItem('access_token', data.access);
        if (data.refresh) {
          localStorage.setItem('refresh_token', data.refresh);
        }
        return data.access;
      })
      .catch(() => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

async function apiRequest(endpoint, options = {}, config = {}) {
  const requestUrl = /^https?:\/\//i.test(endpoint)
    ? endpoint
    : `${API_BASE_URL}${endpoint}`;

  const makeRequest = (accessToken) => {
    const headers = {
      ...(options.body instanceof FormData
        ? {}
        : { 'Content-Type': 'application/json' }),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options.headers,
    };

    return fetch(requestUrl, {
      ...options,
      headers,
    });
  };

  let token = config.includeAuth === false
    ? null
    : localStorage.getItem('access_token');

  let response = await makeRequest(token);

  const isTokenEndpoint =
    requestUrl.includes('/api/token/') ||
    requestUrl.includes('/api/users/google-login/');

  if (
    response.status === 401 &&
    config.includeAuth !== false &&
    token &&
    !isTokenEndpoint
  ) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await makeRequest(newToken);
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const firstError = (value) =>
      Array.isArray(value) ? value[0] : value;

    const usernameError = firstError(data.username);
    const emailError = firstError(data.email);

    const message =
      (typeof usernameError === 'string' &&
        /already|exists|unique/i.test(usernameError)
        ? 'Username already exists. Please choose another.'
        : null) ||
      (typeof emailError === 'string' &&
        /already|exists|unique/i.test(emailError)
        ? 'Email already registered. Please use another email.'
        : null) ||
      data.error ||
      data.detail ||
      data.message ||
      Object.values(data).map(firstError).find(
        (value) => typeof value === 'string' && value
      ) ||
      'Something went wrong. Please try again.';

    throw new Error(config.forceErrorMessage || message);
  }

  return data;
}

export async function getMedicines() {
  let url = '/api/medicines/';
  const allMedicines = [];

  while (url) {
    const data = await apiRequest(url);
    allMedicines.push(...(data.results || []));
    url = data.next;
  }

  return {
    count: allMedicines.length,
    results: allMedicines,
  };
}

export async function loginUser(username, password) {
  return apiRequest('/api/token/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }, {
    includeAuth: false,
    forceErrorMessage: 'Invalid username or password',
  });
}

export async function logoutUser() {
  const refresh = localStorage.getItem('refresh_token');

  if (!refresh) return;

  return apiRequest('/api/logout/', {
    method: 'POST',
    body: JSON.stringify({ refresh }),
  });
}

export async function getUserProfile() {
  return apiRequest('/api/users/profile/');
}

export async function getCart() {
  return apiRequest('/api/cart/');
}

export async function addToCart(medicineId, quantity = 1) {
  return apiRequest('/api/cart/add/', {
    method: 'POST',
    body: JSON.stringify({
      medicine_id: medicineId,
      quantity,
    }),
  });
}

export async function updateCartItem(itemId, quantity) {
  return apiRequest(`/api/cart/item/${itemId}/`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(itemId) {
  return apiRequest(`/api/cart/item/${itemId}/remove/`, {
    method: 'DELETE',
  });
}

export async function checkoutOrder(orderData) {
  return apiRequest('/api/orders/checkout/', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
}

export async function getOrders() {
  return apiRequest('/api/orders/');
}


export async function getOrder(orderId) {
  return apiRequest(`/api/orders/${orderId}/`);
}

export async function cancelOrder(orderId) {
  return apiRequest(`/api/orders/${orderId}/cancel/`, {
    method: 'POST',
  });
}

export async function bulkUploadMedicines(file) {
  const formData = new FormData();
  formData.append('file', file);

  return apiRequest('/api/medicines/bulk-upload/', {
    method: 'POST',
    body: formData,
  });
}

export async function getMedicineReviews(medicineId) {
  return apiRequest(`/api/medicines/${medicineId}/reviews/`);
}

export async function submitMedicineReview(medicineId, reviewData) {
  return apiRequest(`/api/medicines/${medicineId}/reviews/`, {
    method: 'POST',
    body: JSON.stringify(reviewData),
  });
}

export async function getPharmacyDashboard() {
  return apiRequest('/api/pharmacy/dashboard/');
}

export async function getMyMedicines() {
  return apiRequest('/api/pharmacy/medicines/');
}

export async function addPharmacyMedicine(medicineData) {
  return apiRequest('/api/pharmacy/medicines/add/', {
    method: 'POST',
    body: JSON.stringify(medicineData),
  });
}

export async function updatePharmacyMedicine(medicineId, medicineData) {
  return apiRequest(`/api/pharmacy/medicines/${medicineId}/update/`, {
    method: 'PATCH',
    body: JSON.stringify(medicineData),
  });
}

export async function deletePharmacyMedicine(medicineId) {
  return apiRequest(`/api/pharmacy/medicines/${medicineId}/delete/`, {
    method: 'DELETE',
  });
}

export async function updatePharmacyOrderStatus(orderItemId, status) {
  return apiRequest(`/api/pharmacy/orders/${orderItemId}/status/`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function registerCustomer(username, email, password, userType) {
  return apiRequest('/api/users/register/', {
    method: 'POST',
    body: JSON.stringify({
      username,
      email,
      password,
      user_type: userType,
    }),
  });
}

export async function googleLogin(credential) {
  return apiRequest('/api/users/google-login/', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  });
}


export async function requestPasswordReset(email) {
  return apiRequest('/api/users/password-reset/', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function confirmPasswordReset(uid, token, password) {
  return apiRequest('/api/users/password-reset/confirm/', {
    method: 'POST',
    body: JSON.stringify({ uid, token, password }),
  });
}


export async function updateDemoPassword(username, password) {
  return apiRequest('/api/users/password-reset/demo/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}
