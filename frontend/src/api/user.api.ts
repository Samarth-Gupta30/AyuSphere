import api from "./axios";

export type UserRole =
  | "ADMIN"
  | "COORDINATOR"
  | "MONITOR";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface GetUsersParams {
  search?: string;
  role?: UserRole;
}

export interface UserActiveStatus {
  id: string;
  isActive: boolean;
}

export const getUsers = async (
  params?: GetUsersParams
): Promise<User[]> => {
  const response = await api.get<{
    users: User[];
  }>("/users", {
    params,
  });

  return response.data.users;
};

export const disableUser = async (
  userId: string
): Promise<UserActiveStatus> => {
  const response = await api.patch<{
    message: string;
    user: UserActiveStatus;
  }>(`/users/${userId}/disable`);

  return response.data.user;
};

export const enableUser = async (
  userId: string
): Promise<UserActiveStatus> => {
  const response = await api.patch<{
    message: string;
    user: UserActiveStatus;
  }>(`/users/${userId}/enable`);

  return response.data.user;
};