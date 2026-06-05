// The design page's right sidebar frame. Its contents are driven by the editor
// mode (picked from the bottom floating toolbar), not by tabs:
//   - 'edit'   → AI Edit panel (EditPanel: premium prompt-first edit console)
//   - 'visual' → Inspector (manual token editing of the selected node)
//
// The Inspector keeps a thin "Inspector" header bar here; the AI Edit panel owns
// its own richer header, so we render it without the extra bar.
import { useStore } from '../store/store';
import { InspectorPanel } from './Inspector';
import { EditPanel } from './EditPanel';

export function RightSidebar() {
  const visual = useStore((s) => s.editorMode) === 'visual';

  return (
    <aside className="w-[320px] shrink-0 border-l border-hairline bg-panel flex flex-col">
      {visual ? (
        <>
          <div className="flex items-center h-10 px-4 border-b border-hairline shrink-0">
            <div className="eyebrow">Inspector</div>
          </div>
          <InspectorPanel />
        </>
      ) : (
        <EditPanel />
      )}
    </aside>
  );
}
