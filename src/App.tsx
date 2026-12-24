import { useState } from 'react';
import { CinematicIntro } from './components/CinematicIntro';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { PhotoGallery } from './components/PhotoGallery';
import { Reputation } from './components/Reputation';
import { ServicesBento } from './components/ServicesBento';
import { TireGuide } from './components/TireGuide';
import { VisitAndQuote } from './components/VisitAndQuote';
import { ServiceId } from './data/shop';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [selectedService, setSelectedService] = useState<ServiceId>('tires');
  const [prefilledSize, setPrefilledSize] = useState<string>('');

  const scrollToQuote = () => {
    const target = document.getElementById('quote');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectService = (service: ServiceId, presetSize?: string) => {
    setSelectedService(service);
    if (presetSize !== undefined) {
      setPrefilledSize(presetSize);
    }
    scrollToQuote();
  };

  const handleUseTireSize = (sizeCode: string) => {
    setSelectedService('tires');
    setPrefilledSize(sizeCode);
    scrollToQuote();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-[#F4F3EF]">
      {showIntro && <CinematicIntro onEnterSite={() => setShowIntro(false)} />}
      <Navbar onRequestQuote={scrollToQuote} />
      <main className="flex-1">
        <Hero
          onRequestQuote={scrollToQuote}
          onWatchIntro={() => setShowIntro(true)}
        />
        <PhotoGallery />
        <ServicesBento onSelectService={handleSelectService} />
        <TireGuide onUseTireSize={handleUseTireSize} />
        <Reputation />
        <VisitAndQuote
          selectedService={selectedService}
          prefilledSize={prefilledSize}
          onServiceChange={setSelectedService}
          onSizeChange={setPrefilledSize}
        />
      </main>
      <Footer />
    </div>
  );
}
