import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { getStudentCollegeEmail } from '../data/students';
import {
  lookupStudentForOtp,
  resendStudentOtp,
  sendStudentOtp,
  verifyStudentOtp,
} from '../services/crApi';
import type { StudentProfile, ThemeMode, VerifiedStudentLookup } from '../types/attendance';
import { ThemeToggle } from './ThemeToggle';
import { AdminCRPanel } from './AdminCRPanel';
import { CRPortalPanel } from './CRPortalPanel';

interface AuthScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onAuthenticated: (profile: StudentProfile, token: string) => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function AuthScreen({ theme, onToggleTheme, onAuthenticated, onNotify }: AuthScreenProps) {
  const [portalMode, setPortalMode] = useState<'student' | 'cr' | 'admin'>('student');
  const [rollInput, setRollInput] = useState('');
  const [lookingUp, setLookingUp] = useState(false);

  const [verifiedStudent, setVerifiedStudent] = useState<VerifiedStudentLookup | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [expirySeconds, setExpirySeconds] = useState(0);

  const normalizedRollInput = rollInput.trim().toLowerCase();
  const autoPreviewEmail = normalizedRollInput ? getStudentCollegeEmail(normalizedRollInput) : '';

  useEffect(() => {
    if (resendCooldown <= 0 && expirySeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setExpirySeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown, expirySeconds]);

  const handleRollLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!normalizedRollInput) {
      onNotify('Enter your university roll number.', 'danger');
      return;
    }
    setLookingUp(true);
    try {
      const student = await lookupStudentForOtp(normalizedRollInput);
      setVerifiedStudent(student);
      setOtpSent(false);
      setOtpInput('');
      setResendCooldown(0);
      setExpirySeconds(0);
      onNotify(`Verified ${student.fullName}. Ready to send OTP to ${student.email}.`, 'success');
    } catch (err) {
      setVerifiedStudent(null);
      onNotify(
        err instanceof Error ? err.message : 'Roll number not found in student database.',
        'danger'
      );
    } finally {
      setLookingUp(false);
    }
  };

  const resetAuthFlow = () => {
    setVerifiedStudent(null);
    setOtpSent(false);
    setOtpInput('');
    setResendCooldown(0);
    setExpirySeconds(0);
  };

  const handleSendOtp = async () => {
    if (!verifiedStudent) return;
    setSendingOtp(true);
    try {
      const res = otpSent
        ? await resendStudentOtp(verifiedStudent.roll)
        : await sendStudentOtp(verifiedStudent.roll);
      setOtpSent(true);
      setResendCooldown(res.resendCooldownSeconds);
      setExpirySeconds(res.expiresInSeconds);
      onNotify(`6-digit OTP sent to ${res.email}. Valid for 5 minutes.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to send OTP email.', 'danger');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedStudent) {
      resetAuthFlow();
      return;
    }
    const cleanOtp = otpInput.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      onNotify('Enter the 6-digit numeric OTP sent to your college email.', 'danger');
      return;
    }
    setVerifyingOtp(true);
    try {
      const res = await verifyStudentOtp(verifiedStudent.roll, cleanOtp);
      onNotify(`Verified & signed in as ${res.student.fullName}`, 'success');
      onAuthenticated(res.student, res.token);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'OTP verification failed.', 'danger');
    } finally {
      setVerifyingOtp(false);
    }
  };

  if (portalMode === 'cr') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-5 sm:p-8 relative">
        <div className="fixed top-5 right-5 z-40">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <div className="w-full max-w-5xl my-auto">
          <CRPortalPanel
            onNotify={onNotify}
            onBack={() => setPortalMode('student')}
            backLabel="Back to Student Login"
          />
        </div>
      </div>
    );
  }

  if (portalMode === 'admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-5 sm:p-8 relative">
        <div className="fixed top-5 right-5 z-40">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <div className="w-full max-w-6xl my-auto">
          <AdminCRPanel
            onNotify={onNotify}
            onBack={() => setPortalMode('student')}
            backLabel="Back to Student Login"
          />
        </div>
      </div>
    );
  }

  const formatCountdown = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-5 sm:p-8 relative">
      <div className="fixed top-5 right-5 z-40">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      <div className="w-full max-w-sm space-y-6 my-auto">
        <div className="ios-card p-7 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-ios-display text-3xl leading-tight text-[var(--text)]">
              <span className="block font-bold">Attendance</span>
              <span className="block font-light text-[var(--muted)]">Tracker</span>
            </h1>
            <p className="text-xs text-[var(--muted)] pt-1">
              MMMUT College Email OTP Login &amp; GPS Attendance
            </p>
          </div>

          {!verifiedStudent ? (
            <form onSubmit={handleRollLookup} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-roll"
                  className="block text-xs font-medium text-[var(--sub)] mb-2"
                >
                  College Roll Number
                </label>
                <input
                  id="auth-roll"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="e.g. 2026051101"
                  value={rollInput}
                  onChange={(e) => setRollInput(e.target.value)}
                  className="ios-input w-full px-4 py-3 text-sm font-mono-tabular"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-generated-email"
                  className="flex items-center justify-between text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  <span>Auto-Generated College Email</span>
                  <Lock className="w-3 h-3 text-[var(--muted)]" aria-hidden="true" />
                </label>
                <input
                  id="auth-generated-email"
                  type="email"
                  readOnly
                  tabIndex={-1}
                  value={autoPreviewEmail}
                  placeholder="rollnumber@mmmut.ac.in"
                  className="ios-input w-full px-4 py-2.5 text-xs font-mono-tabular opacity-80 cursor-not-allowed"
                />
              </div>

              <button
                type="submit"
                disabled={lookingUp}
                className="ios-btn ios-btn-charcoal w-full p-2 pl-5 text-sm font-medium flex items-center justify-between"
              >
                <span>{lookingUp ? 'Verifying Student...' : 'Verify Roll Number'}</span>
                <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="ios-hero-card p-5 space-y-3">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--on-hero-muted)]">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Registered MMMUT Student</span>
                </div>
                <div className="text-lg font-bold text-[var(--on-hero)] leading-snug">
                  {verifiedStudent.fullName}
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                  <div>
                    <div className="text-[11px] text-[var(--on-hero-muted)]">Roll No</div>
                    <div className="font-semibold font-mono-tabular text-[var(--on-hero)]">
                      {verifiedStudent.roll}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--on-hero-muted)]">Section &amp; Batch</div>
                    <div className="font-semibold text-[var(--on-hero)]">
                      {verifiedStudent.section} · {verifiedStudent.batch}
                    </div>
                  </div>
                </div>
                <div className="text-xs pt-0.5 space-y-1">
                  <div className="text-[11px] text-[var(--on-hero-muted)]">Branch</div>
                  <div className="font-semibold text-[var(--on-hero)]">
                    {verifiedStudent.branch}
                  </div>
                </div>
                <div className="ios-glass-tile p-3 space-y-0.5">
                  <div className="text-[10px] text-[var(--on-hero-muted)] flex items-center justify-between">
                    <span>Locked College Email</span>
                    <Lock className="w-3 h-3" aria-hidden="true" />
                  </div>
                  <div className="text-xs font-semibold font-mono-tabular text-[var(--on-hero)] break-all">
                    {verifiedStudent.email}
                  </div>
                </div>
              </div>

              {!otpSent ? (
                <button
                  type="button"
                  disabled={sendingOtp}
                  onClick={handleSendOtp}
                  className="ios-btn ios-btn-charcoal w-full p-2 pl-5 text-sm font-medium flex items-center justify-between"
                >
                  <span>{sendingOtp ? 'Sending 6-Digit OTP...' : 'Send OTP'}</span>
                  <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              ) : (
                <form onSubmit={handleVerifyOtpSubmit} className="space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <label htmlFor="auth-otp-code" className="font-medium text-[var(--sub)]">
                        Enter 6-Digit Email OTP
                      </label>
                      {expirySeconds > 0 ? (
                        <span className="font-mono-tabular text-[11px] text-[var(--accent-ink)]">
                          Expires {formatCountdown(expirySeconds)}
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-[var(--danger)]">
                          OTP Expired
                        </span>
                      )}
                    </div>
                    <input
                      id="auth-otp-code"
                      type="text"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      autoFocus
                      autoComplete="one-time-code"
                      placeholder="123456"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="ios-input w-full px-4 py-3 text-center text-lg tracking-[0.35em] font-mono-tabular"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={verifyingOtp || otpInput.length !== 6}
                    className="ios-btn ios-btn-charcoal w-full p-2 pl-5 text-sm font-medium flex items-center justify-between"
                  >
                    <span>{verifyingOtp ? 'Verifying OTP...' : 'Verify OTP & Sign In'}</span>
                    <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={sendingOtp || resendCooldown > 0}
                    onClick={handleSendOtp}
                    className="ios-btn ios-btn-soft w-full py-2.5 text-xs font-medium inline-flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {resendCooldown > 0
                        ? `Resend OTP in ${resendCooldown}s`
                        : 'Resend 6-Digit OTP'}
                    </span>
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={resetAuthFlow}
                className="w-full py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Change roll number</span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2 text-center">
          <p className="text-xs text-[var(--muted)]">
            Only verified MMMUT roll numbers ({'@'}mmmut.ac.in) can sign in.
          </p>
          <div className="flex items-center justify-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => setPortalMode('cr')}
              className="font-medium text-[var(--sub)] hover:text-[var(--text)] underline-offset-4 hover:underline cursor-pointer"
            >
              CR Portal Login
            </button>
            <span aria-hidden="true" className="text-[var(--muted)]">·</span>
            <button
              type="button"
              onClick={() => setPortalMode('admin')}
              className="font-medium text-[var(--sub)] hover:text-[var(--text)] underline-offset-4 hover:underline cursor-pointer"
            >
              Admin CR Management
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
