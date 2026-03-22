import type { Session } from "@supabase/supabase-js";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthContext } from "@/contexts/auth-context";
import { ensureFamilyForUser } from "@/lib/bootstrapFamily";
import { supabase } from "@/lib/supabase";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [familyId, setFamilyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshFamily = useCallback(async () => {
    const id = await ensureFamilyForUser();
    setFamilyId(id);
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) {
        return;
      }
      setSession(data.session ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setFamilyId(null);
      return;
    }
    void (async () => {
      try {
        const id = await ensureFamilyForUser();
        setFamilyId(id);
      } catch (e) {
        console.error(e);
      }
    })();
  }, [session?.user]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setFamilyId(null);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      session,
      familyId,
      loading,
      refreshFamily,
      signOut,
    }),
    [session, familyId, loading, refreshFamily, signOut],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}
