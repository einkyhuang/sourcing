import React, { useState, useEffect, useCallback } from 'react';
import SourcingCycle from './components/SourcingCycle';
import ContentPanel from './components/ContentPanel';
import { STEPS, ProcessStep } from './types';
import { generateStepDetails } from './services/geminiService';

const App: React.FC = () => {
  const [activeStepId, setActiveStepId] = useState<number>(1);
  const [contentCache, setContentCache] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const activeStep = STEPS.find(s => s.id === activeStepId) || STEPS[0];

  const fetchContent = useCallback(async (step: ProcessStep, forceRefresh = false) => {
    if (!forceRefresh && contentCache[step.id]) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const text = await generateStepDetails(step);
      setContentCache(prev => ({
        ...prev,
        [step.id]: text
      }));
    } catch (err: any) {
      setError(err.message || "Failed to load content");
    } finally {
      setLoading(false);
    }
  }, [contentCache]);

  useEffect(() => {
    fetchContent(activeStep);
  }, [activeStepId, fetchContent]);

  const handleRefresh = () => {
    fetchContent(activeStep, true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Main Content - 2 columns (50/50) */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        
        {/* Left Column: Visual Navigation (50%) */}
        {/* Fixed height to match right column on large screens */}
        <div className="h-auto lg:h-[calc(100vh-4rem)] min-h-[600px]">
          <div className="w-full h-full bg-white rounded-3xl shadow-md border border-slate-100 p-6 lg:p-10 flex flex-col overflow-y-auto custom-scrollbar">
            <div className="text-center mb-6 shrink-0">
              <h2 className="text-xl font-bold text-slate-900 uppercase tracking-wide">Sourcing Process</h2>
              <p className="text-base text-slate-500 mt-2">Select a step to generate detailed advice</p>
            </div>
            
            {/* Center the cycle in the available vertical space */}
            <div className="flex-1 flex items-center justify-center min-h-0 py-4">
              <SourcingCycle 
                activeStepId={activeStepId} 
                onStepClick={setActiveStepId} 
              />
            </div>
            
             {/* Quick Tip Box inside the card */}
            <div className="mt-6 bg-primary-50 border border-primary-100 rounded-2xl p-6 shadow-sm shrink-0">
              <h4 className="font-bold text-primary-800 text-lg mb-2 flex items-center gap-2">
                <span>💡</span> Pro Tip:
              </h4>
              <p className="text-base text-primary-800 leading-relaxed">
                When sourcing forklifts from China, always ask for the <b>Engine Certificate</b> (EPA for USA, Euro 5 for EU) before paying the deposit.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Content (50%) */}
        <div className="h-auto lg:h-[calc(100vh-4rem)] min-h-[600px]">
          <ContentPanel 
            step={activeStep}
            content={contentCache[activeStepId] || ""}
            loading={loading}
            onRefresh={handleRefresh}
          />
        </div>

      </main>
    </div>
  );
};

export default App;