// Utility formatters and calculations for Candidate Detail

export const getInitials = (name?: string | null): string => {
  if (!name || !name.trim()) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const formatDateTime = (dateStr?: string | null): string => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  } catch {
    return dateStr;
  }
};

export const formatDateOnly = (dateStr?: string | null): string => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
};

export const formatEducation = (edu?: string | null): string => {
  if (!edu || !edu.trim()) return 'Chưa cập nhật thông tin học vấn';
  try {
    const p = JSON.parse(edu);
    if (p && typeof p === 'object') {
      const parts = [p.degree, p.school, p.major ? `(${p.major})` : ''].filter(Boolean);
      return parts.length > 0 ? parts.join(' - ') : 'Chưa cập nhật thông tin học vấn';
    }
  } catch {
    // If it's already a plain string, return it
  }
  return edu;
};

export const formatExperience = (exp?: string | null): string => {
  if (!exp || !exp.trim()) return 'Chưa có thông tin kinh nghiệm làm việc chi tiết nào được ghi nhận.';
  try {
    const p = JSON.parse(exp);
    if (Array.isArray(p)) {
      if (p.length === 0) return 'Chưa có thông tin kinh nghiệm làm việc chi tiết nào được ghi nhận.';
      return p
        .map((i: any) => {
          const pos = i.position?.replace(/_/g, ' ') || 'Vị trí';
          const lvl = i.level || 'Kinh nghiệm';
          const dur = `${i.durationNumber || 1} ${i.durationUnit === 'YEAR' ? 'năm' : 'tháng'}`;
          const comp = i.company ? ` tại ${i.company}` : '';
          return `• ${pos} (${lvl}) - ${dur}${comp}`;
        })
        .join('\n');
    }
  } catch {
    // Plain string
  }
  return exp;
};

export interface ProfileCompletionInfo {
  totalFields: number;
  filledCount: number;
  percentage: number;
  missingLabels: string[];
}

export const calculateProfileCompletion = (profile: {
  address?: string | null;
  bio?: string | null;
  education?: string | null;
  experience?: string | null;
}): ProfileCompletionInfo => {
  const fields = [
    { key: 'address', label: 'Địa chỉ', value: profile.address },
    { key: 'bio', label: 'Giới thiệu (Bio)', value: profile.bio },
    { key: 'education', label: 'Học vấn', value: profile.education },
    { key: 'experience', label: 'Kinh nghiệm', value: profile.experience },
  ];

  const filledCount = fields.filter((f) => f.value && f.value.trim().length > 0).length;
  const percentage = Math.round((filledCount / fields.length) * 100);
  const missingLabels = fields
    .filter((f) => !f.value || f.value.trim().length === 0)
    .map((f) => f.label);

  return {
    totalFields: fields.length,
    filledCount,
    percentage,
    missingLabels,
  };
};

