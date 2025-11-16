import api from "./api";

const buildAddressLine = (user) => {
  const segments = [user.address, user.wardName, user.provinceName].filter(Boolean);
  return segments.join(", ");
};

const normalizeUser = (user) => ({
  id: user.accountId,
  accountId: user.accountId,
  userId: user.userId,
  username: user.username,
  email: user.email,
  fullName: user.fullName ?? user.username,
  phone: user.phoneNumber,
  role: user.role?.toLowerCase() ?? "customer",
  accountType: user.accountType ?? "local",
  status: user.isActive ? "active" : "inactive",
  createdAt: user.createdAt,
  lastLogin: user.lastLoginAt,
  dateOfBirth: user.dateOfBirth ?? "",
  addressLine: buildAddressLine(user),
  streetAddress: user.address ?? "",
  wardId: user.wardCode ?? "",
  wardName: user.wardName,
  provinceId: user.provinceId ?? "",
  provinceName: user.provinceName,
});

const applyFilters = (users, filters = {}) => {
  const { search, role, status } = filters;

  return users.filter((user) => {
    const matchesSearch = search
      ? user.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        user.email?.toLowerCase().includes(search.toLowerCase()) ||
        user.username?.toLowerCase().includes(search.toLowerCase())
      : true;
    const matchesRole = role ? user.role === role : true;
    const matchesStatus = status ? user.status === status : true;

    return matchesSearch && matchesRole && matchesStatus;
  });
};

export async function listUsers(filters = {}) {
  const response = await api.get("/users");
  const normalized = Array.isArray(response.data)
    ? response.data.map((user) => normalizeUser(user))
    : [];

  return applyFilters(normalized, filters);
}

export async function createUser(payload) {
  const body = {
    username: payload.username,
    password: payload.password,
    email: payload.email,
    fullName: payload.fullName,
    dateOfBirth: payload.dateOfBirth || null,
    phoneNumber: payload.phone,
    address: payload.streetAddress,
    wardCode: payload.wardId || null,
    role: payload.role,
    accountType: "local",
  };

  await api.post("/users", body);
}

export async function updateUser(accountId, payload) {
  if (!accountId) {
    throw new Error("Thiếu accountId");
  }

  const body = {
    email: payload.email,
    fullName: payload.fullName,
    dateOfBirth: payload.dateOfBirth || null,
    phoneNumber: payload.phoneNumber,
    address: payload.address,
    wardCode: payload.wardCode || null,
    role: payload.role,
  };

  await api.put(`/users/${accountId}`, body);
  return { ...payload, accountId };
}

export async function toggleUserStatus(accountId, nextStatus) {
  if (!accountId) {
    throw new Error("Thiếu accountId");
  }

  const body = {
    isActive: nextStatus === "active",
  };

  await api.patch(`/users/${accountId}/status`, body);
  return nextStatus;
}

export default {
  listUsers,
  createUser,
  updateUser,
  toggleUserStatus,
};
