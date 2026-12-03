import apiClient from "../api/client";

function toEmployeeFormData(employeePayload) {
  const formData = new FormData();

  Object.entries(employeePayload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });

  return formData;
}

export async function getDepartments() {
  const response = await apiClient.get("/departments");
  const payload = response.data?.data ?? response.data;

  if (Array.isArray(payload)) {
    return payload;
  }

  return payload?.departments ?? payload?.items ?? [];
}

export async function createDepartment(departmentPayload) {
  const response = await apiClient.post("/departments", departmentPayload);
  const payload = response.data?.data ?? response.data;
  return payload?.department ?? payload;
}

export async function getEmployees(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

  const response = await apiClient.get("/employees", { params: cleanParams });
  return response.data?.data ?? response.data;
}

export async function getEmployeeById(employeeId) {
  const response = await apiClient.get(`/employees/${employeeId}`);
  const payload = response.data?.data ?? response.data;
  return payload?.employee ?? payload;
}

export async function createEmployee(employeePayload) {
  const hasFile = employeePayload?.profilePicture instanceof File;

  const response = hasFile
    ? await apiClient.post("/employees", toEmployeeFormData(employeePayload), {
        headers: { "Content-Type": "multipart/form-data" },
      })
    : await apiClient.post("/employees", employeePayload);

  return response.data?.data ?? response.data;
}

export async function updateEmployee(employeeId, employeePayload) {
  const hasFile = employeePayload?.profilePicture instanceof File;

  const response = hasFile
    ? await apiClient.patch(
        `/employees/${employeeId}`,
        toEmployeeFormData(employeePayload),
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      )
    : await apiClient.patch(`/employees/${employeeId}`, employeePayload);

  const payload = response.data?.data ?? response.data;
  return payload?.employee ?? payload;
}

export async function updateEmployeeStatus(employeeId, employmentStatus) {
  const response = await apiClient.patch(`/employees/${employeeId}/status`, {
    employmentStatus,
  });
  const payload = response.data?.data ?? response.data;
  return payload?.employee ?? payload;
}

export async function getMyProfile() {
  const response = await apiClient.get("/employees/me/profile");
  const payload = response.data?.data ?? response.data;
  return payload?.employee ?? payload?.profile ?? payload;
}

export async function resetEmployeePassword(employeeId) {
  const response = await apiClient.post(
    `/employees/${employeeId}/reset-password`,
  );
  return response.data?.data ?? response.data;
}