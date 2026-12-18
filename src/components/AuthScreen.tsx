import type { StudentProfile, ThemeMode } from '../types/attendance';
import type { AuthPortalRole } from '../utils/authRoutes';
import { AdminLoginPage } from './AdminLoginPage';
import { CRLoginPage } from './CRLoginPage';
import type { CRAuthenticatedPayload } from './CRPortalPanel';
import { StudentLoginPage } from './StudentLoginPage';
import { ThemeToggle } from './ThemeToggle';

interface AuthScreenProps {
  portalMode: AuthPortalRole;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectPortalMode: (mode: AuthPortalRole) => void;
  onAuthenticated: (profile: StudentProfile, token: string) => void;
  onCRAuthenticated: (payload: CRAuthenticatedPayload) => void;
  onAdminAuthenticated: (adminToken: string) => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function AuthScreen({
  portalMode,
  theme,
  onToggleTheme,
  onSelectPortalMode,
  onAuthenticated,
  onCRAuthenticated,
  onAdminAuthenticated,
  onNotify,
}: AuthScreenProps) {
  const themeClass =
    portalMode === 'admin'
      ? 'role-theme-admin'
      : portalMode === 'cr'
        ? 'role-theme-cr'
        : 'role-theme-student';

  return (
    <div className={`${themeClass} min-h-screen flex flex-col items-center justify-center p-5 sm:p-8 relative`}>
      <div className="fixed top-5 right-5 z-40">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      {portalMode === 'admin' ? (
        <AdminLoginPage
          onAdminAuthenticated={onAdminAuthenticated}
          onNavigatePortal={onSelectPortalMode}
          onNotify={onNotify}
        />
      ) : portalMode === 'cr' ? (
        <CRLoginPage
          onCRAuthenticated={onCRAuthenticated}
          onNavigatePortal={onSelectPortalMode}
          onNotify={onNotify}
        />
      ) : (
        <StudentLoginPage
          onAuthenticated={onAuthenticated}
          onNavigatePortal={onSelectPortalMode}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
