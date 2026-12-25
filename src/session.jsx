import { createContext, useContext, useEffect, useState } from "react";
import * as api from "./api";

const SessionContext = createContext(null);

export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }) {
  const [session, setSession] = useState({ user: null, students: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getSession()
      .then(setSession)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const signIn = async (role) => setSession(await api.signIn(role));

  const signOut = async () => {
    await api.signOut();
    setSession((current) => ({ ...current, user: null }));
  };

  return (
    <SessionContext.Provider value={{ ...session, loading, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}
