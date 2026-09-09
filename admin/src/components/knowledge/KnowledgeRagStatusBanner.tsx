import React, { useState } from 'react';
import { BrainCircuit, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface KnowledgeRagStatusBannerProps {
  totalChunks?: number;
  embeddingModel?: string;
  lastSynced?: string;
}

export const KnowledgeRagStatusBanner: React.FC<KnowledgeRagStatusBannerProps> = ({
  totalChunks = 860,
  embeddingModel = 'text-embedding-3',
  lastSynced = '5 phút trước',
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncTime, setSyncTime] = useState(lastSynced);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncTime('Vừa xong');
    }, 1200);
  };

  return (
    <Card className="p-4 bg-gradient-to-r from-blue-900 via-[#172554] to-blue-950 text-white border-blue-800 shadow-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Info */}
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/30 border border-blue-400/30 shadow-inner">
            <BrainCircuit className="h-5 w-5 text-blue-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight">RAG Context Engine & Vector Store</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Sẵn sàng phục vụ AI
              </span>
            </div>
            <p className="text-xs text-blue-200/80 mt-1 leading-relaxed">
              Các tài liệu JD, CV mẫu và Rubrics được tự động cắt chunk và vector hóa để AI Interviewer & AI CV Analyzer truy xuất chính xác khi đánh giá ứng viên.
            </p>
          </div>
        </div>

        {/* Right Stats & Sync Action */}
        <div className="flex flex-wrap items-center gap-4 shrink-0 pt-2 md:pt-0 border-t border-blue-800/60 md:border-t-0">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="block text-[10.5px] text-blue-300 font-medium">Tổng Chunks Vector</span>
              <strong className="text-sm font-black text-white">{totalChunks} chunks</strong>
            </div>
            <div className="h-7 w-px bg-blue-800/80" />
            <div>
              <span className="block text-[10.5px] text-blue-300 font-medium">Model Embeddings</span>
              <strong className="text-xs font-bold text-blue-200">{embeddingModel}</strong>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-blue-300 hidden xl:inline">Đồng bộ: {syncTime}</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSync}
              disabled={isSyncing}
              className="border-blue-400/40 bg-blue-600/40 hover:bg-blue-600/60 text-white h-8 text-xs font-semibold shadow-xs"
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />}
            >
              {isSyncing ? 'Đang Embed...' : 'Đồng bộ Vector'}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
