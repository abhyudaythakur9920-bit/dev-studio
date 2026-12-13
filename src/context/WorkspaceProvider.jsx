import { useCallback, useMemo, useState } from 'react';
import { WorkspaceContext } from './workspaceContext';

export function WorkspaceProvider({ children }) {
  const [activeModule, setActiveModule] = useState('Overview');
  const [announcement, setAnnouncement] = useState('');

  const announce = useCallback((message) => {
    setAnnouncement(message);
  }, []);

  const value = useMemo(() => ({
    activeModule,
    setActiveModule,
    announcement,
    announce
  }), [activeModule, announcement, announce]);

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </WorkspaceContext.Provider>
  );
}
