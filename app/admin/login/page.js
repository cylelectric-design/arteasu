"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function AdminLogin() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="font-display text-2xl">
          Arteasu<span className="text-pigment">.</span>
        </Link>
        <h1 className="mt-6 font-display text-3xl">Acceso administración</h1>
        <p className="mt-2 text-sm text-stone">
          Inicia sesión con tu cuenta de Supabase Auth.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <label className="block">
            <span className="eyebrow">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-2 w-full border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
            />
          </label>
          <label className="block">
            <span className="eyebrow">Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-2 w-full border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
            />
          </label>
          {error && <p className="text-sm text-pigment font-mono">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ink text-paper py-3 text-sm font-mono uppercase tracking-wider hover:bg-pigment transition-colors disabled:opacity-50"
          >
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>

        <p className="mt-6 text-xs text-stone">
          ¿Aún sin cuenta? Créala en Supabase → Authentication → Users → Add user.
        </p>
      </div>
    </div>
  );
}
