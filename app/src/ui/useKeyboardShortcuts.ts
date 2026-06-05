import { useEffect } from 'react';
import { useStore } from '../store/store';

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  return false;
}

export function useKeyboardShortcuts() {
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const view = useStore((s) => s.view);
  const deleteNode = useStore((s) => s.deleteNode);
  const selectedId = useStore((s) => s.selectedId);

  useEffect(() => {
    if (view !== 'workspace') return;
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const typing = isTypingTarget(e.target);

      // Undo/redo: allow even when focused in form controls so the user
      // can roll back accidental edits, but skip while contentEditable
      // is being typed in (the browser handles Ctrl+Z for that).
      const targetEl = e.target as HTMLElement | null;
      const inContentEditable = !!targetEl?.isContentEditable;

      if (mod && (e.key === 'z' || e.key === 'Z') && !e.shiftKey) {
        if (inContentEditable) return;
        e.preventDefault();
        undo();
        return;
      }
      if (
        (mod && e.shiftKey && (e.key === 'z' || e.key === 'Z')) ||
        (mod && (e.key === 'y' || e.key === 'Y'))
      ) {
        if (inContentEditable) return;
        e.preventDefault();
        redo();
        return;
      }

      if (
        !typing &&
        selectedId &&
        (e.key === 'Delete' || e.key === 'Backspace')
      ) {
        e.preventDefault();
        deleteNode(selectedId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, view, deleteNode, selectedId]);
}
