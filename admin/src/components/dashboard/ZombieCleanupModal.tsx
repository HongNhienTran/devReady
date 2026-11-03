import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { adminDashboardService } from '@/services/adminDashboardService';
import { ZombieSessionItem } from '@/types';
import { CheckCircle2, Clock, Paintbrush, User, Video, MessageSquare } from 'lucide-react';

interface ZombieCleanupModalProps {
  isOpen: boolean;
  onClose: () => void;
  zombieSessions: ZombieSessionItem[];
  onSuccess: () => void;
}

const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'INITIALIZED':
      return 'Chờ bắt đầu';
    case 'IN_PROGRESS':
      return 'Đang diễn ra';
    case 'COMPLETED':
      return 'Hoàn thành';
    case 'CANCELLED':
      return 'Đã hủy';
    default:
      return status;
  }
};

export const ZombieCleanupModal: React.FC<ZombieCleanupModalProps> = ({
  isOpen,
  onClose,
  zombieSessions,
  onSuccess,
}) => {
  const [isCleaning, setIsCleaning] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleCleanup = async () => {
    setIsCleaning(true);
    setSuccessMessage(null);
    try {
      const res = await adminDashboardService.cleanupZombieSessions();
      setSuccessMessage(res.data?.message || 'Đã dọn dẹp thành công các phiên treo!');
      onSuccess();
      setTimeout(() => {
        onClose();
        setSuccessMessage(null);
      }, 1500);
    } catch (err: any) {
      alert(err?.message || 'Không thể dọn dẹp phiên treo.');
    } finally {
      setIsCleaning(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Dọn dẹp phiên phỏng vấn bị treo"
      maxWidth="xl"
    >
      <div className="space-y-4">
        {successMessage && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="max-h-[50vh] overflow-y-auto pr-1">
          {zombieSessions.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Hệ thống hiện không có phiên phỏng vấn nào bị treo hoặc quá hạn.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 bg-white">
              {zombieSessions.map((session) => {
                const isVideo = session.interviewType === 'VIDEO_CALL' || session.interviewType === 'VIDEO';

                return (
                  <div key={session.id} className="p-3.5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                          <User className="w-3.5 h-3.5" />
                        </span>
                        <div>
                          <h4 className="font-semibold text-xs text-slate-900">{session.candidateName}</h4>
                          <p className="text-[11px] text-slate-400">{session.candidateEmail}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* Badge loại hình phỏng vấn (Video Call hoặc Text Chat) */}
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${isVideo
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-sky-50 text-sky-700 border-sky-200'
                            }`}
                        >
                          {isVideo ? (
                            <Video className="w-3 h-3 text-purple-600" />
                          ) : (
                            <MessageSquare className="w-3 h-3 text-sky-600" />
                          )}
                        </span>

                        {/* Badge trạng thái */}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${session.status === 'INITIALIZED'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : session.status === 'IN_PROGRESS'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                        >
                          {getStatusLabel(session.status)}
                        </span>
                      </div>
                    </div>


                    <p className="mt-1.5 text-[11px] text-rose-700 italic">
                      Lý do: {session.stuckReason}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <span className="shrink-0 whitespace-nowrap text-xs text-emerald-600">
            Trạng thái sau khi dọn dẹp:{' '}
            <strong className="font-semibold">Đã hủy</strong>
          </span>

          <Button
            variant="primary"
            size="sm"
            onClick={handleCleanup}
            disabled={isCleaning || zombieSessions.length === 0}
            className="min-w-[140px] shrink-0 whitespace-nowrap gap-1.5"
          >
            <span className="inline-flex gap-2"><Paintbrush className="w-3.5 h-3.5 shrink-0" />{isCleaning ? 'Đang dọn dẹp...' : 'Dọn dẹp'}</span>


          </Button>
        </div>
      </div>
    </Modal>
  );
};
