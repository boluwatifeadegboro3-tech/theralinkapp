import { CheckCircle2, Users, BookOpen, Shield, ArrowRight, Brain, HeartHandshake, XCircle, Zap, RefreshCw, Sparkles, Heart, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

import { LanguageSelector } from '@/components/LanguageSelector';

import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useEffect, useState, useCallback, useRef } from 'react';
import { LazyMotion, domAnimation, m, AnimatePresence } from 'framer-motion';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useAnalytics } from '@/hooks/useAnalytics';

const REFERRAL_CODE_KEY = 'theralink_referral_code';

export default function Landing() {
  usePageMeta(PAGE_META.landing);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentSlide, setCurrentSlide] = useState(0);
  const touchStartRef = useRef<number | null>(null);
  const touchEndRef = useRef<number | null>(null);
  const { track, trackPageView } = useAnalytics();
  
  const totalSlides = 9;
  const [therapistPanelOpen, setTherapistPanelOpen] = useState(false);

  // Track initial page view
  useEffect(() => {
    trackPageView('landing_slide_0', { slide_index: 0 });
  }, []);

  // Capture referral code from URL
  useEffect(() => {
    const refCode = searchParams.get('ref');
    if (refCode && refCode.length >= 6) {
      localStorage.setItem(REFERRAL_CODE_KEY, refCode.toUpperCase());
    }
  }, [searchParams]);

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(Math.max(0, Math.min(index, totalSlides - 1)));
    // Track slide view
    track({
      eventName: 'landing_slide_viewed',
      eventData: { slide_index: index },
    });
  }, [track]);

  const nextSlide = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      goToSlide(currentSlide + 1);
    }
  }, [currentSlide, goToSlide]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      goToSlide(currentSlide - 1);
    }
  }, [currentSlide, goToSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  // Touch/swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartRef.current === null || touchEndRef.current === null) return;
    
    const diff = touchStartRef.current - touchEndRef.current;
    const minSwipeDistance = 50;

    if (Math.abs(diff) > minSwipeDistance) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }

    touchStartRef.current = null;
    touchEndRef.current = null;
  };

  // Data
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
      description: "Follow structured tracks based on what you're dealing with.",
      icon: BookOpen,
    },
    {
      step: 2,
      title: "Nervous-System-First",
      description: "Help your body and mind settle first — then change follows.",
      icon: Heart,
    },
    {
      step: 3,
      title: "Practical Tools",
      description: "Short lessons and exercises you can actually use.",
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
    { name: "Anxiety Basics", icon: Brain },
    { name: "Emotional Regulation", icon: Heart },
    { name: "Loneliness & Social Confidence", icon: Users },
    { name: "Relationship Stress", icon: HeartHandshake },
    { name: "Low Mood & Depression", icon: Heart },
    { name: "Burnout & Mental Fatigue", icon: Brain },
    { name: "Emotional Control in Conflict", icon: HeartHandshake },
    { name: "Focus, Discipline & Clarity", icon: Brain },
    { name: "Life Transitions", icon: Users },
    { name: "Overthinking & Rumination", icon: Brain },
    { name: "Self-Worth & Confidence", icon: Heart },
    { name: "Overcoming Addiction", icon: Heart },
    { name: "Trauma & Emotional Safety", icon: Shield },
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

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 100 : -100,
      opacity: 0,
    }),
  };

  const slideNames = ['Welcome', 'The Problem', 'What We Are', "What We're Not", 'How It Works', '12 Tracks', "Who It's For", 'For Therapists', 'Get Started'];

  // Early return for authenticated users - prevents flash of landing page
  if (loading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const renderSlide = (index: number) => {
    switch (index) {
      case 0: // Hero
        return (
          <div className="flex flex-col items-center justify-center text-center px-4">
            <div className="mb-6">
              <TheralinkLogo size="lg" />
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance leading-tight max-w-3xl">
              Calm your mind. Regulate your emotions.{' '}
              <span className="text-primary">Rebuild self-trust.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-6 max-w-2xl">
              When life feels overwhelming, confusing, or emotionally heavy — Theralink helps you slow things down, regain control, and feel steady again.
            </p>
            <p className="text-base text-foreground/80 mb-8 max-w-xl font-medium">
              Not therapy. Not motivation.{' '}
              <span className="text-primary">Structured support for people who are functional — but not okay.</span>
            </p>
            {/* Therapist entry point — expandable panel */}
            <div className="mt-2 max-w-sm w-full">
              <button
                onClick={() => setTherapistPanelOpen(prev => !prev)}
                className="w-full px-4 py-3 bg-muted/60 border border-border rounded-xl flex items-center gap-3 hover:bg-muted/80 transition-colors"
              >
                <HeartHandshake className="h-5 w-5 text-primary shrink-0" />
                <p className="text-sm text-muted-foreground text-left flex-1">
                  Are you a therapist? <span className="text-primary font-medium">Apply to join the platform</span>
                </p>
                <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 ${therapistPanelOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {therapistPanelOpen && (
                  <m.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 p-4 bg-primary/5 border border-primary/20 rounded-xl text-left space-y-3">
                      <p className="text-sm font-semibold text-foreground">Spend less time reconstructing the week. Spend more time doing therapy.</p>
                      <ul className="space-y-1.5">
                        {[
                          'See client struggles between sessions',
                          'AI-generated session prep summaries',
                          'Assign exercises and track completion',
                          'Monitor emotional trends and engagement',
                          'Crisis alerts for high-risk clients',
                          'Private session notes & treatment goals',
                        ].map((item) => (
                          <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground">
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                            {item}
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-muted-foreground">Designed with therapist workflows and clinical safety in mind. Free early access.</p>
                      <Button size="sm" className="w-full" asChild>
                        <Link to="/become-therapist">Start your application →</Link>
                      </Button>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        );

      case 1: // The Problem
        return (
          <div className="px-4 max-w-3xl mx-auto">
            <h2 className="text-2xl md:text-4xl font-bold text-center text-foreground mb-4">
              You might be doing "fine" on the outside —
            </h2>
            <p className="text-xl md:text-2xl text-center text-primary mb-10">
              but inside, things feel harder than they should.
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mb-8">
              {painPoints.map((point, i) => (
                <m.div 
                  key={point.text}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-card rounded-lg"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <point.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-foreground text-sm">{point.text}</span>
                </m.div>
              ))}
            </div>

            <div className="bg-muted/50 rounded-xl p-4">
              <h3 className="font-semibold text-foreground mb-3 text-sm">You've probably tried:</h3>
              <div className="flex flex-wrap gap-2">
                {triedMethods.map((method) => (
                  <span key={method} className="px-3 py-1 bg-background rounded-full text-xs text-muted-foreground">
                    {method}
                  </span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3">And yet, it keeps coming back.</p>
            </div>
          </div>
        );

      case 2: // What Theralink Is
        return (
          <div className="px-4 max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-4xl font-bold text-center text-foreground mb-6">
              What Theralink Is
            </h2>
            <p className="text-center text-muted-foreground mb-8">
              Structured mental and emotional support designed to help you regain stability, clarity, and control.
            </p>

            <div className="space-y-3 mb-8">
              {benefits.map((benefit, i) => (
                <m.div 
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                  <span className="text-foreground">{benefit}</span>
                </m.div>
              ))}
            </div>

            <p className="text-center text-lg font-medium text-primary">
              At your pace. In private. Without pressure.
            </p>
          </div>
        );

      case 3: // What It's NOT
        return (
          <div className="px-4 max-w-2xl mx-auto">
            <div className="bg-destructive/5 rounded-2xl p-6 md:p-8 border border-destructive/20">
              <h2 className="text-2xl md:text-4xl font-bold text-center text-foreground mb-4">
                What Theralink Is <span className="text-destructive">NOT</span>
              </h2>
              <p className="text-center text-muted-foreground mb-8">
                This distinction is important for your safety.
              </p>

              <div className="space-y-4 mb-8">
                {notList.map((item, i) => (
                  <m.div 
                    key={item.text}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                    <div>
                      <span className="font-medium text-foreground">{item.text}</span>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </m.div>
                ))}
              </div>

              <div className="text-center p-4 bg-card rounded-xl border border-border">
                <p className="font-medium text-foreground">
                  It's <span className="text-primary">support</span> — not treatment.
                </p>
              </div>
            </div>
          </div>
        );

      case 4: // How It Works
        return (
          <div className="px-4 max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-4xl font-bold text-center text-foreground mb-10">
              How It Works
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {howItWorks.map((item, i) => (
                <m.div
                  key={item.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="border-border h-full">
                    <CardContent className="pt-6">
                      <div className="w-12 h-12 rounded-full gradient-calm flex items-center justify-center mb-4 shadow-md">
                        <span className="text-xl font-bold text-primary-foreground">{item.step}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                </m.div>
              ))}
            </div>
          </div>
        );

      case 5: // Tracks
        return (
          <div className="px-4 max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-4xl font-bold text-center text-foreground mb-4">
              13 Guided Tracks
            </h2>
            <p className="text-center text-muted-foreground mb-8">
              Structured modules for whatever you're dealing with.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {tracks.map((track, i) => (
                <m.div
                  key={track.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 bg-card rounded-lg border border-border hover:border-primary/30 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                    <track.icon className="h-4 w-4 text-primary" />
                  </div>
                  <h3 className="font-medium text-foreground text-xs">{track.name}</h3>
                </m.div>
              ))}
            </div>
          </div>
        );

      case 6: // Who It's For
        return (
          <div className="px-4 max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-4xl font-bold text-center text-foreground mb-8">
              Who It's For
            </h2>
            <p className="text-center text-lg text-muted-foreground mb-8">
              Theralink is for you if you:
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mb-8">
              {whoItsFor.map((item, i) => (
                <m.div 
                  key={item}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-card rounded-lg"
                >
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-foreground text-sm">{item}</span>
                </m.div>
              ))}
            </div>

            <div className="text-center p-6 bg-primary/5 border border-primary/20 rounded-xl">
              <p className="text-lg text-foreground italic">
                "I don't need therapy… but I can't keep doing this alone."
              </p>
            </div>
          </div>
        );

      case 7: // For Therapists
        return (
          <div className="px-4 max-w-2xl mx-auto">
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 md:p-8">
              {/* Early Access Badge */}
              <div className="flex justify-center mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wide">
                  <Sparkles className="h-3 w-3" />
                  Early Access
                </span>
              </div>

              <h2 className="text-2xl md:text-4xl font-bold text-center text-foreground mb-2">
                For Therapists
              </h2>
              <p className="text-center text-lg text-primary font-medium mb-2">
                Spend less time reconstructing the week.
              </p>
              <p className="text-center text-muted-foreground mb-8">
                Spend more time doing therapy.
              </p>

              {/* Benefit bullets */}
              <div className="space-y-3 mb-6">
                {[
                  { icon: Brain, text: "See what clients struggle with between sessions" },
                  { icon: BookOpen, text: "Assign therapeutic exercises directly" },
                  { icon: Zap, text: "AI-powered session preparation summaries" },
                  { icon: Heart, text: "Monitor client engagement with skills" },
                  { icon: HeartHandshake, text: "Keep clients connected to the work" },
                  { icon: Users, text: "Group moderation tools built in" },
                ].map((item, i) => (
                  <m.div
                    key={item.text}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <item.icon className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-foreground text-sm">{item.text}</span>
                  </m.div>
                ))}
              </div>

              {/* Credibility line */}
              <p className="text-center text-xs text-muted-foreground italic mb-6">
                Designed with therapist workflows and clinical safety in mind.
              </p>

              {/* CTA */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-3">
                  Free early access for therapists helping shape the platform.
                </p>
                <Link to="/become-therapist">
                  <Button variant="hero" size="lg" className="gap-2">
                    <HeartHandshake className="h-5 w-5" />
                    Join as a therapist
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        );

      case 8: // Closing
        return (
          <div className="px-4 max-w-3xl mx-auto">
            <h2 className="text-2xl md:text-4xl font-bold text-center text-foreground mb-8">
              A Moment of Honesty
            </h2>

            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-5">
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2 text-sm">
                  <XCircle className="h-4 w-4 text-destructive" />
                  Theralink won't:
                </h3>
                <ul className="space-y-2">
                  {willNot.map((item) => (
                    <li key={item} className="text-muted-foreground text-xs flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-destructive" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-success/5 border border-success/20 rounded-xl p-5">
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  What it will do:
                </h3>
                <ul className="space-y-2">
                  {willDo.map((item) => (
                    <li key={item} className="text-foreground text-xs flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="text-center">
              <p className="text-lg text-primary font-medium mb-6">
                And that changes everything over time.
              </p>
              <h3 className="text-xl md:text-2xl font-bold text-foreground mb-4">
                You don't have to commit to anything yet.
              </h3>
              <p className="text-muted-foreground mb-6">
                Just start. See how it feels. Decide from there.
              </p>
              <Link to="/questionnaire">
                <Button variant="hero" size="xl">
                  Get started
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground mb-3">Are you a mental health professional?</p>
                <Link to="/become-therapist">
                  <Button variant="outline" size="default" className="gap-2">
                    <HeartHandshake className="h-4 w-4" />
                    Apply to join as a therapist
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <LazyMotion features={domAnimation}>
      <div 
        className="h-screen flex flex-col bg-background overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
      {/* Minimal Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm shrink-0 z-40">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TheralinkLogo size="md" />
            <span className="text-lg font-bold text-foreground">THERALINK</span>
          </div>
          <LanguageSelector />
        </div>
      </header>

      {/* Slide Container */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={currentSlide}
            custom={currentSlide}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="w-full h-full overflow-y-auto"
          >
            <div className="min-h-full flex items-center justify-center py-8">
              {renderSlide(currentSlide)}
            </div>
          </m.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      <div className="shrink-0 border-t border-border bg-card/50 backdrop-blur-sm py-4 px-4">
        <div className="container mx-auto max-w-2xl">
          {/* Progress Dots - centered at top */}
          <div className="flex items-center justify-center gap-1.5 mb-3">
            {Array.from({ length: totalSlides }).map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`transition-all duration-300 rounded-full ${
                  index === currentSlide 
                    ? 'w-5 h-1.5 bg-primary' 
                    : 'w-1.5 h-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                }`}
                aria-label={`Go to ${slideNames[index]}`}
                title={slideNames[index]}
              />
            ))}
          </div>

          {/* Navigation Buttons - spaced apart */}
          <div className="flex items-center justify-between gap-4">
            {/* Previous Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={prevSlide}
              disabled={currentSlide === 0}
              className="w-20"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back
            </Button>

            {/* Next Button */}
            {currentSlide === totalSlides - 1 ? (
              <Link to="/questionnaire">
                <Button variant="hero" size="sm" className="w-20">
                  Start
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            ) : (
              <Button
                variant="default"
                size="sm"
                onClick={nextSlide}
                className="w-20"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>

          {/* Slide Name */}
          <p className="text-center text-[10px] text-muted-foreground mt-2">
            {slideNames[currentSlide]} ({currentSlide + 1}/{totalSlides})
          </p>
        </div>
      </div>
    </div>
    </LazyMotion>
  );
}
