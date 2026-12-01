import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import type { AppIdentity, AppRole } from "./types";

export async function loadIdentity(session: Session): Promise<AppIdentity> {
  const supabase = getSupabaseClient();
  let { data: account, error: accountError } = await supabase
    .from("account")
    .select("account_id, email, role_id, account_status")
    .eq("auth_user_id", session.user.id)
    .maybeSingle();
  if (accountError) throw new Error(`Không thể tải tài khoản: ${accountError.message}`);
  if (!account) {
    const { error: claimError } = await supabase.rpc("claim_verified_legacy_account");
    if (claimError) throw new Error(`Không tìm thấy hồ sơ liên kết cho tài khoản này: ${claimError.message}`);
    const result = await supabase
      .from("account")
      .select("account_id, email, role_id, account_status")
      .eq("auth_user_id", session.user.id)
      .maybeSingle();
    account = result.data;
    accountError = result.error;
  }
  if (accountError) throw new Error(`Không thể tải tài khoản: ${accountError.message}`);
  if (!account) throw new Error("Tài khoản Auth chưa được liên kết với hồ sơ SmartLocker.");
  if (account.account_status !== "ACTIVE") throw new Error("Tài khoản SmartLocker hiện không hoạt động.");

  const [{ data: role, error: roleError }, { data: profile, error: profileError }] = await Promise.all([
    supabase.from("role").select("role_name").eq("role_id", account.role_id).single(),
    supabase.from("user_profile").select("full_name").eq("account_id", account.account_id).single(),
  ]);
  if (roleError) throw new Error(`Không thể xác định vai trò tài khoản: ${roleError.message}`);
  if (profileError) throw new Error(`Không thể tải hồ sơ: ${profileError.message}`);

  const roleName = role.role_name.toUpperCase();
  if (roleName !== "ADMIN" && roleName !== "USER" && roleName !== "SHIPPER") {
    throw new Error("Tài khoản có vai trò không được hỗ trợ.");
  }

  return {
    accountId: account.account_id,
    email: account.email,
    role: roleName as AppRole,
    fullName: profile.full_name,
    accountStatus: account.account_status,
  };
}

export async function registerWithEmail(email: string, password: string, fullName: string, username: string) {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { full_name: fullName.trim(), username: username.trim() },
      emailRedirectTo: "smartlocker://(auth)/login",
    },
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function loginWithEmail(email: string, password: string) {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw new Error(error.message);
  return data.session;
}

export async function logout() {
  const { error } = await getSupabaseClient().auth.signOut();
  if (error) throw new Error(error.message);
}

export async function sendPasswordReset(email: string) {
  const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: "smartlocker://(auth)/reset-password",
  });
  if (error) throw new Error(error.message);
}
