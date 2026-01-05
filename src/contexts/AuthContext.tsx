"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";

interface ClientIntakeForm {
  id: string;
  user_id: string;
  [key: string]: unknown;
}

interface AuthState {
  user: User | null;
  intakeForm: ClientIntakeForm | null;
  loading: boolean;
  error?: string;
  initialized: boolean;
}

interface AuthContextType extends AuthState {
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  // console.log("call Use Auth Function");
  const context = useContext(AuthContext);
  // console.log("Auth Cntect", context);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    intakeForm: null,
    loading: true,
    error: undefined,
    initialized: false,
  });

  const supabase = useMemo(() => createClient(), []);

  const fetchUserData = useCallback(
    async (user: User | null) => {
      if (!user) {
        setAuthState((prev) => ({
          ...prev,
          user: null,
          intakeForm: null,
          loading: false,
          error: undefined,
        }));
        return;
      }

      try {
        // Prevent fetching data for the same user repeatedly
        setAuthState((prev) => {
          if (prev.user?.id === user.id && prev.initialized) {
            return prev; // Skip if same user and already initialized
          }
          return { ...prev, loading: true, error: undefined };
        });

        const identity = user?.identities?.[0];
        const role = identity?.identity_data?.role || "client";

        let intakeForm = null;
        if (role === "client") {
          const { data: clientIntakeData } = await supabase
            .from("client_intake")
            .select("*")
            .eq("user_id", user.id)
            .single();
          intakeForm = clientIntakeData;
        } else if (role === "therapist") {
          const { data: therapistIntakeData } = await supabase
            .from("therapist_intake")
            .select("*")
            .eq("user_id", user.id)
            .single();
          intakeForm = therapistIntakeData;
        }
        // console.log("Fetched intake form:", intakeForm, user);
        setAuthState((prev) => {
          // Only update if the user is different or not initialized
          if (prev.user?.id === user.id && prev.initialized) {
            return prev;
          }
          return {
            user,
            intakeForm,
            loading: false,
            error: undefined,
            initialized: true,
          };
        });
      } catch (error) {
        console.error("Error fetching user data:", error);
        setAuthState((prev) => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : "Unknown error",
        }));
      }
    },
    [supabase]
  );

  const refresh = useCallback(async () => {
    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (error) throw error;
      await fetchUserData(user);
    } catch (error) {
      console.error("Error refreshing user data:", error);
      setAuthState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : "Unknown error",
      }));
    }
  }, [fetchUserData, supabase]);

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      setAuthState({
        user: null,
        intakeForm: null,
        loading: false,
        error: undefined,
        initialized: true,
      });
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, [supabase]);

  // Initialize auth state and set up listener (only once)
  useEffect(() => {
    let mounted = true;
    let isInitialized = false;

    const initializeAuth = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        console.log("User in the intialioze Auth", user);
        if (mounted) {
          await fetchUserData(user);
          isInitialized = true;
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        if (mounted) {
          setAuthState((prev) => ({
            ...prev,
            loading: false,
            error: error instanceof Error ? error.message : "Unknown error",
          }));
        }
      }
    };

    // Set up auth state listener with reduced logging and event filtering
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      // Only process meaningful auth events after initialization
      if (!mounted || !isInitialized) return;

      // Ignore user updates during password reset
      if (
        event === "USER_UPDATED" &&
        window?.location?.pathname === "/auth/update-password"
      ) {
        console.log("Ignoring USER_UPDATED during password reset");
        return;
      }

      // Filter out noisy events that don't require action
      const ignoredEvents = ["INITIAL_SESSION", "TOKEN_REFRESHED"];
      if (ignoredEvents.includes(event)) return;

      // Only process significant auth events
      const significantEvents = ["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"];
      if (significantEvents.includes(event)) {
        // Prevent redundant re-fetch if same user is already active
        const currentUserId = authState.user?.id;
        const nextUserId = session?.user?.id;

        if (
          event === "SIGNED_IN" &&
          currentUserId &&
          currentUserId === nextUserId
        ) {
          console.log("Ignoring redundant SIGNED_IN event for same user.");
          return;
        }

        console.log("Processing auth event:", event);
        console.log("session", session);
        await fetchUserData(session?.user || null);
        console.log("Auth event processed:", event);
      }
    });

    initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchUserData, supabase, authState.user?.id]);

  const contextValue = useMemo(
    () => ({
      ...authState,
      refresh,
      signOut,
    }),
    [authState, refresh, signOut]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
