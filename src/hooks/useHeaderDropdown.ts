import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Sovereign Header Dropdown & Connectivity Hook
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * Single Responsibility: Manages role dropdown visibility, click-outside detection, and online status.
 */
export function useHeaderDropdown() {
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const closeRoleDropdown = useCallback(() => {
    setIsRoleDropdownOpen(false);
  }, []);

  const toggleRoleDropdown = useCallback(() => {
    setIsRoleDropdownOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target as Node)) {
        closeRoleDropdown();
      }
    };
    if (isRoleDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [closeRoleDropdown, isRoleDropdownOpen]);

  return {
    isRoleDropdownOpen,
    roleDropdownRef,
    isOnline,
    toggleRoleDropdown,
    closeRoleDropdown,
  };
}
