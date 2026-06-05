import { useEffect, useRef } from 'react';
import type { Node } from '../model/node';
import { classesForNode } from '../model/styleToClass';
import { useStore } from '../store/store';

type Props = { node: Node };

// Self-contained placeholder so image nodes never render a broken-image icon.
// Inline SVG data-URI = no network request, works for empty src AND as the
// onError fallback when the model emits a fake/unreachable URL.
const IMG_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23ececec'/%3E%3Cg fill='%23bdbdbd'%3E%3Ccircle cx='225' cy='155' r='28'/%3E%3Cpath d='M150 280l90-100 64 70 48-52 98 82z'/%3E%3C/g%3E%3C/svg%3E";

function EditableText({
  id,
  text,
  as,
  className,
}: {
  id: string;
  text: string;
  as: 'span' | 'p' | 'h2' | 'button';
  className: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const commitText = useStore((s) => s.commitText);
  const setEditing = useStore((s) => s.setEditing);
  const originalRef = useRef(text);

  useEffect(() => {
    originalRef.current = text;
    const el = ref.current;
    if (!el) return;
    el.textContent = text;
    el.focus();
    // place caret at end
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commonProps = {
    ref: ref as React.RefObject<HTMLElement>,
    className: className + ' outline-2 outline-accent outline-dashed rounded-[2px] -outline-offset-1',
    contentEditable: true,
    suppressContentEditableWarning: true,
    spellCheck: false,
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      const next = e.currentTarget.textContent ?? '';
      commitText(id, next);
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        (e.currentTarget as HTMLElement).blur();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (ref.current) ref.current.textContent = originalRef.current;
        setEditing(null);
      }
    },
    onClick: (e: React.MouseEvent) => e.stopPropagation(),
  };

  if (as === 'h2')
    return <h2 {...(commonProps as React.HTMLAttributes<HTMLHeadingElement>)} />;
  if (as === 'p')
    return <p {...(commonProps as React.HTMLAttributes<HTMLParagraphElement>)} />;
  if (as === 'button')
    return (
      <button
        type="button"
        {...(commonProps as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      />
    );
  return <span {...(commonProps as React.HTMLAttributes<HTMLSpanElement>)} />;
}

export function NodeRenderer({ node }: Props) {
  const editingId = useStore((s) => s.editingId);
  const setEditing = useStore((s) => s.setEditing);

  if (node.hidden) return null;
  const cls = classesForNode(node.type, node.style);
  const dataAttrs = {
    'data-node-id': node.id,
    'data-node-type': node.type,
  } as const;
  const isEditing = editingId === node.id;

  const editableOf = (as: 'p' | 'h2' | 'button') =>
    isEditing ? (
      <EditableText
        id={node.id}
        text={node.props.text ?? ''}
        as={as}
        className={cls}
      />
    ) : null;

  const onDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEditing(node.id);
  };

  const children = node.children?.map((c) => (
    <NodeRenderer key={c.id} node={c} />
  ));

  switch (node.type) {
    case 'container':
      return (
        <div className={cls} {...dataAttrs}>
          {children}
        </div>
      );
    case 'heading':
      return isEditing ? (
        <span {...dataAttrs}>{editableOf('h2')}</span>
      ) : (
        <h2 className={cls} {...dataAttrs} onDoubleClick={onDoubleClick}>
          {node.props.text ?? ''}
        </h2>
      );
    case 'text':
      return isEditing ? (
        <span {...dataAttrs}>{editableOf('p')}</span>
      ) : (
        <p className={cls} {...dataAttrs} onDoubleClick={onDoubleClick}>
          {node.props.text ?? ''}
        </p>
      );
    case 'button':
      return isEditing ? (
        <span {...dataAttrs}>{editableOf('button')}</span>
      ) : (
        <button
          type="button"
          className={cls}
          {...dataAttrs}
          onDoubleClick={onDoubleClick}
        >
          {node.props.text ?? 'Button'}
        </button>
      );
    case 'image':
      return (
        <img
          className={cls}
          src={node.props.src || IMG_PLACEHOLDER}
          alt=""
          onError={(e) => {
            // Fake/unreachable model URL → swap to the inline placeholder once.
            if (e.currentTarget.src !== IMG_PLACEHOLDER)
              e.currentTarget.src = IMG_PLACEHOLDER;
          }}
          {...dataAttrs}
        />
      );
    case 'input':
      return (
        <input
          className={cls}
          placeholder={node.props.placeholder ?? 'Type here…'}
          {...dataAttrs}
        />
      );
  }
}
