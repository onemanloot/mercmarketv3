'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE, getAdminCode, getAdminSession } from './admin-auth';
import { redirect } from 'next/navigation';
import {
  approveMerc,
  createContract,
  createReport,
  updateContractStatus,
  updateReportStatus,
} from './db';
import type { Contract, Report, Urgency } from './types';

function text(formData: FormData, key: string, fallback = '') {
  return String(formData.get(key) ?? fallback).trim();
}

function numberValue(formData: FormData, key: string, fallback = 0) {
  const parsed = Number(formData.get(key));
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function adminLogin(formData: FormData) {
  const submitted = text(formData, 'admin_code');

  if (!submitted || submitted !== getAdminCode()) {
    redirect('/admin?error=invalid-code');
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, submitted, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8,
  });

  redirect('/admin');
}

export async function adminLogout() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
  redirect('/admin');
}

async function assertAdmin() {
  const authorized = await getAdminSession();
  if (!authorized) {
    redirect('/admin?error=session-expired');
  }
}

export async function submitContract(formData: FormData) {
  const input = {
    client_name: text(formData, 'client_name'),
    client_contact: text(formData, 'client_contact'),
    target_id: text(formData, 'target_id'),
    service_type: text(formData, 'service_type'),
    budget: numberValue(formData, 'budget'),
    urgency: text(formData, 'urgency', 'normal') as Urgency,
    notes: text(formData, 'notes'),
  };

  if (!input.client_name || !input.client_contact || !input.target_id || !input.service_type || input.budget <= 0) {
    redirect('/post-contract?error=missing-fields');
  }

  createContract(input);
  revalidatePath('/admin');
  redirect('/post-contract?submitted=1');
}

export async function submitReport(formData: FormData) {
  const mercId = numberValue(formData, 'merc_id');
  const reporterName = text(formData, 'reporter_name', 'Anonymous');
  const reason = text(formData, 'reason');
  const details = text(formData, 'details');

  if (!mercId || !reason || !details) {
    redirect(`/mercs/${mercId}?report_error=missing-fields`);
  }

  createReport({
    merc_id: mercId,
    reporter_name: reporterName,
    reason,
    details,
  });
  revalidatePath('/admin');
  redirect(`/mercs/${mercId}?reported=1`);
}

export async function adminUpdateContract(formData: FormData) {
  await assertAdmin();
  const id = numberValue(formData, 'contract_id');
  const status = text(formData, 'status') as Contract['status'];

  if (id && ['pending', 'approved', 'declined', 'completed'].includes(status)) {
    updateContractStatus(id, status);
  }

  revalidatePath('/admin');
  redirect('/admin?updated=1');
}

export async function adminUpdateReport(formData: FormData) {
  await assertAdmin();
  const id = numberValue(formData, 'report_id');
  const status = text(formData, 'status') as Report['status'];

  if (id && ['open', 'reviewed', 'dismissed'].includes(status)) {
    updateReportStatus(id, status);
  }

  revalidatePath('/admin');
  redirect('/admin?updated=1');
}

export async function adminApproveMerc(formData: FormData) {
  await assertAdmin();
  const id = numberValue(formData, 'merc_id');

  if (id) approveMerc(id);

  revalidatePath('/mercs');
  revalidatePath('/admin');
  redirect('/admin?updated=1');
}
