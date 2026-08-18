import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { Mail, History, Send, ArrowRight, Star, Sparkles } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";

const features = [
  { icon: Sparkles, title: "AI-Powered Pitches", desc: "Generate personalized brand outreach emails in seconds." },
  { icon: Mail, title: "Gmail Integration", desc: "Send directly from your Gmail account with real attachments." },
  { icon: History, title: "Save & Organize", desc: "Keep all your pitches in one place, edit anytime." },
  { icon: Send, title: "Track Sent Emails", desc: "See a full history of every pitch you've sent." },
];

export default function Landing() {
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/GenerateEmail", { replace: true });
    });
  }, []);

  const handleLogin = () => {
    setAuthMessage("");
    setShowAuth(true);
  };

  const handleGoogleAuth = async () => {
    setAuthMessage("");
    setIsSubmitting(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/GenerateEmail`,
      },
    });

    if (error) {
      setAuthMessage(error.message);
      setIsSubmitting(false);
    }
  };

  const handleAuth = async (event) => {
    event.preventDefault();
    setAuthMessage("");
    setIsSubmitting(true);

    const result = authMode === "signIn"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/GenerateEmail` },
        });

    setIsSubmitting(false);

    if (result.error) {
      setAuthMessage(result.error.message);
      return;
    }

    if (authMode === "signUp" && !result.data.session) {
      setAuthMessage("Check your email to confirm your account, then sign in.");
      return;
    }

    navigate("/GenerateEmail", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0F1B2D] text-white flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#b25ee3] to-[#c87af0] flex items-center justify-center">
            <BrandLogo size={20} />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight">BrandPitch</span>
            <span className="ml-2 text-[9px] font-semibold uppercase tracking-widest bg-[#b25ee3]/20 text-[#c87af0] border border-[#b25ee3]/30 rounded-full px-1.5 py-0.5">Beta</span>
          </div>
        </div>
        <Button
          onClick={handleLogin}
          variant="outline"
          className="border-white/20 text-white bg-transparent hover:bg-white/10 rounded-xl h-9 px-5 text-sm"
        >
          Log In
        </Button>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#b25ee3]/10 border border-[#b25ee3]/20 text-[#c87af0] text-xs font-medium mb-8">
          <Star className="w-3.5 h-3.5" />
          AI-Powered Creator Outreach
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6 max-w-3xl">
          Pitch Brands with
          <span className="bg-gradient-to-r from-[#b25ee3] to-[#c87af0] bg-clip-text text-transparent"> AI Confidence</span>
        </h1>

        <p className="text-white/50 text-lg max-w-xl mb-10 leading-relaxed">
          BrandPitch AI crafts personalized outreach emails for content creators — so you can focus on creating, not cold emailing.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Button
            onClick={handleLogin}
            className="h-12 px-8 rounded-xl bg-[#b25ee3] hover:bg-[#9b4cc9] text-white text-base font-semibold shadow-xl shadow-purple-900/30 transition-all"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button
            onClick={handleLogin}
            variant="ghost"
            className="h-12 px-8 rounded-xl text-white/60 hover:text-white hover:bg-white/5 text-base"
          >
            Sign In
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-20 max-w-5xl w-full">
          {features.map((f) => (
            <div key={f.title} className="bg-white/5 border border-white/10 rounded-2xl p-5 text-left hover:bg-white/8 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#b25ee3]/15 flex items-center justify-center mb-3">
                <f.icon className="w-4.5 h-4.5 text-[#c87af0]" />
              </div>
              <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
              <p className="text-white/40 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {showAuth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1B2D]/80 px-6 backdrop-blur-sm">
          <form onSubmit={handleAuth} className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#182945] p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">{authMode === "signIn" ? "Welcome back" : "Create your account"}</h2>
                <p className="mt-1 text-sm text-white/55">Use your email and password to access BrandPitch AI.</p>
              </div>
              <button type="button" onClick={() => setShowAuth(false)} className="text-xl text-white/50 hover:text-white" aria-label="Close login">×</button>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleGoogleAuth}
              className="mb-4 w-full rounded-xl border-white/20 bg-white text-slate-900 hover:bg-white/90"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="mr-2 h-4 w-4" focusable="false">
                <path fill="#4285F4" d="M21.35 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.24a4.48 4.48 0 0 1-1.94 2.94v2.51h3.14c1.84-1.7 2.91-4.2 2.91-7.28Z" />
                <path fill="#34A853" d="M12 21.75c2.63 0 4.84-.87 6.45-2.36l-3.14-2.51c-.87.58-1.99.92-3.31.92-2.54 0-4.69-1.72-5.46-4.03H3.3v2.59A9.75 9.75 0 0 0 12 21.75Z" />
                <path fill="#FBBC05" d="M6.54 13.77A5.87 5.87 0 0 1 6.23 12c0-.61.11-1.19.31-1.77V7.64H3.3A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.05 1.05 4.36l3.24-2.59Z" />
                <path fill="#EA4335" d="M12 6.2c1.43 0 2.72.49 3.74 1.45l2.81-2.81C16.83 3.24 14.62 2.25 12 2.25A9.75 9.75 0 0 0 3.3 7.64l3.24 2.59C7.31 7.92 9.46 6.2 12 6.2Z" />
              </svg>
              Continue with Google
            </Button>

            <div className="mb-4 flex items-center gap-3 text-xs text-white/35 before:h-px before:flex-1 before:bg-white/10 after:h-px after:flex-1 after:bg-white/10">
              or continue with email
            </div>

            <label className="mb-3 block text-sm text-white/70">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white outline-none placeholder:text-white/30 focus:border-[#c87af0]"
              />
            </label>

            <label className="mb-4 block text-sm text-white/70">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength="6"
                autoComplete={authMode === "signIn" ? "current-password" : "new-password"}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white outline-none placeholder:text-white/30 focus:border-[#c87af0]"
              />
            </label>

            {authMessage && <p className="mb-4 rounded-xl bg-white/5 p-3 text-sm text-white/75">{authMessage}</p>}

            <Button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-[#b25ee3] hover:bg-[#9b4cc9]">
              {isSubmitting ? "Please wait…" : authMode === "signIn" ? "Sign in" : "Create account"}
            </Button>
            <button
              type="button"
              onClick={() => { setAuthMode(authMode === "signIn" ? "signUp" : "signIn"); setAuthMessage(""); }}
              className="mt-4 w-full text-sm text-[#d99cf9] hover:text-white"
            >
              {authMode === "signIn" ? "Need an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </form>
        </div>
      )}

      <footer className="text-center text-white/20 text-xs py-6">
        © {new Date().getFullYear()} BrandPitch AI · Built for creators
      </footer>
    </div>
  );
}
