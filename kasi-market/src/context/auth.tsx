/**
 * 👤 Accounts & login — shared across the whole app.
 *
 * Any screen can call `useAuth()` to see who's logged in, or to log a person in,
 * sign them up, or log them out. There are two kinds of account: a **buyer**
 * (browses and buys) and a **seller** (also posts listings).
 *
 * For now everything is stored on THIS phone (AsyncStorage) so you can build and
 * test with real sign-up / login. It is a prototype store — passwords are kept
 * in plain text on the device and accounts are not shared between phones. When
 * we switch on Supabase later, we swap the storage in this one file and the
 * screens won't need to change (same as the cart & listings pattern).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { audience } from '@/data/audience';

export type Role = 'buyer' | 'seller';

/** The public info about a signed-in person (never carries the password). */
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Optional profile photo — a local image URI saved on this phone. */
  avatar?: string;
};

/** How an account is stored on the device (includes the password). */
type StoredAccount = User & { password: string };

/** Result of a sign-up / login attempt — friendly message on failure. */
export type AuthResult = { ok: true } | { ok: false; error: string };

type AuthContextValue = {
  /** The person currently logged in, or null if nobody is. */
  user: User | null;
  /** True while we're first reading saved login from the phone. */
  loading: boolean;
  signUp: (input: {
    name: string;
    email: string;
    password: string;
    role: Role;
    /** true if they ticked "keep me updated" — adds them to the mailing list. */
    marketingOptIn?: boolean;
  }) => Promise<AuthResult>;
  login: (input: { email: string; password: string }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  /** Update the signed-in person's name / email / photo (kept on this phone). */
  updateProfile: (input: {
    name: string;
    email: string;
    avatar?: string;
  }) => Promise<AuthResult>;
};

const ACCOUNTS_KEY = 'km_accounts_v1';
const CURRENT_USER_KEY = 'km_current_user_v1';

const AuthContext = createContext<AuthContextValue | null>(null);

async function readAccounts(): Promise<StoredAccount[]> {
  try {
    const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

async function writeAccounts(accounts: StoredAccount[]): Promise<void> {
  await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

const cleanEmail = (email: string) => email.trim().toLowerCase();
const looksLikeEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On app start, remember whoever was logged in last time.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(CURRENT_USER_KEY);
        if (raw) setUser(JSON.parse(raw) as User);
      } catch {
        // ignore — just start logged out
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistCurrent = async (u: User | null) => {
    setUser(u);
    if (u) await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(u));
    else await AsyncStorage.removeItem(CURRENT_USER_KEY);
  };

  const signUp: AuthContextValue['signUp'] = async ({
    name,
    email,
    password,
    role,
    marketingOptIn = false,
  }) => {
    const trimmedName = name.trim();
    const em = cleanEmail(email);

    if (!trimmedName) return { ok: false, error: 'Please enter your name.' };
    if (!looksLikeEmail(em))
      return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 6)
      return { ok: false, error: 'Password must be at least 6 characters.' };

    const accounts = await readAccounts();
    if (accounts.some((a) => a.email === em)) {
      return {
        ok: false,
        error: 'An account with this email already exists. Try logging in.',
      };
    }

    const account: StoredAccount = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      email: em,
      password,
      role,
    };
    await writeAccounts([account, ...accounts]);

    const { password: _pw, ...publicUser } = account;
    await persistCurrent(publicUser);

    // Add their email to the central mailing list. Fire-and-forget: if the list
    // is briefly unreachable it must NOT block someone from signing up.
    audience
      .subscribe({
        email: em,
        name: trimmedName,
        role,
        marketingOptIn,
        source: 'signup',
      })
      .catch(() => {
        // ignore — the account was still created successfully
      });

    return { ok: true };
  };

  const login: AuthContextValue['login'] = async ({ email, password }) => {
    const em = cleanEmail(email);
    const accounts = await readAccounts();
    const match = accounts.find((a) => a.email === em);
    if (!match || match.password !== password) {
      return { ok: false, error: 'Wrong email or password. Please try again.' };
    }
    const { password: _pw, ...publicUser } = match;
    await persistCurrent(publicUser);
    return { ok: true };
  };

  const logout = async () => {
    await persistCurrent(null);
  };

  const updateProfile: AuthContextValue['updateProfile'] = async ({
    name,
    email,
    avatar,
  }) => {
    if (!user) return { ok: false, error: 'You need to be logged in.' };

    const trimmedName = name.trim();
    const em = cleanEmail(email);
    if (!trimmedName) return { ok: false, error: 'Please enter your name.' };
    if (!looksLikeEmail(em))
      return { ok: false, error: 'Please enter a valid email address.' };

    // `avatar` left out → keep the current photo; '' → remove it; a URI → set it.
    const nextAvatar = avatar === undefined ? user.avatar : avatar || undefined;

    const accounts = await readAccounts();
    // If they changed their email, make sure it isn't already taken by someone else.
    if (
      em !== user.email &&
      accounts.some((a) => a.email === em && a.id !== user.id)
    ) {
      return { ok: false, error: 'That email is already used by another account.' };
    }

    const updatedAccounts = accounts.map((a) =>
      a.id === user.id
        ? { ...a, name: trimmedName, email: em, avatar: nextAvatar }
        : a,
    );
    await writeAccounts(updatedAccounts);
    await persistCurrent({ ...user, name: trimmedName, email: em, avatar: nextAvatar });
    return { ok: true };
  };

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, signUp, login, logout, updateProfile }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Read or change the logged-in person from any screen. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an <AuthProvider>');
  }
  return ctx;
}
