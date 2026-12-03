"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Adresse email invalide");
      return;
    }
    setDone(true);
    toast.success("Inscription confirmée — à très vite !");
  }

  return (
    <section className="relative py-16 md:py-24 px-4 md:px-10 bg-volt-emerald overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -left-20 -bottom-32 w-[420px] h-[420px] rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute right-10 -top-40 w-[380px] h-[380px] rounded-full bg-volt-ink/10 blur-xl"
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 90, damping: 18 }}
        className="relative max-w-[1400px] mx-auto flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-16"
      >
        <div className="flex-1">
          <h2 className="font-display uppercase text-white leading-[0.9] text-[clamp(2.2rem,5.5vw,4.6rem)]">
            Rejoignez
            <br />
            le mouvement.
          </h2>
          <p className="mt-3 text-white/85 text-sm md:text-base max-w-md">
            Nouveautés, éditions limitées et conseils de conformité UE — une
            fois par mois, jamais plus.
          </p>
        </div>

        {done ? (
          <div className="flex items-center gap-3 bg-white text-volt-ink px-6 py-4 shadow-[6px_6px_0_0_#2B2A28]">
            <span className="h-9 w-9 flex items-center justify-center bg-volt-emerald text-white">
              <Check className="h-5 w-5" strokeWidth={3} />
            </span>
            <div>
              <p className="font-bold text-sm">Vous êtes inscrit !</p>
              <p className="text-xs text-volt-smoke">{email}</p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex w-full max-w-md"
            aria-label="Inscription à la newsletter"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Adresse email
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.eu"
              className="flex-1 h-13 min-h-[52px] px-5 bg-white text-volt-ink text-sm outline-none border-2 border-transparent focus:border-volt-ink transition-colors"
            />
            <button
              type="submit"
              className="flex items-center gap-2 bg-volt-ink text-volt-cream px-6 min-h-[52px] text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors"
            >
              S&apos;inscrire
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </motion.div>
    </section>
  );
}
