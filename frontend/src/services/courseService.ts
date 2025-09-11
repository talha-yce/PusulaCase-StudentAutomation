// Path: src/services/courseService.ts
import apiClient from './api';

export interface Course {
  id: number;
  name: string;
  code: string;
  status: string;
  teacherId: number;
  teacherName: string;
}

export type CreateCoursePayload = {
  name: string;
  code: string;
  teacherId: number;
};

export interface CourseEnrollment {
  enrollmentId: number;
  studentId: number;
  studentFullName: string;
  grade: number | null;
  teacherComment: string | null;
}

export interface UpdateGradePayload {
  grade: number;
  teacherComment?: string;
}

export const getAllCourses = async (): Promise<Course[]> => {
  const response = await apiClient.get<Course[]>('/courses');
  return response.data;
};

export const createCourse = async (payload: CreateCoursePayload): Promise<Course> => {
  const response = await apiClient.post<Course>('/courses', payload);
  return response.data;
};

export const updateCourseStatus = async (courseId: number, status: string): Promise<void> => {
  await apiClient.patch(`/courses/${courseId}/status`, { status });
};

export const getEnrolledStudents = async (courseId: number): Promise<CourseEnrollment[]> => {
  const response = await apiClient.get<CourseEnrollment[]>(`/courses/${courseId}/enrollments`);
  return response.data;
};

export const enrollStudentToCourse = async (courseId: number, studentId: number): Promise<void> => {
  await apiClient.post(`/courses/${courseId}/enroll/${studentId}`);
};

export const unenrollStudent = async (enrollmentId: number): Promise<void> => {
  await apiClient.delete(`/enrollments/${enrollmentId}`);
};

export const updateStudentGrade = async (enrollmentId: number, payload: UpdateGradePayload): Promise<void> => {
  await apiClient.put(`/enrollments/${enrollmentId}/grade`, payload);
};

export const markAttendance = async (enrollmentId: number, date: Date, isPresent: boolean): Promise<void> => {
  await apiClient.post(`/enrollments/${enrollmentId}/attendance`, { date, isPresent });
};