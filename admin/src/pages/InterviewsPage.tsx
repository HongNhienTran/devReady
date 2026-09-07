import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminInterviewService } from '@/services/adminInterviewService';
import { AdminInterviewSession } from '@/types';
import { InterviewFilterBar } from '@/components/interviews/InterviewFilterBar';
import { InterviewTable } from '@/components/interviews/InterviewTable';

export const InterviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<AdminInterviewSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminInterviewService.getInterviewSessions({
        page: currentPage,
        size: pageSize,
        search: searchQuery.trim() || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setSessions(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load interview sessions:', e);
      setSessions([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, statusFilter]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Filter & Control Bar */}
      <InterviewFilterBar
        totalElements={totalElements}
        onRefresh={loadSessions}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(0);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setCurrentPage(0);
        }}
      />

      {/* Table */}
      <InterviewTable
        sessions={sessions}
        isLoading={isLoading}
        onViewDetail={(id) => navigate(`/interviews/${id}`)}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};
