import { createContext, useContext, useEffect, useState } from 'react';
import { api, TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider(props) {
  let children = props.children;
  let [user, setUser] = useState(null);
  let [token, setToken] = useState(function () {
    return localStorage.getItem(TOKEN_KEY);
  });
  let [initializing, setInitializing] = useState(function () {
    return Boolean(localStorage.getItem(TOKEN_KEY));
  });

  // On the first load, if a token is saved, ask the server who we are.
  useEffect(function () {
    async function bootstrap() {
      let stored = localStorage.getItem(TOKEN_KEY);
      if (!stored) {
        setInitializing(false);
        return;
      }

      try {
        let res = await api.get('/auth/me');
        setUser(res.data);
        setToken(stored);
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          // Token is old or invalid, so throw it away.
          localStorage.removeItem(TOKEN_KEY);
          setUser(null);
          setToken(null);
        } else {
          // Maybe the server is down, keep the token for next time.
          setToken(stored);
        }
      }

      setInitializing(false);
    }

    bootstrap();
  }, []);

  function persistSession(res) {
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  function login(email, password) {
    return api.post('/auth/login', { email: email, password: password }, { auth: false }).then(function (res) {
      return persistSession(res);
    });
  }

  function register(name, email, password, role) {
    if (role === undefined) {
      role = 'reader';
    }
    return api
      .post('/auth/register', { name: name, email: email, password: password, role: role }, { auth: false })
      .then(function (res) {
        return persistSession(res);
      });
  }

  function logout() {
    return api
      .post('/auth/logout', undefined)
      .catch(function () {
        // Even if the request fails, we still log out locally.
      })
      .then(function () {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      });
  }

  function refreshUser() {
    return api.get('/auth/me').then(function (res) {
      setUser(res.data);
      return res.data;
    });
  }

  function replaceToken(nextToken) {
    if (!nextToken) return;
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
  }

  function updateUser(patch) {
    setUser(function (prev) {
      if (!prev) {
        return prev;
      }
      return Object.assign({}, prev, patch);
    });
  }

  let isAdmin = false;
  if (user && user.role === 'admin') {
    isAdmin = true;
  }

  let value = {
    user: user,
    token: token,
    initializing: initializing,
    login: login,
    register: register,
    logout: logout,
    refreshUser: refreshUser,
    updateUser: updateUser,
    replaceToken: replaceToken,
    isAdmin: isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
