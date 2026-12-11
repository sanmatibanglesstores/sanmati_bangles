import { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { orderService } from '../services/orderService';
import { LABELS } from '../utils/constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('avani_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('avani_token') || null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('avani_token')));
  const [settings, setSettings] = useState({
    shopName: 'Avani Jewellers & Sanmati Bangle Stores',
    tagline: 'Wholesale & retail sellers of guaranteed jewellery and bangles',
    phones: ['9424565963', '9407120329'],
    whatsappNumber: '919424565963',
    address: '75, Shubham Palace, Indore (M.P.)',
    shippingCharge: 60,
    freeShippingAbove: 999,
    codEnabled: true,
    upiEnabled: false,
    minCodOrderAmount: 0,
  });
  const [lang, setLang] = useState(() => localStorage.getItem('avani_lang') || 'en');

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'hi' : 'en';
      localStorage.setItem('avani_lang', next);
      return next;
    });
  };

  const t = LABELS[lang] || LABELS.en;

  const refreshSettings = useCallback(async () => {
    try {
      const data = await orderService.getSettings();
      if (data) setSettings(data);
    } catch {
      // Fallback to default settings if offline
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    if (settings?.shopName) {
      document.title = `${settings.shopName} | The Art of Indian Adornment`;
    }
  }, [settings?.shopName]);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await authService.getMe();
        setUser(data.user);
        localStorage.setItem('avani_user', JSON.stringify(data.user));
      } catch {
        localStorage.removeItem('avani_token');
        localStorage.removeItem('avani_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token]);

  const saveSession = (nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem('avani_user', JSON.stringify(nextUser));
    localStorage.setItem('avani_token', nextToken);
  };

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    saveSession(data.user, data.token);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    saveSession(data.user, data.token);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('avani_token');
    localStorage.removeItem('avani_user');
    setToken(null);
    setUser(null);
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('avani_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        settings,
        refreshSettings,
        lang,
        toggleLang,
        t,
        login,
        register,
        logout,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
