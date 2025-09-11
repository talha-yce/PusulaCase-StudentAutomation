import apiClient from './api';

export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  studentNumber: string;
  username: string;
}

export type CreateStudentPayload = {
  firstName: string;
  lastName: string;
  studentNumber: string;
  username: string;
  password: string;
};

export interface GradeInfo {
    courseName: string;
    courseCode: string;
    grade: number | null;
    teacherComment: string | null;
}

export interface AttendanceInfo {
    courseName: string;
    date: string;
    isPresent: boolean;
}

export const getAllStudents = async (): Promise<Student[]> => {
    const response = await apiClient.get<Student[]>('/students');
    return response.data;
};

export const createStudent = async (studentData: CreateStudentPayload): Promise<Student> => {
    const response = await apiClient.post<Student>('/students', studentData);
    return response.data;
};

export const deleteStudent = async (id: number): Promise<void> => {
    await apiClient.delete(`/students/${id}`);
};

export const getMyGrades = async (): Promise<GradeInfo[]> => {
    const response = await apiClient.get<GradeInfo[]>('/students/my-grades');
    return response.data;
};

export type UpdateStudentPayload = Omit<Student, 'id' | 'username'>;

export const updateStudent = async (id: number, payload: UpdateStudentPayload): Promise<void> => {
    await apiClient.put(`/students/${id}`, payload);
};

export const getMyAttendances = async (): Promise<AttendanceInfo[]> => {
    const response = await apiClient.get<AttendanceInfo[]>('/students/my-attendances');
    return response.data;
};