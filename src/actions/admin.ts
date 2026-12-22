'use server';

import type { AdminActionResult } from '@/types/content';

const UNAUTHORIZED_RESULT: AdminActionResult<never> = Object.freeze({
  ok: false,
  status: 401,
  error: 'Unauthorized: Supabase Auth is not connected yet.',
});

export async function getAdminOverview(): Promise<AdminActionResult> {
  return UNAUTHORIZED_RESULT;
}

export async function updateProjectStatus(
  _projectId: string,
  _status: string
): Promise<AdminActionResult> {
  void _projectId;
  void _status;
  return UNAUTHORIZED_RESULT;
}

export async function deleteContactMessageStub(
  _messageId: string
): Promise<AdminActionResult> {
  void _messageId;
  return UNAUTHORIZED_RESULT;
}

export async function signInAdminStub(
  _formData: FormData
): Promise<AdminActionResult> {
  void _formData;
  return UNAUTHORIZED_RESULT;
}
