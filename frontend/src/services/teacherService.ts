// Path: src/services/teacherService.ts
import apiClient from './api';

export interface Teacher {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
}

export type CreateTeacherPayload = Omit<Teacher, 'id' | 'username'> & {
  username: string;
  password: string;
};

export type UpdateTeacherPayload = Omit<Teacher, 'id' | 'username'>;

export const getAllTeachers = async (): Promise<Teacher[]> => {
  const response = await apiClient.get<Teacher[]>('/teachers');
  return response.data;
};

export const createTeacher = async (payload: CreateTeacherPayload): Promise<Teacher> => {
  const response = await apiClient.post<Teacher>('/teachers', payload);
  return response.data;
};

export const updateTeacher = async (id: number, payload: UpdateTeacherPayload): Promise<void> => {
  await apiClient.put(`/teachers/${id}`, payload);
};

export const deleteTeacher = async (id: number): Promise<void> => {
  await apiClient.delete(`/teachers/${id}`);
};