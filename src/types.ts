/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  gender: 'L' | 'P';
  phone: string;
  status: 'Aktif' | 'Nonaktif';
}

export type AttendanceStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alpha';

export interface AttendanceRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  date: string; // YYYY-MM-DD
  timeIn?: string; // HH:MM
  status: AttendanceStatus;
  note: string;
}

export type ActiveTab = 'dashboard' | 'attendance' | 'teachers' | 'reports' | 'settings';

export interface WeeklyAttendanceSummary {
  day: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpha: number;
}
