import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useOracleAudio } from "@/lib/useOracleAudio";
import { Button } from "@/components/ui/button";
import { WaxSeal } from "@/components/WaxSeal";

interface ProphecyRevealData {
  prophecies: {
    goal: string;
    timeframe: string;
    prophecy: string;
    moment: string;
    excuse: string;
    wayOut: string;
  }[];
  masterProphecy: string;
}

interface RevealScreenProps {
  data: ProphecyRevealData;
  onRestart: () => void;
}

export function RevealScreen({ data, onRestart }: RevealScreenProps) {
  const { playScrollUnfurl, playCardFinalize, playMasterProphecy, playWayOutPulse, stopDrone } = useOracleAudio();
  const [visibleScrolls, setVisibleScrolls] = useState(0);
  const [showMaster, setShowMaster] = useState(false);

  useEffect(() => {
    stopDrone();

    // Sequence the reveals
    const scheduleReveal = async () => {
      for (let i = 0; i < data.prophecies.length; i++) {
        await new Promise(r => setTimeout(r, i === 0 ? 1000 : 3500));
        playScrollUnfurl();
        setVisibleScrolls(i + 1);
        setTimeout(() => playCardFinalize(i), 500);
      }

      await new Promise(r => setTimeout(r, 4000));
      playMasterProphecy();
      setShowMaster(true);
    };

    scheduleReveal();
  }, [data.prophecies.length]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8 z-10 py-12 flex flex-col min-h-full"
    >
      <div className="flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {data.prophecies.map((p, i) => (
            <AnimatePresence key={i}>
              {visibleScrolls > i && (
                <motion.div
                  initial={{ opacity: 0, scaleY: 0.8, rotateX: 10 }}
                  animate={{ opacity: 1, scaleY: 1, rotateX: 0 }}
                  transition={{ type: "spring", stiffness: 100, damping: 20 }}
                  className="parchment-bg p-6 md:p-8 shadow-2xl relative overflow-hidden flex flex-col min-h-[400px] border border-orange-900/20"
                >
                  <div className="absolute top-4 right-4 opacity-20">
                    <WaxSeal className="scale-50 origin-top-right" />
                  </div>
                  
                  <div className="mb-6 border-b border-black/10 pb-4">
                    <p className="text-sm font-mono text-black/60 uppercase font-bold tracking-widest">{p.timeframe}</p>
                    <h3 className="text-xl font-bold font-serif text-black mt-1 leading-tight">{p.goal}</h3>
                  </div>

                  <div className="space-y-6 font-mono text-sm leading-relaxed text-black/80 flex-1">
                    <div>
                      <span className="font-bold text-primary uppercase block mb-1">The Prophecy</span>
                      <p className="italic text-black font-serif text-lg">{p.prophecy}</p>
                    </div>
                    
                    <div>
                      <span className="font-bold text-black uppercase block mb-1">The Breaking Point</span>
                      <p>{p.moment}</p>
                    </div>

                    <div>
                      <span className="font-bold text-black uppercase block mb-1">Your Excuse</span>
                      <p>"{p.excuse}"</p>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-black/10">
                    <span className="font-bold text-black uppercase block mb-1">The Way Out</span>
                    <p className="font-mono text-sm font-semibold text-black/90 bg-black/5 p-3">{p.wayOut}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          ))}
        </div>

        <AnimatePresence>
          {showMaster && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="mt-16 text-center"
              onAnimationComplete={() => setTimeout(playWayOutPulse, 1000)}
            >
              <h2 className="text-2xl md:text-3xl text-secondary font-bold font-sans uppercase tracking-[0.3em] mb-8 candle-flicker">
                The Master Prophecy
              </h2>
              <div className="max-w-3xl mx-auto relative">
                <div className="absolute -left-8 -top-8 text-6xl text-primary/30 font-serif">"</div>
                <p className="text-2xl md:text-4xl text-foreground font-serif leading-relaxed px-8 pb-12 candle-flicker">
                  {data.masterProphecy}
                </p>
                <div className="absolute -right-8 bottom-8 text-6xl text-primary/30 font-serif">"</div>
              </div>
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 1 }}
                className="mt-12 mb-20"
              >
                <Button 
                  onClick={onRestart}
                  variant="outline"
                  className="border-red-900/50 text-muted-foreground hover:bg-red-900/20 hover:text-primary transition-all font-mono uppercase tracking-widest px-8"
                >
                  Cast another prophecy
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
