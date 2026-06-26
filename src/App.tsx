/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Calendar,
  CheckCircle,
  FileText,
  Settings,
  LogOut,
  Bell,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Download,
  User,
  Lock,
  Shield,
  Info,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  TrendingUp,
  Clock,
  BookOpen,
  Award,
  HeartPulse,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

import { Teacher, AttendanceRecord, ActiveTab, AttendanceStatus } from './types';
import { initialTeachers, weeklyHistory, initialAttendance } from './data/seedData';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('presenza_logged') === 'true';
  });
  const [loginEmail, setLoginEmail] = useState<string>('admin@presenza.sch.id');
  const [loginPassword, setLoginPassword] = useState<string>('sekolah123');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>('');

  // App Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Core Data States
  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('presenza_teachers');
    return saved ? JSON.parse(saved) : initialTeachers;
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('presenza_attendance');
    return saved ? JSON.parse(saved) : initialAttendance;
  });

  // User Profile Settings State
  const [userProfile, setUserProfile] = useState({
    name: 'Eva Adawiyah, S.Pd',
    email: 'eva.adawiyah@presenza.sch.id',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop',
    schoolName: 'SMA Negeri 1 Prestasi',
    role: 'Wakasek Kesiswaan & Admin Utama'
  });

  const [passwordState, setPasswordState] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // UI States
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);
  
  // Modals & Temp States
  const [isAddTeacherOpen, setIsAddTeacherOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [isDeleteTeacherConfirmOpen, setIsDeleteTeacherConfirmOpen] = useState<string | null>(null);

  const [isAddAttendanceOpen, setIsAddAttendanceOpen] = useState(false);
  const [newAttendanceRecord, setNewAttendanceRecord] = useState({
    teacherId: '',
    date: '2026-06-26',
    status: 'Hadir' as AttendanceStatus,
    timeIn: '06:45',
    note: 'Hadir tepat waktu'
  });

  // Search & Filter States
  const [attendanceSearch, setAttendanceSearch] = useState('');
  const [attendanceFilterDate, setAttendanceFilterDate] = useState('2026-06-26');
  const [attendanceFilterStatus, setAttendanceFilterStatus] = useState<string>('Semua');
  const [attendancePage, setAttendancePage] = useState(1);
  const attendanceItemsPerPage = 8;

  const [teacherSearch, setTeacherSearch] = useState('');
  const [teacherFilterStatus, setTeacherFilterStatus] = useState<string>('Semua');

  const [reportStartDate, setReportStartDate] = useState('2026-05-01');
  const [reportEndDate, setReportEndDate] = useState('2026-06-30');
  const [reportTeacherId, setReportTeacherId] = useState('Semua');
  const [reportSummary, setReportSummary] = useState({
    totalHadir: 0,
    totalIzin: 0,
    totalSakit: 0,
    totalAlpha: 0,
    percentage: '0%'
  });

  // Modal Forms
  const [teacherForm, setTeacherForm] = useState<Omit<Teacher, 'id'>>({
    name: '',
    subject: '',
    gender: 'L',
    phone: '',
    status: 'Aktif'
  });

  // Time ticker
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('presenza_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('presenza_attendance', JSON.stringify(attendance));
  }, [attendance]);

  const showToast = (message: string) => {
    setNotificationMsg(message);
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4000);
  };

  // Login Action
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError('Email dan password wajib diisi.');
      return;
    }
    // Simple mock auth
    if (loginEmail === 'admin@presenza.sch.id' && loginPassword === 'sekolah123') {
      setIsLoggedIn(true);
      setLoginError('');
      localStorage.setItem('presenza_logged', 'true');
      showToast('Login berhasil! Selamat datang di Presenza.');
    } else {
      setLoginError('Kredensial salah. Gunakan admin@presenza.sch.id / sekolah123');
    }
  };

  // Logout Action
  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('presenza_logged', 'false');
    showToast('Anda telah keluar dari sistem.');
  };

  // Format Indonesian Date
  const formatIndoDate = (date: Date) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  // --- CRUD TEACHER ACTIONS ---
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherForm.name.trim() || !teacherForm.subject.trim() || !teacherForm.phone.trim()) {
      alert('Mohon lengkapi semua field!');
      return;
    }
    const newId = `T${String(teachers.length + 1).padStart(3, '0')}`;
    const newTeacher: Teacher = {
      id: newId,
      ...teacherForm
    };
    setTeachers([...teachers, newTeacher]);
    setIsAddTeacherOpen(false);
    setTeacherForm({ name: '', subject: '', gender: 'L', phone: '', status: 'Aktif' });
    showToast(`Guru baru "${newTeacher.name}" berhasil ditambahkan.`);
  };

  const handleStartEditTeacher = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setTeacherForm({
      name: teacher.name,
      subject: teacher.subject,
      gender: teacher.gender,
      phone: teacher.phone,
      status: teacher.status
    });
  };

  const handleUpdateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    if (!teacherForm.name.trim() || !teacherForm.subject.trim() || !teacherForm.phone.trim()) {
      alert('Mohon lengkapi semua field!');
      return;
    }

    setTeachers(teachers.map(t => t.id === editingTeacher.id ? { ...t, ...teacherForm } : t));
    
    // Also update current attendance records naming if they exist
    setAttendance(attendance.map(a => a.teacherId === editingTeacher.id ? {
      ...a,
      teacherName: teacherForm.name,
      subject: teacherForm.subject
    } : a));

    setEditingTeacher(null);
    setTeacherForm({ name: '', subject: '', gender: 'L', phone: '', status: 'Aktif' });
    showToast(`Data guru "${teacherForm.name}" berhasil diperbarui.`);
  };

  const handleDeleteTeacher = (id: string) => {
    const target = teachers.find(t => t.id === id);
    setTeachers(teachers.filter(t => t.id !== id));
    setIsDeleteTeacherConfirmOpen(null);
    showToast(`Data guru "${target?.name || ''}" telah dihapus.`);
  };

  // --- ATTENDANCE ACTIONS ---
  const handleAddAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttendanceRecord.teacherId) {
      alert('Pilih tenaga pendidik terlebih dahulu!');
      return;
    }
    const selectedTeacher = teachers.find(t => t.id === newAttendanceRecord.teacherId);
    if (!selectedTeacher) return;

    // Check if attendance already recorded for this teacher on this day
    const duplicate = attendance.some(a => a.teacherId === selectedTeacher.id && a.date === newAttendanceRecord.date);
    if (duplicate) {
      alert(`Kehadiran ${selectedTeacher.name} untuk tanggal ${newAttendanceRecord.date} sudah tercatat!`);
      return;
    }

    const newRecord: AttendanceRecord = {
      id: `A${String(attendance.length + 1).padStart(3, '0')}`,
      teacherId: selectedTeacher.id,
      teacherName: selectedTeacher.name,
      subject: selectedTeacher.subject,
      date: newAttendanceRecord.date,
      status: newAttendanceRecord.status,
      timeIn: newAttendanceRecord.status === 'Hadir' ? newAttendanceRecord.timeIn : undefined,
      note: newAttendanceRecord.note || (newAttendanceRecord.status === 'Hadir' ? 'Hadir tepat waktu' : '-')
    };

    setAttendance([newRecord, ...attendance]);
    setIsAddAttendanceOpen(false);
    showToast(`Kehadiran untuk "${selectedTeacher.name}" berhasil dicatat.`);
  };

  // --- STATS COMPUTATION FOR TARGET DATE ---
  const statsForDate = useMemo(() => {
    const todayRecords = attendance.filter(a => a.date === attendanceFilterDate);
    const activeTeachersCount = teachers.filter(t => t.status === 'Aktif').length;
    
    const hadir = todayRecords.filter(r => r.status === 'Hadir').length;
    const izin = todayRecords.filter(r => r.status === 'Izin').length;
    const sakit = todayRecords.filter(r => r.status === 'Sakit').length;
    const alpha = todayRecords.filter(r => r.status === 'Alpha').length;
    const belumAbsen = Math.max(0, activeTeachersCount - (hadir + izin + sakit + alpha));

    const totalPresentAndApproved = hadir + izin + sakit;
    const presenceRate = activeTeachersCount > 0 
      ? ((hadir / activeTeachersCount) * 100).toFixed(1)
      : '0.0';

    return {
      activeTeachersCount,
      hadir,
      izin,
      sakit,
      alpha,
      belumAbsen,
      presenceRate
    };
  }, [attendance, teachers, attendanceFilterDate]);

  // --- WEEKLY AND MONTHLY STATS FOR CHARTS ---
  // Distribution of all records in state
  const distributionData = useMemo(() => {
    let hadir = 0;
    let izin = 0;
    let sakit = 0;
    let alpha = 0;

    attendance.forEach(r => {
      if (r.status === 'Hadir') hadir++;
      else if (r.status === 'Izin') izin++;
      else if (r.status === 'Sakit') sakit++;
      else if (r.status === 'Alpha') alpha++;
    });

    const total = hadir + izin + sakit + alpha || 1;
    return {
      hadir: Math.round((hadir / total) * 100),
      izin: Math.round((izin / total) * 100),
      sakit: Math.round((sakit / total) * 100),
      alpha: Math.round((alpha / total) * 100),
      raw: { hadir, izin, sakit, alpha }
    };
  }, [attendance]);

  // Chart data definitions
  const barChartConfig = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: { family: 'Poppins', size: 11 },
          color: '#4A5568'
        }
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { family: 'Poppins', size: 11 }, color: '#718096' } },
      y: { border: { dash: [4, 4] }, ticks: { font: { family: 'Poppins', size: 11 }, color: '#718096' } }
    }
  };

  const barChartData = {
    labels: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],
    datasets: [
      {
        label: 'Hadir',
        data: [62, 60, statsForDate.hadir || 63, 58, 61, 45, 0],
        backgroundColor: '#28A745',
        borderRadius: 4,
      },
      {
        label: 'Izin',
        data: [1, 2, statsForDate.izin || 1, 3, 2, 0, 0],
        backgroundColor: '#FFC107',
        borderRadius: 4,
      },
      {
        label: 'Sakit',
        data: [2, 3, statsForDate.sakit || 1, 4, 2, 1, 0],
        backgroundColor: '#FF6B35',
        borderRadius: 4,
      },
      {
        label: 'Alpha',
        data: [0, 0, statsForDate.alpha || 0, 0, 0, 0, 0],
        backgroundColor: '#DC3545',
        borderRadius: 4,
      }
    ]
  };

  const pieChartData = {
    labels: ['Hadir (%)', 'Izin (%)', 'Sakit (%)', 'Alpha (%)'],
    datasets: [
      {
        data: [
          distributionData.hadir,
          distributionData.izin,
          distributionData.sakit,
          distributionData.alpha
        ],
        backgroundColor: ['#28A745', '#FFC107', '#FF6B35', '#DC3545'],
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 6
      }
    ]
  };

  const pieChartConfig = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          font: { family: 'Poppins', size: 10 },
          color: '#4A5568',
          boxWidth: 12,
          padding: 10
        }
      },
    },
    cutout: '60%'
  };

  // --- ATTENDANCE PAGE FILTERS ---
  const filteredAttendance = useMemo(() => {
    return attendance.filter(item => {
      const matchSearch = item.teacherName.toLowerCase().includes(attendanceSearch.toLowerCase()) ||
                          item.subject.toLowerCase().includes(attendanceSearch.toLowerCase());
      const matchStatus = attendanceFilterStatus === 'Semua' || item.status === attendanceFilterStatus;
      const matchDate = item.date === attendanceFilterDate;
      return matchSearch && matchStatus && matchDate;
    });
  }, [attendance, attendanceSearch, attendanceFilterStatus, attendanceFilterDate]);

  // Paginated attendance
  const paginatedAttendance = useMemo(() => {
    const startIndex = (attendancePage - 1) * attendanceItemsPerPage;
    return filteredAttendance.slice(startIndex, startIndex + attendanceItemsPerPage);
  }, [filteredAttendance, attendancePage]);

  const totalAttendancePages = Math.ceil(filteredAttendance.length / attendanceItemsPerPage) || 1;

  // Reset page when filter changes
  useEffect(() => {
    setAttendancePage(1);
  }, [attendanceSearch, attendanceFilterStatus, attendanceFilterDate]);

  // --- TEACHERS FILTERS ---
  const filteredTeachers = useMemo(() => {
    return teachers.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
                          item.subject.toLowerCase().includes(teacherSearch.toLowerCase());
      const matchStatus = teacherFilterStatus === 'Semua' || item.status === teacherFilterStatus;
      return matchSearch && matchStatus;
    });
  }, [teachers, teacherSearch, teacherFilterStatus]);

  // --- REPORTS CALCULATION ---
  useEffect(() => {
    const start = new Date(reportStartDate);
    const end = new Date(reportEndDate);

    const rangeRecords = attendance.filter(r => {
      const recordDate = new Date(r.date);
      const inRange = recordDate >= start && recordDate <= end;
      const matchTeacher = reportTeacherId === 'Semua' || r.teacherId === reportTeacherId;
      return inRange && matchTeacher;
    });

    let hadir = 0;
    let izin = 0;
    let sakit = 0;
    let alpha = 0;

    rangeRecords.forEach(r => {
      if (r.status === 'Hadir') hadir++;
      else if (r.status === 'Izin') izin++;
      else if (r.status === 'Sakit') sakit++;
      else if (r.status === 'Alpha') alpha++;
    });

    const total = hadir + izin + sakit + alpha;
    const percentage = total > 0 ? `${((hadir / total) * 100).toFixed(1)}%` : '0.0%';

    setReportSummary({
      totalHadir: hadir,
      totalIzin: izin,
      totalSakit: sakit,
      totalAlpha: alpha,
      percentage
    });
  }, [attendance, reportStartDate, reportEndDate, reportTeacherId]);

  // Report details grouped by month/teacher
  const reportTableData = useMemo(() => {
    const selectedTeachers = reportTeacherId === 'Semua'
      ? teachers
      : teachers.filter(t => t.id === reportTeacherId);

    const start = new Date(reportStartDate);
    const end = new Date(reportEndDate);

    return selectedTeachers.map(teacher => {
      const teacherRecords = attendance.filter(r => {
        const d = new Date(r.date);
        return r.teacherId === teacher.id && d >= start && d <= end;
      });

      let h = 0, i = 0, s = 0, a = 0;
      teacherRecords.forEach(r => {
        if (r.status === 'Hadir') h++;
        else if (r.status === 'Izin') i++;
        else if (r.status === 'Sakit') s++;
        else if (r.status === 'Alpha') a++;
      });

      const total = h + i + s + a;
      const rate = total > 0 ? ((h / total) * 100).toFixed(1) : '100.0'; // Default to active if no records

      return {
        id: teacher.id,
        name: teacher.name,
        subject: teacher.subject,
        hadir: h,
        izin: i,
        sakit: s,
        alpha: a,
        percentage: `${rate}%`
      };
    });
  }, [teachers, attendance, reportStartDate, reportEndDate, reportTeacherId]);

  // Download simulation alert
  const triggerDownload = (type: 'PDF' | 'EXCEL') => {
    alert(`Laporan sedang diproses...\nFormat: ${type}\nPeriode: ${reportStartDate} s/d ${reportEndDate}`);
  };

  // --- SAVE PROFILE & SECURITY SIMULATION ---
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Profil Admin berhasil diperbarui!');
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordState.oldPassword || !passwordState.newPassword || !passwordState.confirmPassword) {
      alert('Semua field sandi wajib diisi!');
      return;
    }
    if (passwordState.newPassword !== passwordState.confirmPassword) {
      alert('Sandi baru dan konfirmasi sandi tidak sesuai!');
      return;
    }
    setPasswordState({ oldPassword: '', newPassword: '', confirmPassword: '' });
    showToast('Kata sandi berhasil diperbarui secara aman.');
  };

  // Preset avatars
  const avatarPresets = [
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop'
  ];

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex flex-col relative overflow-hidden select-none">
      
      {/* Background Decorative Glowing Blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#1B6CA8] opacity-10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[#17A2B8] opacity-10 blur-[130px] pointer-events-none" />

      {/* Global Notification Toast */}
      <AnimatePresence>
        {notificationMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-slate-900/95 text-white py-3 px-6 rounded-full shadow-2xl flex items-center space-x-3 backdrop-blur-md border border-white/10"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-medium text-sm tracking-wide">{notificationMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================
          LOGIN PAGE SECTION
          ========================================= */}
      {!isLoggedIn ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="w-full max-w-md"
          >
            {/* Logo Center */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#1B6CA8] to-[#17A2B8] text-white shadow-xl mb-4">
                <CheckCircle className="w-9 h-9" />
              </div>
              <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Presenza</h1>
              <p className="text-slate-500 text-xs mt-1 font-medium uppercase tracking-widest">
                Sistem Presensi Sekolah — Kehadiran Tenaga Pendidik
              </p>
            </div>

            {/* Login Card */}
            <div className="glass-card p-8 rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[6px] bg-gradient-to-r from-[#1B6CA8] via-[#17A2B8] to-[#28A745]" />
              
              <h2 className="text-xl font-semibold text-slate-800 mb-6">Masuk Dashboard</h2>

              {loginError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-xs flex items-center space-x-2 border border-red-100">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-slate-600 text-xs font-semibold mb-2">EMAIL AKSES</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="admin@presenza.sch.id"
                      className="w-full pl-10 pr-4 py-3 rounded-xl text-sm glass-input font-medium text-slate-700"
                    />
                    <User className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 text-xs font-semibold mb-2">KATA SANDI</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3 rounded-xl text-sm glass-input font-medium text-slate-700"
                    />
                    <Lock className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold">
                  <label className="flex items-center space-x-2 text-slate-500 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-primary border-slate-300 focus:ring-0" />
                    <span>Ingat saya</span>
                  </label>
                  <a href="#lupa" onClick={() => alert('Fitur pemulihan kata sandi sedang dalam pengembangan. Silakan hubungi bagian IT Sekolah.')} className="text-[#1B6CA8] hover:underline">Lupa kata sandi?</a>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#1B6CA8] to-[#1F82C6] hover:from-[#155685] hover:to-[#1B6CA8] text-white font-medium py-3 rounded-xl text-sm shadow-lg shadow-teal-700/10 transition-all duration-300 transform active:scale-[0.98] mt-2 cursor-pointer"
                >
                  Masuk ke Aplikasi
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                <p className="text-slate-400 text-xs">
                  Mengalami masalah masuk?{' '}
                  <a href="#admin" onClick={() => alert('IT Support Center: itsupport@presenza.sch.id | Ext: 402')} className="text-[#17A2B8] font-semibold hover:underline">Hubungi Admin</a>
                </p>
              </div>
            </div>

            {/* Quick Login Badge */}
            <div className="mt-4 text-center bg-white/40 border border-white/20 p-2.5 rounded-xl backdrop-blur-sm">
              <span className="text-xs text-slate-500">
                ⚡ <strong>Akses Demo Instan:</strong> Klik langsung <strong>"Masuk ke Aplikasi"</strong>
              </span>
            </div>
          </motion.div>
        </div>
      ) : (
        
        // =========================================
        // MAIN APPLICATION PANEL (DASHBOARD ACTIVE)
        // =========================================
        <div className="flex-1 flex overflow-hidden">
          
          {/* SIDEBAR COMPONENT */}
          <aside className="w-64 bg-[#0F4C75] text-white flex flex-col border-r border-slate-200/10 shadow-xl relative z-20">
            {/* Header / Brand */}
            <div className="p-6 flex items-center space-x-3 border-b border-white/5">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white border border-white/10">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-lg leading-tight tracking-wide">Presenza</h2>
                <span className="text-[10px] text-teal-300 font-semibold tracking-widest uppercase">Admin Panel</span>
              </div>
            </div>

            {/* Navigation Menus */}
            <nav className="flex-1 p-4 space-y-1.5 mt-4">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center space-x-3.5 px-4.5 py-3 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-gradient-to-r from-[#1B6CA8] to-[#1F82C6] text-white shadow-lg shadow-sky-950/30 font-semibold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Users className="w-5 h-5 flex-shrink-0" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab('attendance')}
                className={`w-full flex items-center space-x-3.5 px-4.5 py-3 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                  activeTab === 'attendance'
                    ? 'bg-gradient-to-r from-[#1B6CA8] to-[#1F82C6] text-white shadow-lg shadow-sky-950/30 font-semibold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Calendar className="w-5 h-5 flex-shrink-0" />
                <span>Kehadiran</span>
              </button>

              <button
                onClick={() => setActiveTab('teachers')}
                className={`w-full flex items-center space-x-3.5 px-4.5 py-3 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                  activeTab === 'teachers'
                    ? 'bg-gradient-to-r from-[#1B6CA8] to-[#1F82C6] text-white shadow-lg shadow-sky-950/30 font-semibold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <BookOpen className="w-5 h-5 flex-shrink-0" />
                <span>Data Guru</span>
              </button>

              <button
                onClick={() => setActiveTab('reports')}
                className={`w-full flex items-center space-x-3.5 px-4.5 py-3 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                  activeTab === 'reports'
                    ? 'bg-gradient-to-r from-[#1B6CA8] to-[#1F82C6] text-white shadow-lg shadow-sky-950/30 font-semibold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <FileText className="w-5 h-5 flex-shrink-0" />
                <span>Laporan Bulanan</span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center space-x-3.5 px-4.5 py-3 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-gradient-to-r from-[#1B6CA8] to-[#1F82C6] text-white shadow-lg shadow-sky-950/30 font-semibold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Settings className="w-5 h-5 flex-shrink-0" />
                <span>Pengaturan</span>
              </button>
            </nav>

            {/* School Profile Indicator */}
            <div className="p-4 mx-3 mb-3 bg-white/5 rounded-2xl border border-white/5 flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-white font-bold text-sm">
                S1
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold truncate text-slate-100">{userProfile.schoolName}</p>
                <span className="text-[10px] text-teal-300 uppercase tracking-widest font-bold">Terverifikasi</span>
              </div>
            </div>

            {/* Logout Trigger */}
            <div className="p-4 border-t border-white/5">
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4.5 py-3 rounded-xl text-sm font-semibold text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition-all duration-300 cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
                <span>Keluar Sistem</span>
              </button>
            </div>
          </aside>

          {/* MAIN CONTENT AREA */}
          <main className="flex-1 flex flex-col overflow-y-auto relative z-10">
            
            {/* HEADER COMPONENT */}
            <header className="bg-white/85 backdrop-blur-md px-8 py-4.5 border-b border-slate-200/60 flex items-center justify-between sticky top-0 z-30">
              <div className="flex items-center space-x-4">
                <div>
                  <h3 className="font-semibold text-slate-800 text-base">Selamat datang, {userProfile.name}! 👋</h3>
                  <div className="flex items-center space-x-2 text-slate-500 text-xs mt-0.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#1B6CA8]" />
                    <span>{formatIndoDate(currentTime)}</span>
                    <span className="text-slate-300">|</span>
                    <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-bold">
                      {currentTime.toLocaleTimeString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Header Right Widgets */}
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => alert('Pemberitahuan:\n1. Presensi Hari Ini mencapai 95%.\n2. Lina Susanti (Guru Prakarya) berstatus Nonaktif.')}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center relative transition-all duration-300 cursor-pointer"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-[#DC3545] rounded-full pulse-green border border-white" />
                </button>

                <div className="h-8 w-[1px] bg-slate-200" />

                {/* Profile Widget */}
                <div className="flex items-center space-x-3 pl-1">
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-800 leading-tight">{userProfile.name}</p>
                    <span className="text-[10px] text-slate-400 font-medium">{userProfile.role}</span>
                  </div>
                  <img
                    src={userProfile.avatar}
                    alt="Eva Adawiyah Profile"
                    className="w-10 h-10 rounded-xl object-cover border-2 border-[#1B6CA8]/30 shadow-md"
                  />
                </div>
              </div>
            </header>

            {/* APP PAGES ROUTER (SPA) */}
            <div className="p-8 space-y-8 flex-1">
              
              {/* =========================================
                  PAGE 2 — DASHBOARD UTAMA
                  ========================================= */}
              {activeTab === 'dashboard' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                >
                  {/* Banner Sambutan */}
                  <div className="bg-gradient-to-r from-[#0F4C75] via-[#1B6CA8] to-[#17A2B8] rounded-3xl p-6 text-white relative overflow-hidden shadow-lg border border-white/10">
                    <div className="absolute right-[-5%] bottom-[-20%] w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                    <div className="relative z-10 max-w-xl">
                      <span className="bg-white/20 text-white text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full border border-white/20">
                        Monitoring Real-Time
                      </span>
                      <h1 className="text-2xl font-bold mt-3">Presenza — Sistem Kehadiran Terpadu</h1>
                      <p className="text-slate-100 text-sm mt-1.5 leading-relaxed font-light">
                        Pantau kedisiplinan dan absensi harian seluruh tenaga pendidik secara otomatis dan visual. Semua statistik di bawah disinkronkan langsung dengan pencatatan terbaru.
                      </p>
                      <div className="mt-4 flex space-x-3">
                        <button
                          onClick={() => setActiveTab('attendance')}
                          className="bg-white text-[#0F4C75] hover:bg-slate-100 font-semibold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 shadow-md flex items-center space-x-2 cursor-pointer"
                        >
                          <Calendar className="w-4 h-4" />
                          <span>Kelola Absensi</span>
                        </button>
                        <button
                          onClick={() => setActiveTab('teachers')}
                          className="bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2.5 rounded-xl border border-white/20 transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                        >
                          <Users className="w-4 h-4" />
                          <span>Data Guru ({teachers.length})</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 4 Cards Statistik */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
                    {/* Card 1: Total Teachers */}
                    <div className="glass-card p-5 rounded-2xl flex items-center justify-between hover-glow">
                      <div className="space-y-1.5">
                        <span className="text-slate-400 text-[11px] font-bold tracking-wider uppercase">Tenaga Pendidik</span>
                        <h2 className="text-3xl font-extrabold text-slate-800">{teachers.length}</h2>
                        <span className="text-xs text-slate-400 block font-medium">Aktif: {teachers.filter(t => t.status === 'Aktif').length} orang</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                        <Users className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Card 2: Hadir Hari Ini */}
                    <div className="glass-card p-5 rounded-2xl flex items-center justify-between hover-glow border-l-4 border-emerald-500">
                      <div className="space-y-1.5">
                        <span className="text-emerald-600 text-[11px] font-bold tracking-wider uppercase">Hadir Hari Ini</span>
                        <h2 className="text-3xl font-extrabold text-emerald-600">{statsForDate.hadir}</h2>
                        <span className="text-xs text-emerald-600/80 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
                          {statsForDate.presenceRate}% Tingkat Hadir
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Card 3: Izin */}
                    <div className="glass-card p-5 rounded-2xl flex items-center justify-between hover-glow border-l-4 border-amber-500">
                      <div className="space-y-1.5">
                        <span className="text-amber-600 text-[11px] font-bold tracking-wider uppercase">Izin</span>
                        <h2 className="text-3xl font-extrabold text-amber-600">{statsForDate.izin}</h2>
                        <span className="text-xs text-slate-400 block font-medium">Menghadiri acara sekolah/tugas</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                        <Info className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Card 4: Sakit */}
                    <div className="glass-card p-5 rounded-2xl flex items-center justify-between hover-glow border-l-4 border-orange-500">
                      <div className="space-y-1.5">
                        <span className="text-orange-600 text-[11px] font-bold tracking-wider uppercase">Sakit</span>
                        <h2 className="text-3xl font-extrabold text-orange-600">{statsForDate.sakit}</h2>
                        <span className="text-xs text-slate-400 block font-medium">Surat dokter dilampirkan</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                        <HeartPulse className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Card 5: Alpha */}
                    <div className="glass-card p-5 rounded-2xl flex items-center justify-between hover-glow border-l-4 border-rose-500">
                      <div className="space-y-1.5">
                        <span className="text-rose-600 text-[11px] font-bold tracking-wider uppercase">Tanpa Keterangan</span>
                        <h2 className="text-3xl font-extrabold text-rose-600">{statsForDate.alpha}</h2>
                        <span className="text-xs text-slate-400 block font-medium">Tidak ada info tertulis</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6" />
                      </div>
                    </div>
                  </div>

                  {/* Charts Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Bar Chart Section */}
                    <div className="lg:col-span-2 glass-card p-6 rounded-3xl space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div>
                          <h3 className="font-semibold text-slate-800 text-base">Rekap Kehadiran 7 Hari Terakhir</h3>
                          <p className="text-slate-400 text-xs mt-0.5">Statistik grafik mingguan kehadiran pendidik</p>
                        </div>
                        <div className="flex items-center space-x-1.5 bg-slate-100 px-3 py-1.5 rounded-xl text-xs text-slate-600 font-semibold">
                          <TrendingUp className="w-3.5 h-3.5 text-[#1B6CA8]" />
                          <span>Tren Positif</span>
                        </div>
                      </div>
                      <div className="h-[260px] relative">
                        <Bar options={barChartConfig} data={barChartData} />
                      </div>
                    </div>

                    {/* Doughnut Chart Section */}
                    <div className="glass-card p-6 rounded-3xl space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div>
                          <h3 className="font-semibold text-slate-800 text-base">Distribusi Status Kehadiran</h3>
                          <p className="text-slate-400 text-xs mt-0.5">Persentase distribusi kehadiran kumulatif</p>
                        </div>
                      </div>
                      <div className="h-[210px] relative flex items-center justify-center">
                        <Doughnut options={pieChartConfig} data={pieChartData} />
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1 text-center">
                        <div className="p-1.5 bg-emerald-50 rounded-xl text-emerald-700">
                          <span className="text-[10px] font-bold block text-slate-400 uppercase">Hadir</span>
                          <span className="text-sm font-bold">{distributionData.hadir}%</span>
                        </div>
                        <div className="p-1.5 bg-amber-50 rounded-xl text-amber-700">
                          <span className="text-[10px] font-bold block text-slate-400 uppercase">Izin</span>
                          <span className="text-sm font-bold">{distributionData.izin}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity Table (Last 10 rows) */}
                  <div className="glass-card rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="font-semibold text-slate-800 text-base">Tabel Kehadiran Terbaru</h3>
                        <p className="text-slate-400 text-xs mt-0.5">Menampilkan log riwayat presensi harian teranyar</p>
                      </div>
                      <button
                        onClick={() => setActiveTab('attendance')}
                        className="text-[#1B6CA8] hover:text-[#0F4C75] text-xs font-semibold hover:underline"
                      >
                        Lihat Semua Catatan →
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200/80 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                            <th className="py-3 px-4">No</th>
                            <th className="py-3 px-4">Nama Pendidik</th>
                            <th className="py-3 px-4">Mata Pelajaran</th>
                            <th className="py-3 px-4">Tanggal Log</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Keterangan</th>
                          </tr>
                        </thead>
                        <tbody className="text-xs font-medium text-slate-700 divide-y divide-slate-100">
                          {attendance.slice(0, 10).map((record, index) => (
                            <tr key={record.id} className="hover:bg-slate-50/60 transition-colors duration-200">
                              <td className="py-3.5 px-4 text-slate-400">{index + 1}</td>
                              <td className="py-3.5 px-4 font-bold text-slate-800">{record.teacherName}</td>
                              <td className="py-3.5 px-4">{record.subject}</td>
                              <td className="py-3.5 px-4 font-mono text-slate-500">{record.date}</td>
                              <td className="py-3.5 px-4">
                                <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  record.status === 'Hadir' ? 'bg-emerald-100 text-emerald-700' :
                                  record.status === 'Izin' ? 'bg-amber-100 text-amber-700' :
                                  record.status === 'Sakit' ? 'bg-orange-100 text-orange-700' :
                                  'bg-rose-100 text-rose-700'
                                }`}>
                                  {record.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-slate-500 font-light max-w-xs truncate">{record.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* =========================================
                  PAGE 3 — CATATAN KEHADIRAN (DAILY LIST)
                  ========================================= */}
              {activeTab === 'attendance' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                >
                  {/* Top Bar Action */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">Catatan Kehadiran Harian</h2>
                      <p className="text-slate-400 text-xs mt-0.5">Kelola log absensi guru per tanggal dan status pendukung.</p>
                    </div>
                    <button
                      onClick={() => {
                        setNewAttendanceRecord({
                          teacherId: teachers[0]?.id || '',
                          date: attendanceFilterDate,
                          status: 'Hadir',
                          timeIn: '06:45',
                          note: 'Hadir tepat waktu'
                        });
                        setIsAddAttendanceOpen(true);
                      }}
                      className="bg-[#28A745] hover:bg-[#218838] text-white text-xs font-semibold py-2.5 px-4.5 rounded-xl shadow-lg shadow-emerald-700/10 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer self-start md:self-auto"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Catat Kehadiran Baru</span>
                    </button>
                  </div>

                  {/* Filter and Search Bar */}
                  <div className="glass-card p-5 rounded-2xl flex flex-col lg:flex-row gap-4 items-center justify-between">
                    <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                      {/* Date Filter */}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase">TANGGAL</span>
                        <input
                          type="date"
                          value={attendanceFilterDate}
                          onChange={(e) => setAttendanceFilterDate(e.target.value)}
                          className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                        />
                      </div>

                      {/* Status Filter */}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase">STATUS ABSEN</span>
                        <select
                          value={attendanceFilterStatus}
                          onChange={(e) => setAttendanceFilterStatus(e.target.value)}
                          className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                        >
                          <option value="Semua">Semua Status</option>
                          <option value="Hadir">Hadir</option>
                          <option value="Izin">Izin</option>
                          <option value="Sakit">Sakit</option>
                          <option value="Alpha">Alpha</option>
                        </select>
                      </div>

                      {/* Quick helper tag */}
                      <div className="self-end pb-1 text-slate-400 text-[10px] font-semibold italic">
                        *Menampilkan data untuk tanggal terpilih
                      </div>
                    </div>

                    {/* Search Bar */}
                    <div className="w-full lg:w-72 relative">
                      <span className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase block">Cari Nama Guru</span>
                      <div className="relative">
                        <input
                          type="text"
                          value={attendanceSearch}
                          onChange={(e) => setAttendanceSearch(e.target.value)}
                          placeholder="Cari guru atau mapel..."
                          className="w-full pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium glass-input text-slate-700"
                        />
                        <Search className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* Active Stats Mini Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-100 flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                        {statsForDate.hadir}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Hadir</span>
                        <span className="text-sm font-extrabold text-emerald-700">{statsForDate.presenceRate}% Pendidik</span>
                      </div>
                    </div>

                    <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-100 flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                        {statsForDate.izin}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Izin</span>
                        <span className="text-sm font-extrabold text-amber-700">Dalam Penugasan</span>
                      </div>
                    </div>

                    <div className="bg-orange-50/60 p-4 rounded-xl border border-orange-100 flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold">
                        {statsForDate.sakit}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Sakit</span>
                        <span className="text-sm font-extrabold text-orange-700">Izin Medis</span>
                      </div>
                    </div>

                    <div className="bg-rose-50/60 p-4 rounded-xl border border-rose-100 flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                        {statsForDate.alpha}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Alpha</span>
                        <span className="text-sm font-extrabold text-rose-700">Mangkir</span>
                      </div>
                    </div>
                  </div>

                  {/* Main Attendance Table */}
                  <div className="glass-card rounded-3xl p-6 space-y-4">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200/80 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                            <th className="py-3 px-4">No</th>
                            <th className="py-3 px-4">Nama Tenaga Pendidik</th>
                            <th className="py-3 px-4">Mata Pelajaran</th>
                            <th className="py-3 px-4">Waktu Masuk</th>
                            <th className="py-3 px-4">Tanggal</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Keterangan</th>
                            <th className="py-3 px-4 text-center">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="text-xs font-medium text-slate-700 divide-y divide-slate-100">
                          {filteredAttendance.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-12 text-center text-slate-400">
                                <div className="flex flex-col items-center justify-center space-y-2">
                                  <AlertTriangle className="w-8 h-8 text-slate-300" />
                                  <span className="text-slate-500 font-semibold text-sm">Tidak ada catatan kehadiran</span>
                                  <span className="text-xs text-slate-400">Silakan sesuaikan filter tanggal atau tambahkan baru.</span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            paginatedAttendance.map((record, index) => (
                              <tr key={record.id} className="hover:bg-slate-50/60 transition-colors duration-200">
                                <td className="py-3.5 px-4 text-slate-400">
                                  {(attendancePage - 1) * attendanceItemsPerPage + index + 1}
                                </td>
                                <td className="py-3.5 px-4 font-bold text-slate-800">{record.teacherName}</td>
                                <td className="py-3.5 px-4">{record.subject}</td>
                                <td className="py-3.5 px-4 font-mono font-bold text-[#1B6CA8]">
                                  {record.timeIn || '-- : --'}
                                </td>
                                <td className="py-3.5 px-4 font-mono text-slate-500">{record.date}</td>
                                <td className="py-3.5 px-4">
                                  <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                    record.status === 'Hadir' ? 'bg-emerald-100 text-emerald-700' :
                                    record.status === 'Izin' ? 'bg-amber-100 text-amber-700' :
                                    record.status === 'Sakit' ? 'bg-orange-100 text-orange-700' :
                                    'bg-rose-100 text-rose-700'
                                  }`}>
                                    {record.status}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-slate-500 font-light max-w-xs truncate">{record.note}</td>
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    onClick={() => {
                                      if (confirm(`Yakin ingin menghapus catatan kehadiran guru ${record.teacherName}?`)) {
                                        setAttendance(attendance.filter(a => a.id !== record.id));
                                        showToast(`Catatan absensi ${record.teacherName} dihapus.`);
                                      }
                                    }}
                                    className="p-1 text-rose-500 hover:bg-rose-50 rounded transition-all duration-200 cursor-pointer inline-flex"
                                    title="Hapus"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Bar */}
                    {filteredAttendance.length > 0 && (
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <span className="text-xs text-slate-500">
                          Menampilkan <strong>{Math.min(filteredAttendance.length, (attendancePage - 1) * attendanceItemsPerPage + 1)}-{Math.min(filteredAttendance.length, attendancePage * attendanceItemsPerPage)}</strong> dari <strong>{filteredAttendance.length}</strong> catatan
                        </span>
                        <div className="flex items-center space-x-2">
                          <button
                            disabled={attendancePage === 1}
                            onClick={() => setAttendancePage(p => Math.max(1, p - 1))}
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 rounded-xl transition-all cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-xs font-bold text-slate-700 px-3 py-1.5 bg-slate-100 rounded-xl">
                            {attendancePage} / {totalAttendancePages}
                          </span>
                          <button
                            disabled={attendancePage === totalAttendancePages}
                            onClick={() => setAttendancePage(p => Math.min(totalAttendancePages, p + 1))}
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 rounded-xl transition-all cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* =========================================
                  PAGE 4 — DATA PENDIDIK (CRUD)
                  ========================================= */}
              {activeTab === 'teachers' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                >
                  {/* Top action */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">Manajemen Data Guru</h2>
                      <p className="text-slate-400 text-xs mt-0.5">Tambah, ubah, atau hapus database pendidik institusi sekolah.</p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingTeacher(null);
                        setTeacherForm({ name: '', subject: '', gender: 'L', phone: '', status: 'Aktif' });
                        setIsAddTeacherOpen(true);
                      }}
                      className="bg-[#1B6CA8] hover:bg-[#0F4C75] text-white text-xs font-semibold py-2.5 px-4.5 rounded-xl shadow-lg shadow-sky-800/15 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer self-start md:self-auto"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Guru Baru</span>
                    </button>
                  </div>

                  {/* Filter and Search */}
                  <div className="glass-card p-5 rounded-2xl flex flex-col lg:flex-row gap-4 items-center justify-between">
                    <div className="flex items-center gap-3 w-full lg:w-auto">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase">FILTER STATUS</span>
                        <select
                          value={teacherFilterStatus}
                          onChange={(e) => setTeacherFilterStatus(e.target.value)}
                          className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                        >
                          <option value="Semua">Semua Status</option>
                          <option value="Aktif">Aktif</option>
                          <option value="Nonaktif">Nonaktif</option>
                        </select>
                      </div>
                      <div className="self-end pb-1 text-slate-400 text-[10px] font-semibold italic">
                        Jumlah: {filteredTeachers.length} Guru terfilter
                      </div>
                    </div>

                    <div className="w-full lg:w-80">
                      <span className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase block">Cari Guru</span>
                      <div className="relative">
                        <input
                          type="text"
                          value={teacherSearch}
                          onChange={(e) => setTeacherSearch(e.target.value)}
                          placeholder="Cari guru berdasarkan nama atau mapel..."
                          className="w-full pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium glass-input text-slate-700"
                        />
                        <Search className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* Table List of Teachers */}
                  <div className="glass-card rounded-3xl p-6">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200/80 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                            <th className="py-3 px-4">No</th>
                            <th className="py-3 px-4">Nama Lengkap</th>
                            <th className="py-3 px-4">Mata Pelajaran</th>
                            <th className="py-3 px-4">L/P</th>
                            <th className="py-3 px-4">No. Telepon</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-center">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="text-xs font-medium text-slate-700 divide-y divide-slate-100">
                          {filteredTeachers.map((teacher, index) => (
                            <tr key={teacher.id} className="hover:bg-slate-50/60 transition-colors duration-200">
                              <td className="py-3.5 px-4 text-slate-400 font-mono">{index + 1}</td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-extrabold flex items-center justify-center border border-slate-200">
                                    {teacher.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-bold text-slate-800">{teacher.name}</p>
                                    <span className="text-[10px] font-mono text-slate-400">{teacher.id}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-semibold text-[#1B6CA8]">{teacher.subject}</td>
                              <td className="py-3.5 px-4">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                                  teacher.gender === 'L' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                                }`}>
                                  {teacher.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 font-mono text-slate-600">{teacher.phone}</td>
                              <td className="py-3.5 px-4">
                                <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  teacher.status === 'Aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                                }`}>
                                  {teacher.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <div className="flex items-center justify-center space-x-2">
                                  <button
                                    onClick={() => handleStartEditTeacher(teacher)}
                                    className="p-1 text-[#1B6CA8] hover:bg-sky-50 rounded transition-all cursor-pointer"
                                    title="Edit"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setIsDeleteTeacherConfirmOpen(teacher.id)}
                                    className="p-1 text-rose-500 hover:bg-rose-50 rounded transition-all cursor-pointer"
                                    title="Hapus"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* =========================================
                  PAGE 5 — LAPORAN BULANAN
                  ========================================= */}
              {activeTab === 'reports' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">Laporan Rekap Kehadiran</h2>
                      <p className="text-slate-400 text-xs mt-0.5">Analisis persentase kehadiran guru per rentang periode bulanan.</p>
                    </div>
                  </div>

                  {/* Period Filter Card */}
                  <div className="glass-card p-6 rounded-3xl space-y-5">
                    <h3 className="font-semibold text-slate-800 text-sm border-b border-slate-100 pb-3">Filter Jangkauan Laporan</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="flex flex-col">
                        <label className="text-xs font-semibold text-slate-600 mb-2 uppercase">Tanggal Mulai</label>
                        <input
                          type="date"
                          value={reportStartDate}
                          onChange={(e) => setReportStartDate(e.target.value)}
                          className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                        />
                      </div>

                      <div className="flex flex-col">
                        <label className="text-xs font-semibold text-slate-600 mb-2 uppercase">Tanggal Selesai</label>
                        <input
                          type="date"
                          value={reportEndDate}
                          onChange={(e) => setReportEndDate(e.target.value)}
                          className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                        />
                      </div>

                      <div className="flex flex-col">
                        <label className="text-xs font-semibold text-slate-600 mb-2 uppercase">Nama Pendidik</label>
                        <select
                          value={reportTeacherId}
                          onChange={(e) => setReportTeacherId(e.target.value)}
                          className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                        >
                          <option value="Semua">Semua Tenaga Pendidik</option>
                          {teachers.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-3 pt-2">
                      <button
                        onClick={() => {
                          setReportStartDate('2026-05-01');
                          setReportEndDate('2026-06-30');
                          setReportTeacherId('Semua');
                        }}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        Reset Filter
                      </button>
                      <button
                        onClick={() => showToast('Menghitung laporan hasil periode terbaru...')}
                        className="px-4.5 py-2 bg-[#1B6CA8] hover:bg-[#0F4C75] text-white font-semibold text-xs rounded-xl transition-all shadow-md cursor-pointer"
                      >
                        Tampilkan Laporan
                      </button>
                    </div>
                  </div>

                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Hadir</span>
                      <span className="text-xl font-extrabold text-slate-800 block mt-1">{reportSummary.totalHadir}</span>
                      <span className="text-[9px] text-slate-400">Total Hari Log</span>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Izin</span>
                      <span className="text-xl font-extrabold text-amber-600 block mt-1">{reportSummary.totalIzin}</span>
                      <span className="text-[9px] text-slate-400">Total Hari Log</span>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Sakit</span>
                      <span className="text-xl font-extrabold text-orange-600 block mt-1">{reportSummary.totalSakit}</span>
                      <span className="text-[9px] text-slate-400">Total Hari Log</span>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Alpha</span>
                      <span className="text-xl font-extrabold text-rose-600 block mt-1">{reportSummary.totalAlpha}</span>
                      <span className="text-[9px] text-rose-400">Peringatan Akumulasi</span>
                    </div>

                    <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 text-center col-span-2 md:col-span-1">
                      <span className="text-[10px] font-bold text-emerald-700 block uppercase">Rasio Kehadiran</span>
                      <span className="text-xl font-extrabold text-emerald-700 block mt-1">{reportSummary.percentage}</span>
                      <span className="text-[9px] text-emerald-600 font-semibold bg-white/60 px-1.5 rounded inline-block">Sangat Baik</span>
                    </div>
                  </div>

                  {/* Results Table */}
                  <div className="glass-card rounded-3xl p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="font-semibold text-slate-800 text-base">Hasil Komparasi Persentase Guru</h3>
                        <p className="text-slate-400 text-xs mt-0.5">Laporan rekapitulasi data absensi pendidik individu</p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => triggerDownload('PDF')}
                          className="bg-red-600 hover:bg-red-700 text-white font-semibold text-xs py-2 px-3.5 rounded-xl transition-all duration-300 flex items-center space-x-1.5 cursor-pointer shadow-md"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh PDF</span>
                        </button>
                        <button
                          onClick={() => triggerDownload('EXCEL')}
                          className="bg-[#28A745] hover:bg-emerald-700 text-white font-semibold text-xs py-2 px-3.5 rounded-xl transition-all duration-300 flex items-center space-x-1.5 cursor-pointer shadow-md"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh Excel</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200/80 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                            <th className="py-3 px-4">Nama Tenaga Pendidik</th>
                            <th className="py-3 px-4">Mata Pelajaran</th>
                            <th className="py-3 px-4">Hadir (Hari)</th>
                            <th className="py-3 px-4">Izin (Hari)</th>
                            <th className="py-3 px-4">Sakit (Hari)</th>
                            <th className="py-3 px-4">Alpha (Hari)</th>
                            <th className="py-3 px-4 text-center">% Kehadiran</th>
                          </tr>
                        </thead>
                        <tbody className="text-xs font-medium text-slate-700 divide-y divide-slate-100">
                          {reportTableData.map(row => (
                            <tr key={row.id} className="hover:bg-slate-50/60 transition-colors duration-200">
                              <td className="py-3.5 px-4 font-bold text-slate-800">{row.name}</td>
                              <td className="py-3.5 px-4 text-slate-500">{row.subject}</td>
                              <td className="py-3.5 px-4 font-semibold text-emerald-600">{row.hadir}</td>
                              <td className="py-3.5 px-4 font-semibold text-amber-600">{row.izin}</td>
                              <td className="py-3.5 px-4 font-semibold text-orange-600">{row.sakit}</td>
                              <td className="py-3.5 px-4 font-semibold text-rose-600">{row.alpha}</td>
                              <td className="py-3.5 px-4 text-center">
                                <span className={`inline-block px-3 py-1 rounded-xl text-xs font-bold font-mono ${
                                  parseFloat(row.percentage) >= 90 ? 'bg-emerald-100 text-emerald-700' :
                                  parseFloat(row.percentage) >= 75 ? 'bg-amber-100 text-amber-700' :
                                  'bg-rose-100 text-rose-700'
                                }`}>
                                  {row.percentage}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* =========================================
                  PAGE 6 — PENGATURAN AKUN
                  ========================================= */}
              {activeTab === 'settings' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">Pengaturan Akun</h2>
                    <p className="text-slate-400 text-xs mt-0.5">Konfigurasi profile admin sekolah dan keamanan kredensial.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Profile Card Visualizer */}
                    <div className="glass-card p-6 rounded-3xl text-center flex flex-col items-center justify-center space-y-4">
                      <div className="relative">
                        <img
                          src={userProfile.avatar}
                          alt={userProfile.name}
                          className="w-24 h-24 rounded-2xl object-cover border-4 border-[#1B6CA8]/30 shadow-lg"
                        />
                        <span className="absolute bottom-[-6px] right-[-6px] bg-emerald-500 text-white p-1 rounded-lg shadow-md border-2 border-white pulse-green text-[10px] font-bold">
                          ONLINE
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-800 text-lg leading-snug">{userProfile.name}</h3>
                        <p className="text-slate-400 text-xs font-medium mt-0.5">{userProfile.role}</p>
                      </div>

                      <div className="w-full pt-4 border-t border-slate-100 space-y-3.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-semibold">Institusi</span>
                          <span className="font-bold text-slate-700">{userProfile.schoolName}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-semibold">Username</span>
                          <span className="font-bold text-slate-700">admin_presenza</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-semibold">Akses Terakhir</span>
                          <span className="font-mono text-slate-600 font-bold bg-slate-100 px-1.5 py-0.5 rounded">
                            2026-06-26
                          </span>
                        </div>
                      </div>

                      {/* Avatar Presets Selection */}
                      <div className="w-full pt-4 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 block mb-2 uppercase">Ganti Foto Profil</span>
                        <div className="flex justify-center space-x-2">
                          {avatarPresets.map((imgUrl, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setUserProfile({ ...userProfile, avatar: imgUrl })}
                              className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                                userProfile.avatar === imgUrl ? 'border-[#1B6CA8] scale-105' : 'border-transparent hover:border-slate-300'
                              }`}
                            >
                              <img src={imgUrl} className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Profile forms / Safety */}
                    <div className="lg:col-span-2 space-y-6">
                      
                      {/* Section Tab Form 1: Edit Profile details */}
                      <div className="glass-card p-6 rounded-3xl space-y-4">
                        <h3 className="font-bold text-slate-800 text-base flex items-center space-x-2 border-b border-slate-100 pb-3">
                          <User className="w-4.5 h-4.5 text-[#1B6CA8]" />
                          <span>Detail Biodata Akun</span>
                        </h3>

                        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex flex-col">
                            <label className="text-xs font-semibold text-slate-600 mb-2">NAMA LENGKAP</label>
                            <input
                              type="text"
                              value={userProfile.name}
                              onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                              className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                            />
                          </div>

                          <div className="flex flex-col">
                            <label className="text-xs font-semibold text-slate-600 mb-2">EMAIL AKSES</label>
                            <input
                              type="email"
                              value={userProfile.email}
                              onChange={(e) => setUserProfile({ ...userProfile, email: e.target.value })}
                              className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                            />
                          </div>

                          <div className="flex flex-col">
                            <label className="text-xs font-semibold text-slate-600 mb-2">NAMA INSTITUSI SEKOLAH</label>
                            <input
                              type="text"
                              value={userProfile.schoolName}
                              onChange={(e) => setUserProfile({ ...userProfile, schoolName: e.target.value })}
                              className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                            />
                          </div>

                          <div className="flex flex-col">
                            <label className="text-xs font-semibold text-slate-600 mb-2">JABATAN STAF / HAK AKSES</label>
                            <input
                              type="text"
                              value={userProfile.role}
                              onChange={(e) => setUserProfile({ ...userProfile, role: e.target.value })}
                              className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                            />
                          </div>

                          <div className="col-span-1 md:col-span-2 flex justify-end">
                            <button
                              type="submit"
                              className="bg-[#1B6CA8] hover:bg-[#0F4C75] text-white font-semibold text-xs py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md cursor-pointer"
                            >
                              Simpan Perubahan Profil
                            </button>
                          </div>
                        </form>
                      </div>

                      {/* Section Tab Form 2: Change Password security */}
                      <div className="glass-card p-6 rounded-3xl space-y-4">
                        <h3 className="font-bold text-slate-800 text-base flex items-center space-x-2 border-b border-slate-100 pb-3">
                          <Shield className="w-4.5 h-4.5 text-[#1B6CA8]" />
                          <span>Keamanan Kredensial (Ganti Sandi)</span>
                        </h3>

                        <form onSubmit={handleSavePassword} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="flex flex-col">
                              <label className="text-xs font-semibold text-slate-600 mb-2">KATA SANDI LAMA</label>
                              <input
                                type="password"
                                value={passwordState.oldPassword}
                                onChange={(e) => setPasswordState({ ...passwordState, oldPassword: e.target.value })}
                                placeholder="••••••••"
                                className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                              />
                            </div>

                            <div className="flex flex-col">
                              <label className="text-xs font-semibold text-slate-600 mb-2">KATA SANDI BARU</label>
                              <input
                                type="password"
                                value={passwordState.newPassword}
                                onChange={(e) => setPasswordState({ ...passwordState, newPassword: e.target.value })}
                                placeholder="••••••••"
                                className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                              />
                            </div>

                            <div className="flex flex-col">
                              <label className="text-xs font-semibold text-slate-600 mb-2">KONFIRMASI SANDI BARU</label>
                              <input
                                type="password"
                                value={passwordState.confirmPassword}
                                onChange={(e) => setPasswordState({ ...passwordState, confirmPassword: e.target.value })}
                                placeholder="••••••••"
                                className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end pt-2">
                            <button
                              type="submit"
                              className="bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md cursor-pointer"
                            >
                              Ganti Kata Sandi Baru
                            </button>
                          </div>
                        </form>
                      </div>

                    </div>
                  </div>
                </motion.div>
              )}

            </div>
          </main>
        </div>
      )}

      {/* ==========================================================
          MODALS SECTION (Interactive overlays using React state)
          ========================================================== */}
      
      {/* 1. Modal: TAMBAH / EDIT GURU */}
      {(isAddTeacherOpen || editingTeacher) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-100"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#1B6CA8] to-[#17A2B8] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingTeacher ? `Edit Data Guru: ${editingTeacher.name}` : 'Tambah Guru Pendidik Baru'}
              </h3>
              <button
                onClick={() => {
                  setIsAddTeacherOpen(false);
                  setEditingTeacher(null);
                  setTeacherForm({ name: '', subject: '', gender: 'L', phone: '', status: 'Aktif' });
                }}
                className="text-white hover:text-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={editingTeacher ? handleUpdateTeacher : handleAddTeacher} className="p-6 space-y-4">
              <div className="flex flex-col">
                <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Siti Rahayu, M.Pd"
                  value={teacherForm.name}
                  onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Mata Pelajaran</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bahasa Indonesia"
                  value={teacherForm.subject}
                  onChange={(e) => setTeacherForm({ ...teacherForm, subject: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Jenis Kelamin</label>
                  <select
                    value={teacherForm.gender}
                    onChange={(e) => setTeacherForm({ ...teacherForm, gender: e.target.value as 'L' | 'P' })}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>

                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Status Status</label>
                  <select
                    value={teacherForm.status}
                    onChange={(e) => setTeacherForm({ ...teacherForm, status: e.target.value as 'Aktif' | 'Nonaktif' })}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Nomor Telepon</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 081234567890"
                  value={teacherForm.phone}
                  onChange={(e) => setTeacherForm({ ...teacherForm, phone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1B6CA8]"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddTeacherOpen(false);
                    setEditingTeacher(null);
                    setTeacherForm({ name: '', subject: '', gender: 'L', phone: '', status: 'Aktif' });
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-[#1B6CA8] hover:bg-[#0F4C75] text-white font-semibold text-xs rounded-xl transition-all shadow-md cursor-pointer"
                >
                  {editingTeacher ? 'Simpan Edit' : 'Simpan Guru'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* 2. Modal: CATAT KEHADIRAN BARU */}
      {isAddAttendanceOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-100"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#28A745] to-[#218838] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Catat Absensi Pendidik Baru</h3>
              <button
                onClick={() => setIsAddAttendanceOpen(false)}
                className="text-white hover:text-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddAttendance} className="p-6 space-y-4">
              <div className="flex flex-col">
                <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Pilih Tenaga Pendidik</label>
                <select
                  value={newAttendanceRecord.teacherId}
                  onChange={(e) => {
                    const selected = teachers.find(t => t.id === e.target.value);
                    setNewAttendanceRecord({
                      ...newAttendanceRecord,
                      teacherId: e.target.value,
                      note: selected ? `${selected.name} hadir` : ''
                    });
                  }}
                  required
                  className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#28A745]"
                >
                  <option value="">-- Pilih Guru --</option>
                  {teachers.filter(t => t.status === 'Aktif').map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.subject})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={newAttendanceRecord.date}
                    onChange={(e) => setNewAttendanceRecord({ ...newAttendanceRecord, date: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#28A745]"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Status Presensi</label>
                  <select
                    value={newAttendanceRecord.status}
                    onChange={(e) => {
                      const statusVal = e.target.value as AttendanceStatus;
                      setNewAttendanceRecord({
                        ...newAttendanceRecord,
                        status: statusVal,
                        note: statusVal === 'Hadir' ? 'Hadir tepat waktu' :
                              statusVal === 'Izin' ? 'Izin kedinasan' :
                              statusVal === 'Sakit' ? 'Sakit dengan surat dokter' : 'Tanpa keterangan'
                      });
                    }}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#28A745]"
                  >
                    <option value="Hadir">Hadir</option>
                    <option value="Izin">Izin</option>
                    <option value="Sakit">Sakit</option>
                    <option value="Alpha">Alpha</option>
                  </select>
                </div>
              </div>

              {newAttendanceRecord.status === 'Hadir' && (
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Waktu Masuk</label>
                  <input
                    type="time"
                    required
                    value={newAttendanceRecord.timeIn}
                    onChange={(e) => setNewAttendanceRecord({ ...newAttendanceRecord, timeIn: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#28A745]"
                  />
                </div>
              )}

              <div className="flex flex-col">
                <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase">Catatan / Keterangan</label>
                <textarea
                  placeholder="Contoh: Hadir piket pagi / Sakit flu"
                  rows={2}
                  value={newAttendanceRecord.note}
                  onChange={(e) => setNewAttendanceRecord({ ...newAttendanceRecord, note: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#28A745]"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddAttendanceOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-[#28A745] hover:bg-[#218838] text-white font-semibold text-xs rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Simpan Absensi
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* 3. Modal: KONFIRMASI HAPUS GURU */}
      {isDeleteTeacherConfirmOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden border border-slate-100"
          >
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-base">Konfirmasi Hapus</h3>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                  Apakah Anda benar-benar yakin ingin menghapus data pendidik ini dari sistem? Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
              <div className="flex items-center justify-center space-x-3 pt-2">
                <button
                  onClick={() => setIsDeleteTeacherConfirmOpen(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleDeleteTeacher(isDeleteTeacherConfirmOpen)}
                  className="px-4.5 py-2 bg-[#DC3545] hover:bg-rose-700 text-white font-semibold text-xs rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
