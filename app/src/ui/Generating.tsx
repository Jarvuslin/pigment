import { motion } from 'framer-motion';
import { useStore } from '../store/store';

function ShiningText({ text }: { text: string }) {
  return (
    <motion.h1
      className="bg-[linear-gradient(110deg,#525252,35%,#ffffff,50%,#ffb1ee,62%,#525252,75%,#525252)] bg-[length:200%_100%] bg-clip-text text-center text-2xl font-normal leading-snug text-transparent sm:text-3xl"
      initial={{ backgroundPosition: '200% 0' }}
      animate={{ backgroundPosition: '-200% 0' }}
      transition={{
        repeat: Infinity,
        duration: 2,
        ease: 'linear',
      }}
    >
      {text}
    </motion.h1>
  );
}

export function Generating() {
  const prompt = useStore((s) => s.prompt);

  return (
    <div className="landing-bg min-h-full w-full flex flex-col items-center justify-center gap-6 px-6 py-20">
      <div className="max-w-xl">
        <ShiningText text={`"${prompt}"`} />
      </div>

      <p className="text-sm text-body">Pigment is composing your interface...</p>
    </div>
  );
}
