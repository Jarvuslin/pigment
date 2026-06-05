import { node, type Node } from '../model/node';

export type Template = {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  build: () => Node;
};

const landing = (): Node =>
  node('container', {
    style: { bg: 'white', padding: 'xl', layout: 'col', gap: 'xl', width: 'full' },
    children: [
      node('container', {
        style: { layout: 'row', gap: 'lg', align: 'left' },
        children: [
          node('heading', {
            props: { text: 'Pigment' },
            style: { fontSize: 'xl', fontWeight: '700' },
          }),
          node('container', {
            style: { layout: 'row', gap: 'md', width: 'full', align: 'right' },
            children: [
              node('text', { props: { text: 'Features' }, style: { color: 'subtle' } }),
              node('text', { props: { text: 'Pricing' }, style: { color: 'subtle' } }),
              node('text', { props: { text: 'Docs' }, style: { color: 'subtle' } }),
              node('button', {
                props: { text: 'Sign in' },
                style: {
                  bg: 'neutral-900', color: 'white', padding: 'x-md', radius: 'md', fontSize: 'sm',
                },
              }),
            ],
          }),
        ],
      }),
      node('container', {
        style: { layout: 'col', gap: 'md', align: 'center', padding: 'xl' },
        children: [
          node('heading', {
            props: { text: 'Design at the speed of thought.' },
            style: { fontSize: '5xl', fontWeight: '700', align: 'center' },
          }),
          node('text', {
            props: {
              text: 'Prompt your next interface into existence. Iterate with an inspector. Ship a spec your agent can build.',
            },
            style: { fontSize: 'lg', color: 'subtle', align: 'center' },
          }),
          node('container', {
            style: { layout: 'row', gap: 'md', align: 'center' },
            children: [
              node('button', {
                props: { text: 'Get started' },
                style: {
                  bg: 'neutral-900', color: 'white', padding: 'x-lg', radius: 'lg', fontWeight: '600',
                },
              }),
              node('button', {
                props: { text: 'Watch demo' },
                style: {
                  bg: 'white', color: 'default', border: 'default', padding: 'x-lg', radius: 'lg', fontWeight: '600',
                },
              }),
            ],
          }),
        ],
      }),
      node('container', {
        style: { layout: 'row', gap: 'lg', padding: 'lg' },
        children: [1, 2, 3].map((i) =>
          node('container', {
            style: {
              bg: 'neutral-100', padding: 'lg', radius: 'xl', layout: 'col', gap: 'sm', width: 'full',
            },
            children: [
              node('heading', {
                props: { text: ['Fast', 'Editable', 'Exportable'][i - 1] },
                style: { fontSize: 'xl', fontWeight: '600' },
              }),
              node('text', {
                props: {
                  text: [
                    'Mock up a screen in seconds with natural language.',
                    'Click any element. Tweak it. See it change live.',
                    'Export clean React + Tailwind plus a spec for your agent.',
                  ][i - 1],
                },
                style: { color: 'subtle' },
              }),
            ],
          })
        ),
      }),
    ],
  });

const pricing = (): Node =>
  node('container', {
    style: { bg: 'white', padding: 'xl', layout: 'col', gap: 'xl' },
    children: [
      node('container', {
        style: { layout: 'col', gap: 'sm', align: 'center' },
        children: [
          node('heading', {
            props: { text: 'Simple, transparent pricing' },
            style: { fontSize: '4xl', fontWeight: '700', align: 'center' },
          }),
          node('text', {
            props: { text: 'Pick a plan that grows with you. Cancel any time.' },
            style: { color: 'subtle', align: 'center', fontSize: 'lg' },
          }),
        ],
      }),
      node('container', {
        style: { layout: 'row', gap: 'lg' },
        children: [
          ['Starter', '$0', 'For tinkerers'],
          ['Pro', '$19', 'For makers'],
          ['Team', '$49', 'For studios'],
        ].map(([name, price, sub], i) =>
          node('container', {
            style: {
              bg: i === 1 ? 'neutral-900' : 'white',
              color: i === 1 ? 'inverse' : 'default',
              padding: 'lg',
              radius: 'xl',
              border: i === 1 ? 'none' : 'default',
              layout: 'col',
              gap: 'md',
              width: 'full',
              shadow: i === 1 ? 'lg' : 'sm',
            },
            children: [
              node('heading', {
                props: { text: name },
                style: { fontSize: 'lg', fontWeight: '600' },
              }),
              node('heading', {
                props: { text: price },
                style: { fontSize: '4xl', fontWeight: '700' },
              }),
              node('text', { props: { text: sub }, style: { color: i === 1 ? 'inverse' : 'subtle' } }),
              node('button', {
                props: { text: 'Choose plan' },
                style: {
                  bg: i === 1 ? 'white' : 'neutral-900',
                  color: i === 1 ? 'default' : 'white',
                  padding: 'x-md',
                  radius: 'md',
                  fontWeight: '600',
                  width: 'full',
                },
              }),
            ],
          })
        ),
      }),
    ],
  });

