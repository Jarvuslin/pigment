import { useStore } from './store/store';
import { Landing } from './ui/Landing';
import { Generating } from './ui/Generating';
import { Workspace } from './ui/Workspace';
import { useKeyboardShortcuts } from './ui/useKeyboardShortcuts';

export default function App() {
  const view = useStore((s) => s.view);
  useKeyboardShortcuts();
  return (
    <div className="h-full w-full">
      {view === 'landing' && <Landing />}
      {view === 'generating' && <Generating />}
      {view === 'workspace' && <Workspace />}
    </div>
  );
}
