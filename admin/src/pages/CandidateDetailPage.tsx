import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Calendar,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminCandidateService } from '@/services/adminCandidateService';
import { CandidateItem } from '@/types';

export const CandidateDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState<CandidateItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDetail = async () => {
      try {
        if (id) {
          const res = await adminCandidateService.getCandidateDetail(id);
          if (res.data) setCandidate(res.data);
        }
      } catch (e) {
        // Mock fallback
        setCandidate({
          id: id || 'c1',
          email: 'an.hoang@gmail.com',
          fullName: 'Hoàng Văn An',
          phone: '0912345678',
          status: 'ACTIVE',
          careerGoal: 'SOFTWARE_ENGINEERING',
          positionGoal: 'BACKEND_DEVELOPER',
          education: 'Đại học Bách Khoa TP.HCM - Kỹ thuật phần mềm',
          experience: '2 năm làm việc với Spring Boot, PostgreSQL, Docker, Redis',
          totalInterviews: 5,
          totalCvEvaluations: 3,
          createdAt: '2026-08-20T10:00:00Z',
        });
      } finally {
        setIsLoading(false);
      }
    };
    loadDetail();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">Không tìm thấy thông tin ứng viên.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('/candidates')}>
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Bar with Back Button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/candidates')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách ứng viên</span>
        </button>

        <Badge variant={candidate.status === 'ACTIVE' ? 'success' : 'danger'}>
          {candidate.status === 'ACTIVE' ? 'Tài khoản hoạt động' : 'Tài khoản bị khóa'}
        </Badge>
      </div>

      {/* Main Profile Info Card */}
      <Card className="p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 font-extrabold text-2xl flex items-center justify-center border border-brand-500/20">
              {candidate.fullName.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {candidate.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> {candidate.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> {candidate.phone || 'Chưa cập nhật'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Attributes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-brand-500" />
              Mục tiêu nghề nghiệp
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {candidate.positionGoal || 'Chưa xác định'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-brand-500" />
              Học vấn
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {candidate.education || 'Chưa cập nhật'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-brand-500" />
              Ngày tham gia
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {new Date(candidate.createdAt).toLocaleDateString('vi-VN')}
            </p>
          </div>
        </div>

        {/* Experience Summary */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Kinh nghiệm & Kỹ năng
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 leading-relaxed">
            {candidate.experience || 'Chưa có thông tin kinh nghiệm chi tiết.'}
          </p>
        </div>
      </Card>
    </div>
  );
};
