import { api } from "./client";
import { UserResponse } from "./types";

export async function fetchCurrentUser(): Promise<UserResponse> {
  const { data } = await api.get<UserResponse>("/users/me");
  return data;
}

export async function fetchUsers(): Promise<UserResponse[]> {
  const { data } = await api.get<UserResponse[]>("/users");
  return data;
}
