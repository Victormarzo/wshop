import { useUser } from '@/contexts/UserContext';

export default function useToken() {
  const { userData } = useUser();
  return userData.token;
}
