import { useState } from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  Boxes,
  Check,
  ChevronDown,
  CornerDownLeft,
  Palette,
  Settings,
  X,
} from 'lucide-react';
import { useStore } from '../store/store';
import { generateMockup } from '../generator/generateMockup';
import { GenerateAssetModal } from './GenerateAssetModal';

type PromptMode = 'assets' | 'brand' | 'settings';
type ModelOption = 'GPT-4' | 'GPT-3.5' | 'GPT-3.5 Turbo' | 'GPT-3.5 Turbo 16k' | 'GPT-4 32k';
type LibraryTab = 'projects' | 'assets' | 'brands';

const MODEL_OPTIONS: ModelOption[] = [
  'GPT-4',
  'GPT-3.5',
  'GPT-3.5 Turbo',
  'GPT-3.5 Turbo 16k',
  'GPT-4 32k',
];

const LIBRARY_TABS: Array<{ id: LibraryTab; label: string; empty: string; detail: string }> = [
  {
    id: 'projects',
    label: 'Recent Projects',
    empty: 'No recent projects yet',
    detail: 'Previously created Pigment projects will appear here.',
  },
  {
    id: 'assets',
    label: 'My Assets',
    empty: 'No assets generated yet',
    detail: 'Reusable logos, icons, illustrations, gradients, and uploaded references will appear here.',
  },
  {
    id: 'brands',
    label: 'My Brand Kits',
    empty: 'No brand kits saved yet',
    detail: 'Saved visual identity files and visual.md-style configs will appear here.',
  },
];

const MODAL_COPY: Record<
  PromptMode,
  {
    title: string;
    description: string;
    fields: Array<{
      label: string;
      placeholder?: string;
      defaultValue?: string;
      kind?: 'input' | 'textarea' | 'select';
      options?: string[];
    }>;
  }
> = {
  assets: {
    title: 'Assets',
    description: 'Reusable generated assets and past generation outputs.',
    fields: [
      { label: 'Asset name', placeholder: 'Hero pricing card set' },
      { label: 'Collection', placeholder: 'Landing pages, dashboards, app screens' },
      {
        label: 'Reusable notes',
        placeholder: 'Describe generated sections, image references, or exported snippets to reuse.',
        kind: 'textarea',
      },
    ],
  },
  brand: {
    title: 'Brand Kit',
    description: 'Visual identity rules for Pigment generations.',
    fields: [
      { label: 'Colors', defaultValue: '#ffb1ee primary, near-black canvas' },
      { label: 'Typography', placeholder: 'Inter, Geist, editorial serif, etc.' },
      { label: 'Spacing and radius', placeholder: '8px radius, dense spacing, roomy sections' },
      {
        label: 'Brand rules',
        placeholder: 'Buttons, cards, voice, layout constraints, and visual.md-style rules.',
        kind: 'textarea',
      },
    ],
  },
  settings: {
    title: 'Settings',
    description: 'AI and export configuration for generation.',
    fields: [
      { label: 'API key', placeholder: 'sk-...' },
      { label: 'Selected AI model', kind: 'select', options: MODEL_OPTIONS },
      { label: 'Generation mode', kind: 'select', options: ['Fast draft', 'Balanced', 'High fidelity'] },
      { label: 'Framework / export', placeholder: 'React + Tailwind, Next.js, HTML export' },
    ],
  },
};

