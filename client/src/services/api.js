// Helper file for talking to our backend.
// Pages import these functions instead of calling fetch themselves.

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';
export const TOKEN_KEY = 'blogsphere_token';

// If the API url is a full url we can also use its origin to build image urls.
let API_ORIGIN = '';
if (/^https?:\/\//i.test(API_BASE)) {
  try {
    API_ORIGIN = new URL(API_BASE).origin;
  } catch (e) {
    API_ORIGIN = '';
  }
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

async function request(path, options) {
  if (!options) options = {};

  let method = options.method || 'GET';
  let body = options.body;
  let auth = true;
  if (options.auth === false) auth = false;

  let headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let token = getToken();
  if (auth && token) {
    headers.Authorization = 'Bearer ' + token;
  }

  // Don't wait forever if the server is not responding.
  let controller = new AbortController();
  let timer = setTimeout(function () {
    controller.abort();
  }, 15000);

  let res;
  try {
    res = await fetch(API_BASE + path, {
      method: method,
      headers: headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (networkErr) {
    clearTimeout(timer);
    let timedOut = networkErr.name === 'AbortError';
    let message;
    if (timedOut) {
      message = 'The server is taking too long. Please try again.';
    } else {
      message = 'Cannot reach the server. Is the API running?';
    }
    let err = new Error(message);
    err.status = 0;
    throw err;
  }
  clearTimeout(timer);

  let payload = null;
  try {
    payload = await res.json();
  } catch (e) {
    // Some responses don't have a body, so just leave payload null.
    payload = null;
  }

  if (!res.ok || (payload && payload.success === false)) {
    let message = 'Something went wrong. Please try again.';
    if (payload && payload.message) {
      message = payload.message;
    } else if (res.status === 401) {
      message = 'Please log in to continue.';
    }
    let err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return payload;
}

async function upload(path, formData) {
  let headers = {};
  let token = getToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  let controller = new AbortController();
  let timer = setTimeout(function () {
    controller.abort();
  }, 60000);

  let res;
  try {
    res = await fetch(API_BASE + path, {
      method: 'POST',
      headers: headers,
      body: formData,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch (e) {
    payload = null;
  }

  if (!res.ok || (payload && payload.success === false)) {
    let message = 'Upload failed. Please try again.';
    if (payload && payload.message) {
      message = payload.message;
    } else if (res.status === 401) {
      message = 'Please log in to continue.';
    }
    let err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return payload;
}

export function mediaUrl(url) {
  if (!url) return '';

  // Already a full url (or a data/blob url), leave it alone.
  if (/^(https?:)?\/\//.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }

  // Uploaded files live on the backend, so point them at the API origin.
  if (API_ORIGIN && url.startsWith('/uploads/')) {
    return API_ORIGIN + url;
  }

  return url;
}

export const api = {
  get: function (path, opts) {
    opts = Object.assign({}, opts, { method: 'GET' });
    return request(path, opts);
  },
  post: function (path, body, opts) {
    opts = Object.assign({}, opts, { method: 'POST', body: body });
    return request(path, opts);
  },
  put: function (path, body, opts) {
    opts = Object.assign({}, opts, { method: 'PUT', body: body });
    return request(path, opts);
  },
  patch: function (path, body, opts) {
    opts = Object.assign({}, opts, { method: 'PATCH', body: body });
    return request(path, opts);
  },
  del: function (path, opts) {
    opts = Object.assign({}, opts, { method: 'DELETE' });
    return request(path, opts);
  },
  upload: upload,
};

export function qs(params) {
  if (!params) params = {};

  let search = new URLSearchParams();
  let keys = Object.keys(params);
  for (let i = 0; i < keys.length; i++) {
    let key = keys[i];
    let value = params[key];
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      search.set(key, value);
    }
  }

  let str = search.toString();
  if (str) {
    return '?' + str;
  }
  return '';
}
