import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth';
import { getErrorMessage } from '../api/errors';
import { useToast } from '../context/ToastContext';

interface AuthContextType {
  user: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDemo: boolean;
  login: (usr: string, pwd: string) => Promise<void>;
  logout: () => Promise<void>;
  enterDemoMode: () => void;
  checkSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [user, setUser] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const checkSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const loggedUser = await authApi.getLoggedUser();
      if (loggedUser) {
        setUser(loggedUser);
        setIsDemo(false);
      } else {
        setUser(null);
        setIsDemo(false);
      }
    } catch (error) {
      setUser(null);
      setIsDemo(false);
      showToast(getErrorMessage(error, 'Could not verify your session.'), 'error', 'Session check failed');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const login = async (usr: string, pwd: string): Promise<void> => {
    setIsLoading(true);
    try {
      await authApi.login(usr, pwd);
      const loggedUser = await authApi.getLoggedUser();
      setUser(loggedUser || usr);
      setIsDemo(false);
    } catch (err) {
      setUser(null);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const enterDemoMode = () => {
    setUser('Administrator (Preview Mode)');
    setIsDemo(true);
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      if (!isDemo) {
        await authApi.logout();
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not sign out from the backend.'), 'error', 'Logout failed');
    } finally {
      setUser(null);
      setIsDemo(false);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isDemo,
        login,
        logout,
        enterDemoMode,
        checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
