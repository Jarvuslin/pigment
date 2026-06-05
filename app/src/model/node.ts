// The Node tree is the durable contract of this app.
// Everything else (renderer, inspector, export, generator) is a function over it.
// Persistence, collaboration, AI, and code export all plug in at the edges
// without touching this type.
import { nanoid } from 'nanoid';

export type NodeType =
  | 'container'
  | 'text'
  | 'heading'
  | 'button'
  | 'image'
  | 'input';

export type NodeStyle = {
  bg?: string;
  color?: string;
  padding?: string;
  margin?: string;
  fontSize?: string;
  fontWeight?: '400' | '500' | '600' | '700';
  // Curated web-font vocabulary (see FONT in styleToClass.ts). Absent = inherit
  // the app default (Inter). Never a freeform font name.
  fontFamily?: string;
  radius?: string;
  align?: 'left' | 'center' | 'right';
  leading?: string;
  tracking?: string;
  width?: string;
  maxWidth?: string;
  height?: string;
  layout?: 'row' | 'col';
  // Flex distribution/alignment — only meaningful when `layout` is set.
  justify?: string;
  items?: string;
  // Flex item growth — set on a child to fill remaining space in its parent.
  flex?: string;
  wrap?: string;
  gap?: string;
  border?: string;
  shadow?: 'none' | 'sm' | 'md' | 'lg';
};

export type Node = {
  id: string;
  type: NodeType;
  props: {
    text?: string;
    src?: string;
    placeholder?: string;
  };
  style: NodeStyle;
  hidden?: boolean;
  children?: Node[];
};

export const node = (
  type: NodeType,
  partial: Omit<Partial<Node>, 'id' | 'type'> = {}
): Node => ({
  id: nanoid(6),
  type,
  props: partial.props ?? {},
  style: partial.style ?? {},
  children: partial.children,
  hidden: partial.hidden,
});

export const reId = (n: Node): Node => ({
  ...n,
  id: nanoid(6),
  children: n.children?.map(reId),
});
