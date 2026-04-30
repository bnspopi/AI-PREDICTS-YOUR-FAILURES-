import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const DEMO_DATA = {
  goals: [
    { goal: "Launch my SaaS side project", timeframe: "60 days" },
    { goal: "Run a 10K", timeframe: "3 months" },
    { goal: "Write the first 30 pages of my novel", timeframe: "8 weeks" }
  ],
  weakness: "I start strong then quietly disappear when the dopamine fades, usually around week two when no one is watching."
};

interface InputScreenProps {
  onSubmit: (data: typeof DEMO_DATA) => void;
  initialData?: typeof DEMO_DATA;
}

export function InputScreen({ onSubmit, initialData }: InputScreenProps) {
  const [goals, setGoals] = useState(initialData?.goals || DEMO_DATA.goals);
  const [weakness, setWeakness] = useState(initialData?.weakness || DEMO_DATA.weakness);

  const handleGoalChange = (index: number, field: 'goal' | 'timeframe', value: string) => {
    const newGoals = [...goals];
    newGoals[index] = { ...newGoals[index], [field]: value };
    setGoals(newGoals);
  };

  const handleRestoreDemo = () => {
    setGoals(DEMO_DATA.goals);
    setWeakness(DEMO_DATA.weakness);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goals.some(g => !g.goal || !g.timeframe) || !weakness) return;
    onSubmit({ goals, weakness });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex-1 flex items-center justify-center p-6 z-10 py-12"
    >
      <div className="w-full max-w-3xl bg-black/60 p-8 border border-red-900/30 backdrop-blur-sm shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
        
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-3xl font-bold text-primary candle-flicker">Offer Your Ambitions</h2>
          <Button variant="link" onClick={handleRestoreDemo} className="text-muted-foreground hover:text-primary font-mono text-sm">
            Restore demo prophecy
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            {goals.map((g, i) => (
              <div key={i} className="flex flex-col md:flex-row gap-4 items-start">
                <div className="flex-1 w-full">
                  <label className="text-xs font-mono text-muted-foreground mb-2 block uppercase tracking-wider">Goal {i + 1}</label>
                  <Input 
                    value={g.goal} 
                    onChange={e => handleGoalChange(i, 'goal', e.target.value)}
                    placeholder="e.g., Launch my SaaS..."
                    className="bg-black/50 border-red-900/50 text-foreground font-mono focus-visible:ring-primary rounded-none h-12"
                  />
                </div>
                <div className="w-full md:w-48">
                  <label className="text-xs font-mono text-muted-foreground mb-2 block uppercase tracking-wider">Timeframe</label>
                  <Input 
                    value={g.timeframe} 
                    onChange={e => handleGoalChange(i, 'timeframe', e.target.value)}
                    placeholder="e.g., 60 days"
                    className="bg-black/50 border-red-900/50 text-foreground font-mono focus-visible:ring-primary rounded-none h-12"
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="text-xs font-mono text-secondary mb-2 block uppercase tracking-wider">Confess your biggest weakness</label>
            <Textarea 
              value={weakness}
              onChange={e => setWeakness(e.target.value)}
              placeholder="Why do you usually fail?"
              className="bg-black/50 border-red-900/50 text-foreground font-mono focus-visible:ring-primary rounded-none min-h-[120px] resize-y"
            />
          </div>

          <div className="pt-4 flex justify-center">
            <Button 
              type="submit"
              disabled={goals.some(g => !g.goal || !g.timeframe) || !weakness}
              className="bg-primary hover:bg-primary/80 text-primary-foreground font-bold text-lg px-10 py-6 uppercase tracking-widest border border-red-900/50 w-full md:w-auto"
            >
              Summon the Oracle
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
