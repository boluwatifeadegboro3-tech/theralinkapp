import { CheckCircle2, Users, BookOpen, Shield, ArrowRight, Brain, HeartHandshake, XCircle, Zap, RefreshCw, Sparkles, Lock, Calendar, Menu, X, ChevronDown, Heart } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
import { Footer } from '@/components/Footer';

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useEffect, useState, useRef } from 'react';

export default function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  // Track active section for progress indicator
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const sections = container.querySelectorAll('[data-section]');
      const scrollPosition = container.scrollTop + window.innerHeight / 2;

      sections.forEach((section, index) => {
        const sectionElement = section as HTMLElement;
        const sectionTop = sectionElement.offsetTop;
        const sectionBottom = sectionTop + sectionElement.offsetHeight;

        if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
          setActiveSection(index);
        }
      });
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileMenuOpen(false);
  };

  const painPoints = [
    { icon: RefreshCw, text: "Your mind won't stop looping" },
    { icon: Heart, text: "Your emotions spill over or shut down" },
    { icon: Zap, text: "You feel drained, disconnected, or on edge" },
    { icon: Users, text: "Relationships feel tense or confusing" },
    { icon: Sparkles, text: "Motivation comes and goes" },
    { icon: Brain, text: "You keep pushing, but nothing settles" },
  ];

  const triedMethods = [
    "Thinking your way out of it",
    "Ignoring it",
    "Pushing harder",
    "Distracting yourself",
  ];

  const benefits = [
    "Regulate emotions before they overwhelm you",
    "Break mental loops and overthinking",
    "Rebuild consistency and self-trust",
    "Handle stress, conflict, and uncertainty",
    "Feel steadier in your own head",
  ];

  const notList = [
    { text: "Therapy", description: "We don't provide clinical treatment" },
    { text: "Crisis care", description: "This is not emergency support" },
    { text: "A diagnosis", description: "We don't diagnose conditions" },
    { text: "A replacement for professional help", description: "We complement, not replace" },
  ];

  const howItWorks = [
    {
      step: 1,
      title: "Guided Tracks",
      description: "You follow structured tracks based on what you're dealing with — anxiety, overthinking, burnout, low mood, relationship stress, addiction recovery support, and more.",
      icon: BookOpen,
    },
    {
      step: 2,
      title: "Nervous-System-First Approach",
      description: "No toxic positivity. No \"just think differently.\" Everything is designed to help your body and mind settle first — then change follows.",
      icon: Heart,
    },
    {
      step: 3,
      title: "Practical, Grounded Tools",
      description: "Short lessons and exercises you can actually use in real life — not theory.",
      icon: Zap,
    },
    {
      step: 4,
      title: "Safe & Contained",
      description: "Private, self-paced, and moderated for safety.",
      icon: Shield,
    },
  ];

  const tracks = [
    { name: "Anxiety Basics", icon: Brain, description: "Build foundational skills to reduce everyday anxiety" },
    { name: "Emotional Regulation", icon: Heart, description: "Learn to understand and manage your emotions" },
    { name: "Loneliness & Social Confidence", icon: Users, description: "Feel more connected and confident socially" },
    { name: "Relationship Stress", icon: HeartHandshake, description: "Navigate challenges with healthy communication" },
    { name: "Low Mood & Depression", icon: Heart, description: "Behavioral activation and routine rebuilding" },
    { name: "Burnout & Mental Fatigue", icon: Brain, description: "Recognize patterns and develop recovery strategies" },
    { name: "Emotional Control in Conflict", icon: HeartHandshake, description: "Manage emotions during disagreements" },
    { name: "Focus, Discipline & Mental Clarity", icon: Brain, description: "Build concentration and consistent practices" },
    { name: "Life Transitions & Uncertainty", icon: Users, description: "Navigate change with resilience" },
    { name: "Overthinking & Rumination", icon: Brain, description: "Break the cycle of repetitive thoughts" },
    { name: "Self-Worth & Confidence", icon: Heart, description: "Build a healthier relationship with yourself" },
    { name: "Overcoming Addiction", icon: Heart, description: "Regain control over urges and compulsive behaviours" },
  ];

  const whoItsFor = [
    "Feel emotionally reactive or numb",
    "Overthink and replay everything",
    "Struggle with anxiety, burnout, or low mood",
    "Feel lonely or disconnected",
    "Have relationship stress",
    "Want support without labels or judgment",
  ];

  const willNot = [
    "Magically change your life overnight",
    "Eliminate hard days",
    "Promise constant happiness",
  ];

  const willDo = [
    "Help you feel more regulated",
    "Help you think more clearly",
    "Help you respond instead of react",
    "Help you trust yourself again",
  ];

  const sectionIds = ['hero', 'problem', 'content', 'closing'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DisclaimerBanner />
      
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TheralinkLogo size="md" />
            <span className="text-xl font-bold text-foreground">THERALINK</span>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <button onClick={() => scrollToSection('problem')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
              The Problem
            </button>
            <button onClick={() => scrollToSection('how-it-works')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
              How It Works
            </button>
            <button onClick={() => scrollToSection('features')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Features
            </button>
            <button onClick={() => scrollToSection('who-for')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Who It's For
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/pricing">
              <Button variant="ghost" size="sm">Pricing</Button>
            </Link>
            <Link to="/auth">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button variant="hero" size="sm">Sign up</Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card p-4 space-y-4">
            <button onClick={() => scrollToSection('problem')} className="block w-full text-left text-sm text-muted-foreground hover:text-primary">
              The Problem
            </button>
            <button onClick={() => scrollToSection('how-it-works')} className="block w-full text-left text-sm text-muted-foreground hover:text-primary">
              How It Works
            </button>
            <button onClick={() => scrollToSection('features')} className="block w-full text-left text-sm text-muted-foreground hover:text-primary">
              Features
            </button>
            <button onClick={() => scrollToSection('who-for')} className="block w-full text-left text-sm text-muted-foreground hover:text-primary">
              Who It's For
            </button>
            <div className="flex gap-2 pt-2">
              <Link to="/auth" className="flex-1">
                <Button variant="outline" size="sm" className="w-full">Log in</Button>
              </Link>
              <Link to="/auth?mode=signup" className="flex-1">
                <Button variant="hero" size="sm" className="w-full">Sign up</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Floating Progress Indicator */}
      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col gap-2">
        {sectionIds.map((id, index) => (
          <button
            key={id}
            onClick={() => scrollToSection(id)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              activeSection === index 
                ? 'bg-primary scale-150' 
                : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
            }`}
            aria-label={`Go to section ${index + 1}`}
          />
        ))}
      </div>

      {/* Main Content with Scroll Snap */}
      <div ref={containerRef} className="flex-1 overflow-y-auto scroll-smooth snap-y snap-mandatory">
        
        {/* Hero Section - Full Viewport */}
        <section 
          id="hero" 
          data-section
          className="min-h-screen gradient-hero flex flex-col justify-center relative snap-start"
        >
          <div className="container mx-auto px-4 py-20 text-center">
            <div className="max-w-3xl mx-auto animate-fade-in">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance leading-tight">
                Calm your mind. Regulate your emotions.{' '}
                <span className="text-primary">Rebuild self-trust.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
                When life feels overwhelming, confusing, or emotionally heavy — Theralink helps you slow things down, regain control, and feel steady again.
              </p>
              <p className="text-base text-foreground/80 mb-10 max-w-xl mx-auto font-medium">
                Not therapy. Not motivation.{' '}
                <span className="text-primary">Structured support for people who are functional — but not okay.</span>
              </p>
              <Link to="/auth?mode=signup">
                <Button variant="hero" size="xl" className="w-full sm:w-auto">
                  Get started
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <ChevronDown className="h-6 w-6 text-muted-foreground" />
          </div>
        </section>

        {/* The Problem Section - Full Viewport */}
        <section 
          id="problem" 
          data-section
          className="min-h-screen bg-card flex items-center snap-start"
        >
          <div className="container mx-auto px-4 py-20">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-foreground mb-4">
                You might be doing "fine" on the outside —
              </h2>
              <p className="text-xl md:text-2xl text-center text-primary mb-12">
                but inside, things feel harder than they should.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 mb-12">
                {painPoints.map((point, index) => (
                  <div 
                    key={point.text}
                    className="flex items-center gap-3 p-4 bg-background rounded-lg animate-slide-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <point.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-foreground">{point.text}</span>
                  </div>
                ))}
              </div>

              <div className="bg-muted/50 rounded-xl p-6 mb-8">
                <h3 className="font-semibold text-foreground mb-4">You've probably tried:</h3>
                <div className="flex flex-wrap gap-2">
                  {triedMethods.map((method) => (
                    <span key={method} className="px-3 py-1 bg-background rounded-full text-sm text-muted-foreground">
                      {method}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-4">And yet, it keeps coming back.</p>
              </div>

              <div className="text-center p-6 border border-primary/20 rounded-xl bg-primary/5">
                <p className="text-foreground text-lg">
                  <strong>This doesn't mean something is wrong with you.</strong>
                </p>
                <p className="text-muted-foreground mt-2">
                  It means your system is overloaded — and unsupported.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Scrollable Content Group */}
        <div id="content" data-section className="snap-start">
          
          {/* What Theralink Is + What It's NOT - Combined */}
          <section className="py-20 bg-background">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <div className="grid lg:grid-cols-2 gap-12">
                  {/* What It Is */}
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
                      What Theralink Is
                    </h2>
                    <p className="text-muted-foreground mb-8">
                      Theralink is a structured mental and emotional support app designed to help you regain stability, clarity, and control — without replacing therapy or creating dependency.
                    </p>

                    <div className="space-y-3 mb-8">
                      <p className="font-medium text-foreground mb-4">It helps you:</p>
                      {benefits.map((benefit, index) => (
                        <div 
                          key={benefit}
                          className="flex items-center gap-3 animate-slide-up"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                          <span className="text-foreground">{benefit}</span>
                        </div>
                      ))}
                    </div>

                    <p className="text-lg font-medium text-primary">
                      At your pace. In private. Without pressure.
                    </p>
                  </div>

                  {/* What It's NOT */}
                  <div className="bg-destructive/5 rounded-2xl p-8 border border-destructive/20">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                      What Theralink Is <span className="text-destructive">NOT</span>
                    </h2>
                    <p className="text-muted-foreground mb-8">
                      This distinction is important for your safety.
                    </p>

                    <div className="space-y-4 mb-8">
                      {notList.map((item, index) => (
                        <div 
                          key={item.text}
                          className="flex items-start gap-3 animate-scale-in"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                          <div>
                            <span className="font-medium text-foreground">{item.text}</span>
                            <p className="text-sm text-muted-foreground">{item.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-center p-4 bg-card rounded-xl border border-border">
                      <p className="font-medium text-foreground">
                        It's <span className="text-primary">support</span> — not treatment.
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        For people who are coping, functioning, and living — but struggling quietly.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section id="how-it-works" className="py-20 bg-card">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-12">
                How it works
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
                {howItWorks.map((item, index) => (
                  <Card 
                    key={item.title}
                    className="border-border hover:shadow-md transition-all duration-300 animate-slide-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <CardContent className="pt-6">
                      <div className="w-12 h-12 rounded-full gradient-calm flex items-center justify-center mb-4 shadow-md">
                        <span className="text-xl font-bold text-primary-foreground">{item.step}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* Why Theralink is Different */}
          <section id="why-different" className="py-20 bg-background">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-6">
                  Why Theralink is Different
                </h2>
                
                <div className="bg-muted/50 rounded-xl p-6 mb-8">
                  <p className="text-muted-foreground mb-4">Most mental health tools either:</p>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Overwhelm you with information</li>
                    <li>• Push motivation when you have none</li>
                    <li>• Feel clinical or impersonal</li>
                    <li>• Rely on willpower</li>
                  </ul>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                  <p className="font-medium text-foreground mb-4">Theralink is built around:</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-primary" />
                      <span className="text-foreground">Emotional regulation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-primary" />
                      <span className="text-foreground">Nervous system stability</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span className="text-foreground">Small, sustainable change</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      <span className="text-foreground">Self-trust instead of pressure</span>
                    </div>
                  </div>
                </div>

                <p className="text-center text-lg mt-8 text-foreground">
                  You don't need to "fix" yourself here.{' '}
                  <span className="text-primary font-medium">You just need support that meets you where you are.</span>
                </p>
              </div>
            </div>
          </section>

          {/* Features - All 12 Tracks */}
          <section id="features" className="py-20 bg-card">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-4">
                12 Guided Tracks
              </h2>
              <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
                Structured modules for whatever you're dealing with. Take it at your own pace.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-6xl mx-auto">
                {tracks.map((track, index) => (
                  <Card 
                    key={track.name}
                    className="border-border hover:shadow-md hover:border-primary/30 transition-all duration-300 animate-scale-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <CardContent className="pt-5 pb-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                        <track.icon className="h-5 w-5 text-primary" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1 text-sm">{track.name}</h3>
                      <p className="text-xs text-muted-foreground">{track.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* Who It's For */}
          <section id="who-for" className="py-20 bg-background">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-10">
                  Who It's For
                </h2>

                <p className="text-center text-lg text-muted-foreground mb-8">
                  Theralink is for you if you:
                </p>

                <div className="grid sm:grid-cols-2 gap-3 mb-10">
                  {whoItsFor.map((item, index) => (
                    <div 
                      key={item}
                      className="flex items-center gap-3 p-3 bg-card rounded-lg animate-slide-up"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                      <span className="text-foreground text-sm">{item}</span>
                    </div>
                  ))}
                </div>

                <div className="text-center p-6 bg-primary/5 border border-primary/20 rounded-xl">
                  <p className="text-lg text-foreground italic">
                    "I don't need therapy… but I can't keep doing this alone."
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Closing Section - Full Viewport (Honesty + CTA Combined) */}
        <section 
          id="closing" 
          data-section
          className="min-h-screen flex items-center snap-start"
        >
          <div className="w-full">
            {/* A Moment of Honesty */}
            <div className="bg-card py-16">
              <div className="container mx-auto px-4">
                <div className="max-w-3xl mx-auto">
                  <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-10">
                    A Moment of Honesty
                  </h2>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                        <XCircle className="h-5 w-5 text-destructive" />
                        Theralink won't:
                      </h3>
                      <ul className="space-y-2">
                        {willNot.map((item) => (
                          <li key={item} className="text-muted-foreground text-sm flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-destructive" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-success/5 border border-success/20 rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-success" />
                        What it will do:
                      </h3>
                      <ul className="space-y-2">
                        {willDo.map((item) => (
                          <li key={item} className="text-foreground text-sm flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-success" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="text-center text-lg mt-8 text-primary font-medium">
                    And that changes everything over time.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="gradient-calm py-16">
              <div className="container mx-auto px-4 text-center">
                <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                  You don't have to commit to anything yet.
                </h2>
                <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto text-lg">
                  Just start. See how it feels. Decide from there.
                </p>
                <Link to="/auth?mode=signup">
                  <Button size="xl" className="bg-card text-primary hover:bg-card/90">
                    Get started
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

      </div>

      <Footer />
    </div>
  );
}