export function Landing() {
  const [value, setValue] = useState('');
  const [mode, setMode] = useState<PromptMode | null>(null);
  const [model, setModel] = useState<ModelOption>('GPT-4');
  const [openModal, setOpenModal] = useState<PromptMode | null>(null);
  const [activeLibraryTab, setActiveLibraryTab] = useState<LibraryTab>('projects');
  const startGeneration = useStore((s) => s.startGeneration);
  const finishGeneration = useStore((s) => s.finishGeneration);

  const submit = async (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    startGeneration(trimmed);
    const [result] = await Promise.all([
      generateMockup(trimmed),
      new Promise((r) => window.setTimeout(r, 900)),
    ]);
    finishGeneration(result.node, result.template, result.fallback);
  };

  const selectMode = (nextMode: PromptMode) => {
    setMode(nextMode);
    setOpenModal(nextMode);
  };

  // The "assets" mode uses the purpose-built GenerateAssetModal below; the
  // generic field modal only serves brand/settings.
  const modal =
    openModal && openModal !== 'assets' ? MODAL_COPY[openModal] : null;
  const activeLibrary = LIBRARY_TABS.find((tab) => tab.id === activeLibraryTab) ?? LIBRARY_TABS[0];

  return (
    <div className="relative min-h-full w-full overflow-hidden bg-[radial-gradient(125%_125%_at_50%_101%,rgba(245,87,2,1)_10.5%,rgba(245,120,2,1)_16%,rgba(245,140,2,1)_17.5%,rgba(245,170,100,1)_25%,rgba(238,174,202,1)_40%,rgba(202,179,214,1)_65%,rgba(148,201,233,1)_100%)]">
      <div className="absolute inset-x-0 top-[56%] flex -translate-y-1/2 flex-col items-center justify-center gap-4 px-4">
        <div className="flex items-end justify-center gap-2">
          <div className="flex items-end gap-1">
            <span className="text-3xl font-semibold leading-none tracking-tight text-[#0a0a0a]">
              Pigment
            </span>
            <span className="pb-0.5 text-[10px] font-medium leading-none text-[#0a0a0a]/70">
              Beta
            </span>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(value);
          }}
          className="w-full max-w-[720px]"
        >
          <div className="rounded-3xl border border-[#444444] bg-[#1f2023] p-2 shadow-[0_8px_30px_rgba(0,0,0,0.24)] transition-colors focus-within:border-[#ffb1ee]/60">
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={1}
              placeholder="Describe the UI you want Pigment to create..."
              className="max-h-40 min-h-11 w-full resize-none rounded-md bg-transparent px-3 py-2.5 text-base text-gray-100 outline-none placeholder:text-gray-400 focus-visible:shadow-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submit(value);
                }
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex min-w-0 flex-wrap items-center gap-1 text-[#9ca3af]">
                <button
                  type="button"
                  onClick={() => selectMode('assets')}
                  className={`group flex h-8 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all duration-200 active:scale-95 ${
                    mode === 'assets'
                      ? 'border-[#ffb1ee] bg-[#ffb1ee]/15 text-[#ffb1ee]'
                      : 'border-transparent text-[#9ca3af] hover:text-[#d1d5db]'
                  }`}
                >
                  <motion.div
                    animate={{ rotate: mode === 'assets' ? 360 : 0, scale: mode === 'assets' ? 1.1 : 1 }}
                    whileHover={{ rotate: mode === 'assets' ? 360 : 15, scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 25 }}
                  >
                    <Boxes className="size-4" />
                  </motion.div>
                  Assets
                </button>

                <button
                  type="button"
                  onClick={() => selectMode('brand')}
                  className={`group flex h-8 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all duration-200 active:scale-95 ${
                    mode === 'brand'
                      ? 'border-[#ffb1ee] bg-[#ffb1ee]/15 text-[#ffb1ee]'
                      : 'border-transparent text-[#9ca3af] hover:text-[#d1d5db]'
                  }`}
                >
                  <motion.div
                    animate={{ rotate: mode === 'brand' ? 360 : 0, scale: mode === 'brand' ? 1.1 : 1 }}
                    whileHover={{ rotate: mode === 'brand' ? 360 : 15, scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 25 }}
                  >
                    <Palette className="size-4" />
                  </motion.div>
                  Brand Kit
                </button>

                <button
                  type="button"
                  onClick={() => selectMode('settings')}
                  className={`group flex h-8 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all duration-200 active:scale-95 ${
                    mode === 'settings'
                      ? 'border-[#ffb1ee] bg-[#ffb1ee]/15 text-[#ffb1ee]'
                      : 'border-transparent text-[#9ca3af] hover:text-[#d1d5db]'
                  }`}
                >
                  <motion.div
                    animate={{ rotate: mode === 'settings' ? 360 : 0, scale: mode === 'settings' ? 1.1 : 1 }}
                    whileHover={{ rotate: mode === 'settings' ? 360 : 15, scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 25 }}
                  >
                    <Settings className="size-4" />
                  </motion.div>
                  Settings
                </button>
              </div>

              <div className="flex items-center gap-2">
                <DropdownMenuPrimitive.Root>
                  <DropdownMenuPrimitive.Trigger asChild>
                    <button
                      type="button"
                      aria-label="Select AI model"
                      className="flex h-7 w-[112px] items-center justify-between rounded-md border border-[#444444] bg-[#161719] px-2 text-xs text-[#d1d5db] shadow-sm transition-colors hover:bg-[#24262a] data-[state=open]:bg-[#24262a] focus-visible:shadow-[0_0_0_2px_rgba(255,177,238,0.35)]"
                    >
                      <span className="truncate">{model}</span>
                      <ChevronDown className="size-3.5 opacity-60" />
                    </button>
                  </DropdownMenuPrimitive.Trigger>

                  <DropdownMenuPrimitive.Portal>
                    <DropdownMenuPrimitive.Content
                      side="top"
                      align="end"
                      sideOffset={4}
                      className="z-50 min-w-44 overflow-hidden rounded-md border border-[#444444] bg-[#1f2023] p-1 text-xs text-gray-100 shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=top]:slide-in-from-bottom-2"
                    >
                      <DropdownMenuPrimitive.RadioGroup
                        value={model}
                        onValueChange={(nextModel) => setModel(nextModel as ModelOption)}
                      >
                        {MODEL_OPTIONS.map((option) => (
                          <DropdownMenuPrimitive.RadioItem
                            key={option}
                            value={option}
                            className="relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 outline-none transition-colors focus:bg-[#ffb1ee]/12 focus:text-[#ffb1ee] data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                          >
                            <span className="absolute left-2 flex size-3.5 items-center justify-center">
                              <DropdownMenuPrimitive.ItemIndicator>
                                <Check className="size-3.5 text-[#ffb1ee]" />
                              </DropdownMenuPrimitive.ItemIndicator>
                            </span>
                            {option}
                          </DropdownMenuPrimitive.RadioItem>
                        ))}
                      </DropdownMenuPrimitive.RadioGroup>
                    </DropdownMenuPrimitive.Content>
                  </DropdownMenuPrimitive.Portal>
                </DropdownMenuPrimitive.Root>

                <button
                  type="submit"
                  disabled={!value.trim()}
                  aria-label="Generate mockup"
                  className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 active:scale-90 ${
                    value.trim()
                      ? 'bg-[#ffb1ee] text-[#1f2023] hover:bg-[#ffc6f3]'
                      : 'bg-transparent text-[#9ca3af] hover:bg-gray-600/30 hover:text-[#d1d5db]'
                  }`}
                >
                  {value.trim() ? (
                    <ArrowUp className="size-4" />
                  ) : (
                    <CornerDownLeft className="size-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        <section className="w-full max-w-[720px] overflow-hidden rounded-2xl border border-[#444444] bg-[#1f2023]/95 shadow-[0_8px_30px_rgba(0,0,0,0.18)]">
          <div className="flex flex-wrap gap-1 border-b border-white/10 p-2">
            {LIBRARY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveLibraryTab(tab.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeLibraryTab === tab.id
                    ? 'bg-[#ffb1ee]/15 text-[#ffb1ee]'
                    : 'text-[#9ca3af] hover:bg-white/[0.06] hover:text-[#d1d5db]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex min-h-28 flex-col items-center justify-center px-5 py-6 text-center">
            <p className="text-sm font-medium text-gray-100">{activeLibrary.empty}</p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#9ca3af]">
              {activeLibrary.detail}
            </p>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {openModal === 'assets' && (
          <GenerateAssetModal
            initialPrompt={value}
            onClose={() => setOpenModal(null)}
            onGenerate={(prompt) => {
              setOpenModal(null);
              submit(prompt);
            }}
          />
        )}
        {modal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <motion.div
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#444444] bg-[#1f2023] text-gray-100 shadow-2xl"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
                <div>
                  <h2 className="text-lg font-semibold">{modal.title}</h2>
                  <p className="mt-1 text-sm text-[#9ca3af]">{modal.description}</p>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpenModal(null)}
                  className="rounded-full p-1.5 text-[#9ca3af] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setOpenModal(null);
                }}
              >
                <div className="space-y-5 p-6">
                  {modal.fields.map((field) => (
                    <label key={field.label} className="block space-y-2">
                      <span className="text-sm font-medium text-gray-100">{field.label}</span>
                      {field.kind === 'textarea' ? (
                        <textarea
                          defaultValue={field.defaultValue}
                          placeholder={field.placeholder}
                          className="min-h-[96px] w-full resize-none rounded-lg border border-[#444444] bg-black/20 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-[#737782] focus:border-[#ffb1ee]/70 focus-visible:shadow-none"
                        />
                      ) : field.kind === 'select' ? (
                        <select
                          defaultValue={field.label === 'Selected AI model' ? model : field.options?.[0]}
                          onChange={
                            field.label === 'Selected AI model'
                              ? (e) => setModel(e.target.value as ModelOption)
                              : undefined
                          }
                          className="h-9 w-full rounded-lg border border-[#444444] bg-black/20 px-3 text-sm text-gray-100 outline-none focus:border-[#ffb1ee]/70 focus-visible:shadow-none"
                        >
                          {field.options?.map((option) => (
                            <option key={option} className="bg-[#1f2023] text-gray-100">
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          defaultValue={field.defaultValue}
                          placeholder={field.placeholder}
                          className="h-9 w-full rounded-lg border border-[#444444] bg-black/20 px-3 text-sm text-gray-100 outline-none placeholder:text-[#737782] focus:border-[#ffb1ee]/70 focus-visible:shadow-none"
                        />
                      )}
                    </label>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-white/10 p-4">
                  <button
                    type="button"
                    onClick={() => setOpenModal(null)}
                    className="rounded-lg px-3 py-2 text-sm text-[#d1d5db] transition-colors hover:bg-white/10 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#ffb1ee] px-3 py-2 text-sm font-medium text-[#1f2023] transition-colors hover:bg-[#ffc6f3]"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
