import { motion } from "framer-motion";

export default function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="mb-8 mt-16 flex flex-col items-center text-center"
    >
      <h1 className="bg-gradient-to-r from-zinc-950 via-violet-700 to-violet-500 bg-clip-text font-heading text-6xl font-bold text-transparent dark:from-white dark:via-violet-200 dark:to-violet-500 md:text-7xl">
        Lumora
      </h1>

      <h2 className="mt-6 font-heading text-3xl font-semibold text-zinc-950 dark:text-white md:text-5xl">
        AI That Understands
        <br />
        Your Documents
      </h2>
    </motion.section>
  );
}