const dashboard = (): Node =>
  node('container', {
    style: { bg: 'neutral', padding: 'lg', layout: 'col', gap: 'lg' },
    children: [
      node('container', {
        style: { layout: 'row', gap: 'md', align: 'left' },
        children: [
          node('heading', { props: { text: 'Overview' }, style: { fontSize: '2xl', fontWeight: '700' } }),
          node('button', {
            props: { text: 'Export' },
            style: { bg: 'neutral-900', color: 'white', padding: 'x-md', radius: 'md', fontSize: 'sm' },
          }),
        ],
      }),
      node('container', {
        style: { layout: 'row', gap: 'md' },
        children: [
          ['Revenue', '$24,310', '+12%'],
          ['Users', '1,284', '+4.2%'],
          ['Sessions', '8,901', '-1.1%'],
          ['Churn', '2.4%', '-0.3%'],
        ].map(([label, value, delta]) =>
          node('container', {
            style: { bg: 'white', padding: 'md', radius: 'lg', border: 'default', layout: 'col', gap: 'xs', width: 'full' },
            children: [
              node('text', { props: { text: label }, style: { color: 'subtle', fontSize: 'sm' } }),
              node('heading', { props: { text: value }, style: { fontSize: '2xl', fontWeight: '700' } }),
              node('text', { props: { text: delta }, style: { color: 'accent', fontSize: 'sm' } }),
            ],
          })
        ),
      }),
      node('container', {
        style: { bg: 'white', padding: 'lg', radius: 'lg', border: 'default', height: 'lg', layout: 'col', gap: 'sm' },
        children: [
          node('heading', { props: { text: 'Weekly traffic' }, style: { fontSize: 'lg', fontWeight: '600' } }),
          node('text', { props: { text: 'Chart placeholder' }, style: { color: 'muted' } }),
        ],
      }),
    ],
  });

const login = (): Node =>
  node('container', {
    style: { bg: 'neutral', padding: 'xl', layout: 'col', gap: 'lg', align: 'center', height: 'full' },
    children: [
      node('container', {
        style: {
          bg: 'white', padding: 'xl', radius: 'xl', border: 'default', shadow: 'sm',
          layout: 'col', gap: 'md', width: 'md',
        },
        children: [
          node('heading', {
            props: { text: 'Welcome back' },
            style: { fontSize: '2xl', fontWeight: '700', align: 'center' },
          }),
          node('text', {
            props: { text: 'Sign in to continue to your workspace.' },
            style: { color: 'subtle', align: 'center' },
          }),
          node('input', {
            props: { placeholder: 'you@company.com' },
            style: { bg: 'white', border: 'default', padding: 'x-md', radius: 'md', width: 'full' },
          }),
          node('input', {
            props: { placeholder: 'Password' },
            style: { bg: 'white', border: 'default', padding: 'x-md', radius: 'md', width: 'full' },
          }),
          node('button', {
            props: { text: 'Sign in' },
            style: {
              bg: 'neutral-900', color: 'white', padding: 'x-md', radius: 'md', fontWeight: '600', width: 'full',
            },
          }),
          node('text', {
            props: { text: 'Forgot your password?' },
            style: { color: 'accent', align: 'center', fontSize: 'sm' },
          }),
        ],
      }),
    ],
  });

