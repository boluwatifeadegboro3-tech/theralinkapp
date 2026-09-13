import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { AllToolsHub } from '@/components/tools/AllToolsHub';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PagePurpose } from '@/components/layout/PagePurpose';
import { NextStepFooter } from '@/components/layout/NextStepFooter';
import { ToolkitFinder } from '@/components/toolkit/ToolkitFinder';

export default function TherapeuticTools() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <SmartBackButton label="" size="icon" ariaLabel="Back" className="shrink-0" />

          <h1 className="font-display font-light text-xl tracking-tight text-foreground">Therapeutic <em className="text-gold not-italic italic font-light">tools</em></h1>
        </div>
      </header>

      <main id="main-content" className="flex-1 container mx-auto px-4 py-4" role="main" aria-label="Therapeutic tools">
        <PagePurpose>Practical exercises for difficult moments. short tools to steady the body and shift state.</PagePurpose>
        <ToolkitFinder />
        <AllToolsHub />
        <NextStepFooter currentPage="skill" prefer={['check-in', 'journal', 'circle']} />
      </main>

      <MobileBottomNav />
    </div>
  );
}
