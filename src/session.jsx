import { createContext, useContext, useEffect, useState } from "react";
import * as api from "./api";

const SessionContext = createContext(null);

export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }) {
  const [session, setSession] = useState({ user: null });
  const [loading, setLoading] = useState(true);

  const setUser = (user) => setSession((current) => ({ ...current, user }));

  useEffect(() => {
    api
      .getSession()
      .then(setSession)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const signIn = async (role) => {
    const { user } = await api.signIn(role);
    setUser(user);
  };

  const signOut = async () => {
    await api.signOut();
    setUser(null);
  };

  return (
    <SessionContext.Provider
      value={{ ...session, loading, setUser, signIn, signOut }}
    >
      {children}
    </SessionContext.Provider>
  );
}
