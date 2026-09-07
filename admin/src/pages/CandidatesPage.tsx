import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminCandidateService } from '@/services/adminCandidateService';
import { CandidateItem } from '@/types';
import { CandidateFilterBar } from '@/components/candidates/CandidateFilterBar';
import { CandidateTable } from '@/components/candidates/CandidateTable';
import { CandidateStatusModal } from '@/components/candidates/CandidateStatusModal';

export const CandidatesPage: React.FC = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<CandidateItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [careerFilter, setCareerFilter] = useState<string>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Lock/Unlock Modal
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadCandidates = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminCandidateService.getCandidates({
        page: currentPage,
        size: pageSize,
        search: searchQuery.trim() || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        career: careerFilter === 'ALL' ? undefined : careerFilter,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setCandidates(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (err) {
      console.error('Failed to load candidates:', err);
      setCandidates([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, statusFilter, careerFilter]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const handleToggleLockStatus = async () => {
    if (!selectedCandidate) return;
    const nextStatus = selectedCandidate.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setIsUpdating(true);

    try {
      await adminCandidateService.updateCandidateStatus(selectedCandidate.id, nextStatus);
      setCandidates((prev) =>
        prev.map((c) => (c.id === selectedCandidate.id ? { ...c, status: nextStatus } : c))
      );
      setIsModalOpen(false);
    } catch (e) {
      console.error('Failed to toggle status:', e);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Filter & Control Bar */}
      <CandidateFilterBar
        totalElements={totalElements}
        onRefresh={loadCandidates}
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
        careerFilter={careerFilter}
        onCareerChange={(val) => {
          setCareerFilter(val);
          setCurrentPage(0);
        }}
      />

      {/* Candidates Data Table */}
      <CandidateTable
        candidates={candidates}
        isLoading={isLoading}
        onViewCandidate={(id) => navigate(`/candidates/${id}`)}
        onToggleStatusClick={(cand) => {
          setSelectedCandidate(cand);
          setIsModalOpen(true);
        }}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
      />

      {/* Confirmation Modal */}
      <CandidateStatusModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        candidate={selectedCandidate}
        onConfirm={handleToggleLockStatus}
        isUpdating={isUpdating}
      />
    </div>
  );
};
