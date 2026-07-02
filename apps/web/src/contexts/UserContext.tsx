import { createContext, useContext } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';

type UserData = {
  token: string;
  user: { id: number; email: string; isAdmin: boolean } | null;
};

type UserContextType = {
  userData: UserData;
  setUserData: (data: UserData) => void;
};

const UserContext = createContext<UserContextType>({} as UserContextType);

const INITIAL_USER_DATA: UserData = { token: '', user: null };

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userData, setUserData] = useLocalStorage<UserData>('userData', INITIAL_USER_DATA);

  return <UserContext.Provider value={{ userData, setUserData }}>{children}</UserContext.Provider>;
}

export function useUser() {
  return useContext(UserContext);
}
