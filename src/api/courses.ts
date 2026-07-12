import { request } from "./client";

export interface LectureInput {
  title: string;
  duration?: number;
}

export interface CreateCourseRequest {
  title: string;
  metadata?: string;
  thumbnail?: string;
  lectures: LectureInput[];
}

export interface CreateCourseResponse {
  message: string;
  courseId: string;
  title: string;
  lectures: number;
}

export interface EnrollResponse {
  message: string;
  courseId: string;
  deadline: string;
}

export interface CourseProgress {
  courseTitle: string;
  totalLectures: number;
  completedLectures: number;
  percentage: number;
  deadline: string | null;
  thumbnail: string | null;
}

export type ListCoursesResponse = Array<{
  courseId: string;
  courseTitle: string;
  totalLectures: number;
  completedLectures: number;
  percentage: number;
  deadline: string | null;
  thumbnail: string | null;
}>;

export const courses = {
  create: (data: CreateCourseRequest, token: string) =>
    request<CreateCourseResponse>("/courses", { method: "POST", body: JSON.stringify(data) }, token),

  enroll: (courseId: string, deadline: string, token: string) =>
    request<EnrollResponse>(
      `/courses/${courseId}/enroll`,
      { method: "POST", body: JSON.stringify({ deadline }) },
      token
    ),

  completeLecture: (courseId: string, lectureIndex: number, token: string) => {
    const lectureId = `lecture_${courseId}_${lectureIndex}`;
    return request<{ message: string }>(
      `/courses/${courseId}/lectures/${lectureId}/complete`,
      { method: "POST" },
      token
    );
  },

  progress: (courseId: string, token: string) =>
    request<CourseProgress>(`/courses/${courseId}/progress`, {}, token),

  list: (token: string) =>
    request<ListCoursesResponse>("/courses", {}, token),
};
