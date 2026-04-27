import { cookies } from 'next/headers';

export const ADMIN_COOKIE = 'mercnet_admin';

export function getAdminCode() {
  return process.env.ADMIN_CODE || 'mercnet-admin';
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_COOKIE)?.value === getAdminCode();
}
