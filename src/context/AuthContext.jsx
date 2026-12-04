import { createContext, useContext, useMemo, useCallback, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient.js';
import { session, store } from '../services/storage.js';
import { getUsers, isRestricted } from '../services/userService.js';
import { useSync } from '../hooks/useSync.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const checkIsAdmin = (name, email, username) => {
  const cleanName = (name || '').trim().toLowerCase();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanUsername = (username || '').trim().toLowerCase();
  return (
    cleanName === 'abdallah ahmed' ||
    cleanEmail === 'abdallahahmed12mk@gmail.com' ||
    cleanUsername === 'abdallahahmed'
  );
};

export function AuthProvider({ children }) {
  const [cloudUser, setCloudUser] = useState(null);
  const [localUserId, setLocalUserId] = useState(() => session.get()?.userId ?? null);
  const [loading, setLoading] = useState(true);

  const localUsers = useSync(getUsers);

  const fetchProfile = useCallback(async (authUser) => {
    if (!authUser) {
      setCloudUser(null);
      return null;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (profile?.is_restricted) {
      await supabase.auth.signOut();
      setCloudUser(null);
      return null;
    }

    const userName = profile?.name || authUser.user_metadata?.name || 'Abdallah Ahmed';
    const userUsername = profile?.username || authUser.user_metadata?.username || authUser.email.split('@')[0];
    const isAdminUser = profile?.role === 'admin' || checkIsAdmin(userName, authUser.email, userUsername);

    const fullUser = {
      id: authUser.id,
      email: authUser.email,
      username: userUsername,
      name: userName,
      city: profile?.city || authUser.user_metadata?.city || 'Cairo',
      interests: profile?.interests || authUser.user_metadata?.interests || [],
      role: isAdminUser ? 'admin' : (profile?.role || 'user'),
      canOrganize: isAdminUser ? true : (profile?.can_organize || false),
    };

    setCloudUser(fullUser);
    return fullUser;
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: sbSession } }) => {
      fetchProfile(sbSession?.user ?? null).finally(() => setLoading(false));
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sbSession) => {
      fetchProfile(sbSession?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const login = useCallback(async (identifier, password) => {
    const cleanId = identifier.trim().toLowerCase().replace(/^@/, '');

    const matchedLocal = localUsers.find(
      (u) =>
        (u.email?.toLowerCase() === cleanId || u.username?.toLowerCase() === cleanId) &&
        !isRestricted(u)
    );

    if (matchedLocal) {
      if (matchedLocal.password && matchedLocal.password !== password) {
        throw new Error('Invalid username or password');
      }
      session.set({ userId: matchedLocal.id });
      setLocalUserId(matchedLocal.id);
      return matchedLocal;
    }

    let loginEmail = identifier.trim();

    if (!loginEmail.includes('@')) {
      const { data: foundProfile } = await supabase
        .from('profiles')
        .select('email')
        .ilike('username', cleanId)
        .single();

      if (!foundProfile?.email) throw new Error('Invalid username or password');
      loginEmail = foundProfile.email;
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail, password });
    if (error) throw new Error('Invalid username or password');

    const profile = await fetchProfile(data.user);
    if (!profile) throw new Error('This account is restricted');
    return profile;
  }, [fetchProfile, localUsers]);

  const register = useCallback(async ({ email, password, name, username, city, interests }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, username, city, interests } },
    });
    if (error) throw new Error(error.message);

    if (data.user) {
      const userName = name || email.split('@')[0];
      const userUsername = username || email.split('@')[0];
      const isAdminUser = checkIsAdmin(userName, email, userUsername);

      await supabase.from('profiles').insert({
        id: data.user.id,
        email,
        username: userUsername,
        name: userName,
        city: city || 'Cairo',
        interests: interests || [],
        role: isAdminUser ? 'admin' : 'user',
        can_organize: isAdminUser,
      });
      return await fetchProfile(data.user);
    }
  }, [fetchProfile]);

  const loginAs = useCallback((u) => {
    session.set({ userId: u.id });
    setLocalUserId(u.id);
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    session.clear();
    setCloudUser(null);
    setLocalUserId(null);
  }, []);

  const resetData = useCallback(async () => {
    await supabase.auth.signOut();
    store.resetAll();
    session.clear();
    window.location.assign('/');
  }, []);

  const becomeOrganizer = useCallback(async () => {
    if (!cloudUser) return;
    await supabase
      .from('profiles')
      .update({ can_organize: true })
      .eq('id', cloudUser.id);
    setCloudUser((prev) => (prev ? { ...prev, canOrganize: true } : null));
  }, [cloudUser]);

  const localUser = localUsers.find((u) => u.id === localUserId && !isRestricted(u)) ?? null;
  const user = localUser || cloudUser;

  const role = user ? (user.role === 'admin' ? 'admin' : user.canOrganize ? 'organizer' : 'user') : 'guest';

  const value = useMemo(
    () => ({ user, role, loading, isAuthenticated: !!user, login, register, loginAs, logout, resetData, becomeOrganizer }),
    [user, role, loading, login, register, loginAs, logout, resetData, becomeOrganizer]
  );

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
}