/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Teacher, AttendanceRecord, WeeklyAttendanceSummary } from '../types';

export const initialTeachers: Teacher[] = [
  { id: 'T001', name: 'Dr. Ahmad Fauzi, S.Pd', subject: 'Matematika', gender: 'L', phone: '081234567890', status: 'Aktif' },
  { id: 'T002', name: 'Siti Rahayu, M.Pd', subject: 'Bahasa Indonesia', gender: 'P', phone: '081234567891', status: 'Aktif' },
  { id: 'T003', name: 'Budi Santoso, S.Pd', subject: 'IPA', gender: 'L', phone: '081234567892', status: 'Aktif' },
  { id: 'T004', name: 'Dewi Lestari, S.Pd', subject: 'IPS', gender: 'P', phone: '081234567893', status: 'Aktif' },
  { id: 'T005', name: 'Muhammad Rizki, S.Pd', subject: 'Bahasa Inggris', gender: 'L', phone: '081234567894', status: 'Aktif' },
  { id: 'T006', name: 'Rina Marlina, S.Pd', subject: 'PJOK', gender: 'P', phone: '081234567895', status: 'Aktif' },
  { id: 'T007', name: 'Hendra Gunawan, S.Pd', subject: 'Seni Budaya', gender: 'L', phone: '081234567896', status: 'Aktif' },
  { id: 'T008', name: 'Nurul Hidayah, S.Pd', subject: 'PKN', gender: 'P', phone: '081234567897', status: 'Aktif' },
  { id: 'T009', name: 'Agus Prasetyo, S.Pd', subject: 'TIK', gender: 'L', phone: '081234567898', status: 'Aktif' },
  { id: 'T010', name: 'Fitri Yanti, S.Pd', subject: 'Agama Islam', gender: 'P', phone: '081234567899', status: 'Aktif' },
  { id: 'T011', name: 'Eko Setiawan, S.Pd', subject: 'BK/Konseling', gender: 'L', phone: '081234567800', status: 'Aktif' },
  { id: 'T012', name: 'Lina Susanti, S.Pd', subject: 'Prakarya', gender: 'P', phone: '081234567801', status: 'Nonaktif' }
];

export const weeklyHistory: WeeklyAttendanceSummary[] = [
  { day: 'Senin', hadir: 62, izin: 1, sakit: 2, alpha: 0 },
  { day: 'Selasa', hadir: 60, izin: 2, sakit: 3, alpha: 0 },
  { day: 'Rabu', hadir: 63, izin: 1, sakit: 1, alpha: 0 },
  { day: 'Kamis', hadir: 58, izin: 3, sakit: 4, alpha: 0 },
  { day: 'Jumat', hadir: 61, izin: 2, sakit: 2, alpha: 0 },
  { day: 'Sabtu', hadir: 45, izin: 0, sakit: 1, alpha: 0 },
  { day: 'Minggu', hadir: 0, izin: 0, sakit: 0, alpha: 0 }
];