const settings = (): Node =>
  node('container', {
    style: { bg: 'white', padding: 'xl', layout: 'col', gap: 'lg' },
    children: [
      node('heading', {
        props: { text: 'Settings' },
        style: { fontSize: '3xl', fontWeight: '700' },
      }),
      node('container', {
        style: { layout: 'row', gap: 'lg' },
        children: [
          node('container', {
            style: { layout: 'col', gap: 'sm', width: 'sm' },
            children: [
              node('text', { props: { text: 'Profile' }, style: { fontWeight: '600' } }),
              node('text', { props: { text: 'Account' }, style: { color: 'subtle' } }),
              node('text', { props: { text: 'Billing' }, style: { color: 'subtle' } }),
              node('text', { props: { text: 'Notifications' }, style: { color: 'subtle' } }),
              node('text', { props: { text: 'Security' }, style: { color: 'subtle' } }),
            ],
          }),
          node('container', {
            style: { bg: 'neutral', padding: 'lg', radius: 'lg', layout: 'col', gap: 'md', width: 'full' },
            children: [
              node('heading', { props: { text: 'Profile' }, style: { fontSize: 'lg', fontWeight: '600' } }),
              node('text', { props: { text: 'Display name' }, style: { color: 'subtle', fontSize: 'sm' } }),
              node('input', {
                props: { placeholder: 'Jane Doe' },
                style: { bg: 'white', border: 'default', padding: 'x-md', radius: 'md', width: 'full' },
              }),
              node('text', { props: { text: 'Email' }, style: { color: 'subtle', fontSize: 'sm' } }),
              node('input', {
                props: { placeholder: 'jane@company.com' },
                style: { bg: 'white', border: 'default', padding: 'x-md', radius: 'md', width: 'full' },
              }),
              node('button', {
                props: { text: 'Save changes' },
                style: { bg: 'neutral-900', color: 'white', padding: 'x-md', radius: 'md', fontWeight: '600' },
              }),
            ],
          }),
        ],
      }),
    ],
  });

const blog = (): Node =>
  node('container', {
    style: { bg: 'white', padding: 'xl', layout: 'col', gap: 'lg', width: 'full' },
    children: [
      node('text', {
        props: { text: 'May 31, 2026 · 5 min read' },
        style: { color: 'muted', fontSize: 'sm' },
      }),
      node('heading', {
        props: { text: 'The quiet rise of agent-built interfaces' },
        style: { fontSize: '4xl', fontWeight: '700' },
      }),
      node('text', {
        props: {
          text: 'For years, designers and engineers traded mockups back and forth. Now, an interface is a prompt, a spec, and a tree of intent — and the agent does the typing.',
        },
        style: { color: 'subtle', fontSize: 'lg' },
      }),
      node('image', {
        props: { src: 'https://placehold.co/1200x500/eee/aaa?text=Cover' },
        style: { width: 'full', radius: 'xl' },
      }),
      node('text', {
        props: {
          text: 'The friction in product work has rarely been about the pixel. It has been about translation: from idea to artifact, from artifact to ticket, from ticket to code.',
        },
        style: { color: 'default' },
      }),
      node('text', {
        props: {
          text: 'A design tool that thinks in components and tokens — not in shapes — collapses that distance. The mockup is the spec. The spec is the prompt. The prompt is the build.',
        },
        style: { color: 'default' },
      }),
    ],
  });

export const TEMPLATES: Template[] = [
  {
    id: 'landing',
    name: 'Landing page',
    description: 'Hero, nav, three feature columns.',
    keywords: ['landing', 'home', 'homepage', 'marketing', 'saas', 'hero', 'startup', 'product'],
    build: landing,
  },
  {
    id: 'pricing',
    name: 'Pricing page',
    description: 'Three-tier pricing table.',
    keywords: ['pricing', 'plans', 'tiers', 'subscription', 'price', 'billing'],
    build: pricing,
  },
  {
    id: 'dashboard',
    name: 'Dashboard',
    description: 'KPI cards + chart placeholder.',
    keywords: ['dashboard', 'analytics', 'admin', 'metrics', 'kpi', 'overview', 'stats', 'chart'],
    build: dashboard,
  },
  {
    id: 'login',
    name: 'Login form',
    description: 'Centered sign-in card.',
    keywords: ['login', 'signin', 'sign', 'auth', 'mobile', 'register', 'signup', 'password'],
    build: login,
  },
  {
    id: 'settings',
    name: 'Settings page',
    description: 'Sidebar tabs + profile form.',
    keywords: ['settings', 'preferences', 'profile', 'account', 'config'],
    build: settings,
  },
  {
    id: 'blog',
    name: 'Blog post',
    description: 'Article layout with cover.',
    keywords: ['blog', 'article', 'post', 'editorial', 'news', 'writing'],
    build: blog,
  },
];
