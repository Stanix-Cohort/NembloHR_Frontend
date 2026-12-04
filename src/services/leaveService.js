import apiClient from "../api/client";

export async function getLeaveTypes(params = {}) {
  const response = await apiClient.get("/leave/types", { params });
  const payload = response.data?.data ?? response.data;

  if (Array.isArray(payload)) return payload;

  return payload?.leaveTypes ?? payload?.types ?? payload?.items ?? [];
}

export async function createLeaveType({ name, entitlementDays, description }) {
  const response = await apiClient.post("/leave/types", {
    name,
    entitlementDays,
    ...(description ? { description } : {}),
  });

  return response.data?.data ?? response.data;
}

export async function getAllLeaveRequests(params = {}) {
  const response = await apiClient.get("/leave/requests", { params });
  const payload = response.data?.data ?? response.data;

  if (Array.isArray(payload)) return payload;

  return (
    payload?.requests ??
    payload?.leaveRequests ??
    payload?.items ??
    payload?.records ??
    []
  );
}

export async function decideLeaveRequest(
  requestId,
  { status, adminComment },
) {
  const response = await apiClient.patch(
    `/leave/requests/${requestId}/decision`,
    {
      status,
      ...(adminComment ? { adminComment } : {}),
    },
  );

  return response.data?.data ?? response.data;
}

export async function getAvailableLeaveTypes() {
  const response = await apiClient.get("/leave/available-types");
  const payload = response.data?.data ?? response.data;

  if (Array.isArray(payload)) return payload;

  return payload?.leaveTypes ?? payload?.types ?? payload?.items ?? [];
}

export async function submitLeaveRequest({
  leaveTypeId,
  startDate,
  endDate,
  reason,
}) {
  const response = await apiClient.post("/leave/my", {
    leaveTypeId,
    startDate,
    endDate,
    reason,
  });

  return response.data?.data ?? response.data;
}

export async function getMyLeaveRequests(params = {}) {
  const response = await apiClient.get("/leave/my", { params });
  const payload = response.data?.data ?? response.data;

  if (Array.isArray(payload)) return payload;

  return (
    payload?.requests ??
    payload?.leaveRequests ??
    payload?.items ??
    payload?.records ??
    []
  );
}

export async function getMyLeaveSummary() {
  const response = await apiClient.get("/leave/my/summary");
  return response.data?.data ?? response.data;
}

export async function getMyLeaveById(requestId) {
  const response = await apiClient.get(`/leave/my/${requestId}`);
  return response.data?.data ?? response.data;
}

export async function cancelLeaveRequest(requestId) {
  const response = await apiClient.patch(`/leave/my/${requestId}/cancel`);
  return response.data?.data ?? response.data;
}