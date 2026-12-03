import apiClient from "../api/client";

export async function generateAdminRecoveryCode(currentPassword) {
  const response = await apiClient.post("/auth/admin/recovery-code", {
    currentPassword,
  });
  return response.data?.data ?? response.data;
}

export async function recoverAdminPassword({
  username,
  recoveryCode,
  newPassword,
  confirmPassword,
}) {
  const response = await apiClient.post("/auth/admin/recover-password", {
    username,
    recoveryCode,
    newPassword,
    confirmPassword,
  });
  return response.data?.data ?? response.data;
}