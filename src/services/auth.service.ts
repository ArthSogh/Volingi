import { createClient } from "@/lib/supabase/client";
import type { UserType } from "@/types";

export interface UserRegistration {
  email: string;
  password: string;
  userType: UserType;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResult {
  success: boolean;
  userId?: string;
  token?: string;
  error?: string;
}

export const authService = {
  async register(userData: UserRegistration): Promise<AuthResult> {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: { userType: userData.userType },
        emailRedirectTo: "https://volingi.online/auth/callback",
      },
    });

    if (error) return { success: false, error: error.message };
    return {
      success: true,
      userId: data.user?.id,
      token: data.session?.access_token,
    };
  },

  async login(credentials: LoginCredentials): Promise<AuthResult> {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) return { success: false, error: error.message };
    return {
      success: true,
      userId: data.user?.id,
      token: data.session?.access_token,
    };
  },

  async logout(): Promise<void> {
    const supabase = createClient();
    await supabase.auth.signOut();
  },

  async refreshToken(token: string): Promise<string> {
    const supabase = createClient();
    const { data, error } = await supabase.auth.refreshSession({ refresh_token: token });
    if (error || !data.session) throw new Error(error?.message ?? "Failed to refresh token");
    return data.session.access_token;
  },

  async verifyEmail(token: string): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: token, type: "email" });
    return !error;
  },
};
