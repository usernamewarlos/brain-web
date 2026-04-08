import { Brain, MessageCircle, BarChart3, Sparkles, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/20 border border-primary/20 flex items-center justify-center">
              <Brain size={16} className="text-primary" />
            </div>
            <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">brAIn</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
            <span className="opacity-40 cursor-not-allowed">Pricing</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2">Login</Link>
            <Link href="/signup" className="text-sm bg-primary text-primary-foreground px-5 py-2.5 rounded-2xl font-medium hover:opacity-90 transition-opacity">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="min-h-screen flex items-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="absolute rounded-full bg-primary/20" style={{
              width: `${4 + (i % 5) * 1.5}px`, height: `${4 + (i % 5) * 1.5}px`,
              left: `${50 + (i * 7) % 48}%`, top: `${10 + (i * 13) % 75}%`,
              animation: `float-slow ${8 + (i % 6) * 2}s ease-in-out infinite`,
              animationDelay: `${(i * 0.7) % 5}s`, opacity: 0.2 + (i % 4) * 0.1,
            }} />
          ))}
          <svg className="absolute inset-0 w-full h-full opacity-[0.06]">
            <line x1="55%" y1="20%" x2="70%" y2="35%" stroke="currentColor" strokeWidth="1" />
            <line x1="70%" y1="35%" x2="85%" y2="25%" stroke="currentColor" strokeWidth="1" />
            <line x1="60%" y1="50%" x2="75%" y2="40%" stroke="currentColor" strokeWidth="1" />
            <line x1="75%" y1="40%" x2="90%" y2="55%" stroke="currentColor" strokeWidth="1" />
            <line x1="65%" y1="70%" x2="80%" y2="60%" stroke="currentColor" strokeWidth="1" />
          </svg>
          <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-primary/5 blur-[100px]" />
        </div>

        <div className="max-w-6xl mx-auto px-6 pt-24 grid md:grid-cols-2 gap-12 items-center relative z-10">
          <div>
            <p className="text-sm font-[family-name:var(--font-display)] text-primary/70 uppercase tracking-[0.2em] mb-6">Your Digital Brain</p>
            <h1 className="text-5xl md:text-7xl font-[family-name:var(--font-display)] font-bold tracking-tight leading-[1.05] mb-6">
              Map Your<br /><span className="text-gradient">Mind</span><br />Like Never Before
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-lg">
              A living knowledge graph that learns who you are. Talk to it, grow it, watch your thoughts connect.
            </p>
            <Link href="/signup" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-2xl text-base font-medium hover:opacity-90 transition-all hover:translate-y-[-1px] shadow-lg shadow-primary/20">
              Get Started — It&apos;s Free <ArrowRight size={18} />
            </Link>
            <p className="text-xs text-muted-foreground/50 mt-4">No credit card required</p>
          </div>
          <div className="relative h-[500px] hidden md:block">
            <div className="absolute inset-0 clay-card flex items-center justify-center overflow-hidden">
              <div className="relative w-full h-full">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shadow-lg shadow-primary/10" style={{ animation: "pulse-glow 3s ease-in-out infinite" }}>
                  <span className="text-xs font-[family-name:var(--font-display)] font-bold text-primary">YOU</span>
                </div>
                {[
                  { label: "Music", color: "#e44dff", x: "25%", y: "22%" },
                  { label: "Goals", color: "#ffc233", x: "72%", y: "18%" },
                  { label: "People", color: "#ff5ea0", x: "18%", y: "65%" },
                  { label: "Tech", color: "#2e9bff", x: "78%", y: "52%" },
                  { label: "Identity", color: "#e24b4a", x: "55%", y: "78%" },
                  { label: "Values", color: "#9b6dff", x: "35%", y: "42%" },
                ].map((node, i) => (
                  <div key={i} className="absolute w-10 h-10 rounded-full flex items-center justify-center text-[8px] font-[family-name:var(--font-display)] font-medium"
                    style={{ left: node.x, top: node.y, background: `${node.color}15`, border: `1px solid ${node.color}30`, color: node.color, animation: `float ${6 + i}s ease-in-out infinite`, animationDelay: `${i * 0.5}s` }}>
                    {node.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-[family-name:var(--font-display)] font-bold tracking-tight mb-4">Everything Your Mind Needs</h2>
            <p className="text-muted-foreground max-w-md mx-auto">A complete system for understanding yourself — powered by AI, visualized as a living graph.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { icon: Brain, title: "Living Knowledge Graph", desc: "Every thought, person, and experience becomes a node. Watch connections form as your brain grows.", color: "text-primary" },
              { icon: MessageCircle, title: "AI That Becomes You", desc: "A local AI that learns your personality. Talk to it like talking to yourself.", color: "text-emerald-400" },
              { icon: BarChart3, title: "Mood & Pattern Tracking", desc: "Daily check-ins with AI insights. See emotional patterns you never noticed.", color: "text-amber-400" },
              { icon: Sparkles, title: "Always Growing", desc: "Every conversation teaches it more. Your brain evolves with you.", color: "text-violet-400" },
            ].map(({ icon: Icon, title, desc, color }, i) => (
              <div key={i} className="clay-card p-8 group hover:translate-y-[-2px] transition-transform duration-300">
                <div className={`w-12 h-12 rounded-2xl bg-card flex items-center justify-center mb-5 ${color}`}><Icon size={22} /></div>
                <h3 className="text-xl font-[family-name:var(--font-display)] font-semibold mb-3">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-[family-name:var(--font-display)] font-bold tracking-tight mb-4">How It Works</h2>
            <p className="text-muted-foreground">Three steps to mapping your mind.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Talk to your brain", desc: "Have a conversation. Share your thoughts, experiences, and ideas.", icon: MessageCircle },
              { step: "02", title: "Watch it grow", desc: "Every conversation creates new nodes and connections. Your graph expands in real time.", icon: Brain },
              { step: "03", title: "Understand yourself", desc: "See patterns and insights about who you are that you never noticed before.", icon: Sparkles },
            ].map(({ step, title, desc, icon: Icon }, i) => (
              <div key={i} className="text-center group">
                <div className="w-16 h-16 rounded-3xl clay-card flex items-center justify-center mx-auto mb-6 group-hover:translate-y-[-2px] transition-transform">
                  <Icon size={24} className="text-primary" />
                </div>
                <p className="text-xs font-[family-name:var(--font-display)] text-primary/50 uppercase tracking-widest mb-2">{step}</p>
                <h3 className="text-lg font-[family-name:var(--font-display)] font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="clay-card p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-[family-name:var(--font-display)] font-bold tracking-tight mb-4">Ready to map your mind?</h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">Start building your digital brain today. Free forever for personal use.</p>
              <Link href="/signup" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-2xl text-base font-medium hover:opacity-90 transition-all hover:translate-y-[-1px] shadow-lg shadow-primary/20">
                Get Started — It&apos;s Free <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground/50">Built by Jack Gagnon in Austin, TX</p>
          <div className="flex items-center gap-6">
            <a href="https://github.com/jackgagnon" target="_blank" rel="noopener noreferrer" className="text-muted-foreground/40 hover:text-foreground transition-colors">GH</a>
            <a href="https://twitter.com/jackhgagnon" target="_blank" rel="noopener noreferrer" className="text-muted-foreground/40 hover:text-foreground transition-colors">X</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
