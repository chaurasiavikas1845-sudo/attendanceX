import React, { useEffect, useState } from 'react';
import { Save, X } from 'lucide-react';
import type { AdminStudentAttendanceRow, BatchGroup, StudentGender } from '../types/attendance';

interface AdminStudentModalProps {
  open: boolean;
  editingStudent: AdminStudentAttendanceRow | null;
  branches: string[];
  defaultBranch: string;
  onClose: () => void;
  onSave: (payload: {
    isEdit: boolean;
    roll: string;
    fullName: string;
    branch: string;
    batch: BatchGroup;
    gender: StudentGender;
    enrollmentNumber?: string;
    fatherName?: string;
    tpBatch?: string;
  }) => Promise<void>;
}

export function AdminStudentModal({
  open,
  editingStudent,
  branches,
  defaultBranch,
  onClose,
  onSave,
}: AdminStudentModalProps) {
  const [roll, setRoll] = useState('');
  const [fullName, setFullName] = useState('');
  const [branch, setBranch] = useState(defaultBranch);
  const [batch, setBatch] = useState<BatchGroup>('P1/T1');
  const [gender, setGender] = useState<StudentGender>('male');
  const [enrollmentNumber, setEnrollmentNumber] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [tpBatch, setTpBatch] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingStudent) {
      setRoll(editingStudent.roll);
      setFullName(editingStudent.fullName);
      setBranch(editingStudent.branch);
      setBatch(editingStudent.batch);
      setGender(editingStudent.gender);
      setEnrollmentNumber(editingStudent.enrollmentNumber || '');
      setFatherName(editingStudent.fatherName || '');
      setTpBatch(editingStudent.tpBatch || '');
    } else {
      setRoll('');
      setFullName('');
      setBranch(defaultBranch || branches[0] || '');
      setBatch('P1/T1');
      setGender('male');
      setEnrollmentNumber('');
      setFatherName('');
      setTpBatch('');
    }
  }, [open, editingStudent, defaultBranch, branches]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSave({
        isEdit: Boolean(editingStudent),
        roll: roll.trim().toLowerCase(),
        fullName: fullName.trim(),
        branch: branch.trim(),
        batch,
        gender,
        ...(enrollmentNumber.trim() ? { enrollmentNumber: enrollmentNumber.trim() } : {}),
        ...(fatherName.trim() ? { fatherName: fatherName.trim() } : {}),
        ...(tpBatch.trim() ? { tpBatch: tpBatch.trim().toUpperCase() } : {}),
      });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingStudent ? 'Edit Student Record' : 'Add New Student'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    >
      <div className="ios-card w-full max-w-md p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              {editingStudent ? 'Edit Student Record' : 'Add New Student'}
            </h3>
            <p className="text-xs text-[var(--muted)]">
              {editingStudent
                ? `Updating identity details for roll ${editingStudent.roll}. Roll numbers remain unique and immutable.`
                : 'Register a unique roll number inside any branch and section.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="ios-btn ios-btn-soft p-2"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="modal-roll" className="block text-xs font-medium text-[var(--sub)] mb-1">
              Roll Number (Unique)
            </label>
            <input
              id="modal-roll"
              type="text"
              required
              disabled={Boolean(editingStudent)}
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              placeholder="e.g. 2026051299"
              className="ios-input w-full px-3.5 py-2.5 text-sm font-mono-tabular disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor="modal-name" className="block text-xs font-medium text-[var(--sub)] mb-1">
              Full Name
            </label>
            <input
              id="modal-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="ios-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="modal-branch" className="block text-xs font-medium text-[var(--sub)] mb-1">
              Branch &amp; Section
            </label>
            <select
              id="modal-branch"
              required
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="ios-input w-full px-3.5 py-2.5 text-sm"
            >
              {branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="modal-batch" className="block text-xs font-medium text-[var(--sub)] mb-1">
                Batch Group
              </label>
              <select
                id="modal-batch"
                value={batch}
                onChange={(e) => setBatch(e.target.value as BatchGroup)}
                className="ios-input w-full px-3 py-2.5 text-sm"
              >
                <option value="P1/T1">P1/T1</option>
                <option value="P2/T2">P2/T2</option>
              </select>
            </div>
            <div>
              <label htmlFor="modal-gender" className="block text-xs font-medium text-[var(--sub)] mb-1">
                Gender
              </label>
              <select
                id="modal-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as StudentGender)}
                className="ios-input w-full px-3 py-2.5 text-sm"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="modal-enrollment" className="block text-xs font-medium text-[var(--sub)] mb-1">
                Enrollment No. (Optional)
              </label>
              <input
                id="modal-enrollment"
                type="text"
                value={enrollmentNumber}
                onChange={(e) => setEnrollmentNumber(e.target.value)}
                placeholder="e.g. 2026CED0444"
                className="ios-input w-full px-3 py-2.5 text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label htmlFor="modal-tp-batch" className="block text-xs font-medium text-[var(--sub)] mb-1">
                T/P Batch (Optional)
              </label>
              <input
                id="modal-tp-batch"
                type="text"
                value={tpBatch}
                onChange={(e) => setTpBatch(e.target.value)}
                placeholder="e.g. CE1B1"
                className="ios-input w-full px-3 py-2.5 text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <label htmlFor="modal-father" className="block text-xs font-medium text-[var(--sub)] mb-1">
              Father&apos;s Name (Optional)
            </label>
            <input
              id="modal-father"
              type="text"
              value={fatherName}
              onChange={(e) => setFatherName(e.target.value)}
              placeholder="e.g. Rajesh Kumar"
              className="ios-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="ios-btn ios-btn-soft px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="ios-btn ios-btn-charcoal px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{busy ? 'Saving...' : editingStudent ? 'Save Changes' : 'Add Student'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
