import { DEFAULT_ZONES } from '../data/schedules';
import type { AccountEntry, GeofenceZone, UserAppState } from '../types/attendance';
import { buildBranchZones, getFreshUserState } from './attendanceLogic';

export const ACCOUNTS_REGISTRY_KEY = 'mmmut_geoattend_accounts_v1';
export const ACTIVE_SESSION_KEY = 'mmmut_geoattend_active_user_v1';
export const SHARED_ZONES_KEY = 'mmmut_geoattend_shared_zones_v1';
export const THEME_STORAGE_KEY = 'attendance_theme';

export function getAccountsRegistry(): Record<string, AccountEntry> {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_REGISTRY_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveAccountsRegistry(reg: Record<string, AccountEntry>): void {
  localStorage.setItem(ACCOUNTS_REGISTRY_KEY, JSON.stringify(reg));
}

export function getActiveSessionUsername(): string | null {
  try {
    return localStorage.getItem(ACTIVE_SESSION_KEY);
  } catch {
    return null;
  }
}

export function setActiveSessionUsername(username: string | null): void {
  try {
    if (username) {
      localStorage.setItem(ACTIVE_SESSION_KEY, username);
    } else {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
    }
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function loadUserAppState(username: string): UserAppState {
  try {
    const raw = localStorage.getItem(`mmmut_geoattend_data_${username}`);
    return raw ? { ...getFreshUserState(), ...JSON.parse(raw) } : getFreshUserState();
  } catch {
    return getFreshUserState();
  }
}

export function saveUserAppState(username: string, state: UserAppState): void {
  try {
    localStorage.setItem(`mmmut_geoattend_data_${username}`, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save user state:', e);
  }
}

export function getSharedZones(branch?: string): Record<string, GeofenceZone> {
  try {
    const raw = localStorage.getItem(SHARED_ZONES_KEY);
    const stored = raw ? (JSON.parse(raw) as Record<string, GeofenceZone>) : {};
    return buildBranchZones(stored, branch);
  } catch {
    return buildBranchZones(DEFAULT_ZONES, branch);
  }
}

export function saveSharedZones(zones: Record<string, GeofenceZone>): void {
  localStorage.setItem(SHARED_ZONES_KEY, JSON.stringify(zones));
}