export const initialAttendance: AttendanceRecord[] = [
  // 2026-05-19 Attendance records (Wednesday)
  { id: 'A001', teacherId: 'T001', teacherName: 'Dr. Ahmad Fauzi, S.Pd', subject: 'Matematika', date: '2026-05-19', timeIn: '06:45', status: 'Hadir', note: 'Hadir tepat waktu' },
  { id: 'A002', teacherId: 'T002', teacherName: 'Siti Rahayu, M.Pd', subject: 'Bahasa Indonesia', date: '2026-05-19', timeIn: '06:50', status: 'Hadir', note: 'Hadir tepat waktu' },
  { id: 'A003', teacherId: 'T003', teacherName: 'Budi Santoso, S.Pd', subject: 'IPA', date: '2026-05-19', timeIn: '06:55', status: 'Hadir', note: 'Hadir tepat waktu' },
  { id: 'A004', teacherId: 'T004', teacherName: 'Dewi Lestari, S.Pd', subject: 'IPS', date: '2026-05-19', timeIn: '07:15', status: 'Hadir', note: 'Terlambat 15 menit' },
  { id: 'A005', teacherId: 'T005', teacherName: 'Muhammad Rizki, S.Pd', subject: 'Bahasa Inggris', date: '2026-05-19', timeIn: undefined, status: 'Izin', note: 'Menghadiri MGMP' },
  { id: 'A006', teacherId: 'T006', teacherName: 'Rina Marlina, S.Pd', subject: 'PJOK', date: '2026-05-19', timeIn: undefined, status: 'Sakit', note: 'Surat dokter dilampirkan' },
  { id: 'A007', teacherId: 'T007', teacherName: 'Hendra Gunawan, S.Pd', subject: 'Seni Budaya', date: '2026-05-19', timeIn: '06:52', status: 'Hadir', note: 'Hadir tepat waktu' },
  { id: 'A008', teacherId: 'T008', teacherName: 'Nurul Hidayah, S.Pd', subject: 'PKN', date: '2026-05-19', timeIn: '06:58', status: 'Hadir', note: 'Hadir tepat waktu' },
  { id: 'A009', teacherId: 'T009', teacherName: 'Agus Prasetyo, S.Pd', subject: 'TIK', date: '2026-05-19', timeIn: '07:02', status: 'Hadir', note: 'Hadir' },
  { id: 'A010', teacherId: 'T010', teacherName: 'Fitri Yanti, S.Pd', subject: 'Agama Islam', date: '2026-05-19', timeIn: '06:40', status: 'Hadir', note: 'Piket pagi' },
  { id: 'A011', teacherId: 'T011', teacherName: 'Eko Setiawan, S.Pd', subject: 'BK/Konseling', date: '2026-05-19', timeIn: '06:48', status: 'Hadir', note: 'Hadir' },
  
  // 2026-06-26 Attendance records (Friday / Today)
  { id: 'A012', teacherId: 'T001', teacherName: 'Dr. Ahmad Fauzi, S.Pd', subject: 'Matematika', date: '2026-06-26', timeIn: '06:50', status: 'Hadir', note: 'Hadir tepat waktu' },
  { id: 'A013', teacherId: 'T002', teacherName: 'Siti Rahayu, M.Pd', subject: 'Bahasa Indonesia', date: '2026-06-26', timeIn: '06:45', status: 'Hadir', note: 'Hadir tepat waktu' },
  { id: 'A014', teacherId: 'T003', teacherName: 'Budi Santoso, S.Pd', subject: 'IPA', date: '2026-06-26', timeIn: '06:58', status: 'Hadir', note: 'Hadir tepat waktu' },
  { id: 'A015', teacherId: 'T004', teacherName: 'Dewi Lestari, S.Pd', subject: 'IPS', date: '2026-06-26', timeIn: undefined, status: 'Sakit', note: 'Demam tinggi' },
  { id: 'A016', teacherId: 'T005', teacherName: 'Muhammad Rizki, S.Pd', subject: 'Bahasa Inggris', date: '2026-06-26', timeIn: '07:05', status: 'Hadir', note: 'Terlambat 5 menit' },
  { id: 'A017', teacherId: 'T006', teacherName: 'Rina Marlina, S.Pd', subject: 'PJOK', date: '2026-06-26', timeIn: '06:30', status: 'Hadir', note: 'Piket Jumat Sehat' },
  { id: 'A018', teacherId: 'T007', teacherName: 'Hendra Gunawan, S.Pd', subject: 'Seni Budaya', date: '2026-06-26', timeIn: undefined, status: 'Izin', note: 'Keluarga ada keperluan duka' },
  { id: 'A019', teacherId: 'T008', teacherName: 'Nurul Hidayah, S.Pd', subject: 'PKN', date: '2026-06-26', timeIn: '06:55', status: 'Hadir', note: 'Hadir' },
  { id: 'A020', teacherId: 'T009', teacherName: 'Agus Prasetyo, S.Pd', subject: 'TIK', date: '2026-06-26', timeIn: undefined, status: 'Alpha', note: 'Tanpa keterangan' },
  { id: 'A021', teacherId: 'T010', teacherName: 'Fitri Yanti, S.Pd', subject: 'Agama Islam', date: '2026-06-26', timeIn: '06:40', status: 'Hadir', note: 'Hadir' },
  { id: 'A022', teacherId: 'T011', teacherName: 'Eko Setiawan, S.Pd', subject: 'BK/Konseling', date: '2026-06-26', timeIn: '06:52', status: 'Hadir', note: 'Hadir' }
];
