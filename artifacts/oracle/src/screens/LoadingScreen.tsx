import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGenerateProphecy } from "@workspace/api-client-react";
import { useOracleAudio } from "@/lib/useOracleAudio";
import { WaxSeal } from "@/components/WaxSeal";
import { Button } from "@/components/ui/button";

const CYCLING_TEXTS = [
  "Reading the threads of fate...",
  "The Oracle stirs...",
  "Your weaknesses are bared...",
  "Measuring your resolve...",
  "Your future is being written..."
];

interface LoadingScreenProps {
  goalsData: any;
  onSuccess: (data: any) => void;
  onError: () => void;
}

export function LoadingScreen({ goalsData, onSuccess, onError }: LoadingScreenProps) {
  const { playLoadingRoll } = useOracleAudio();
  const [textIndex, setTextIndex] = useState(0);
  
  const mutation = useGenerateProphecy();

  useEffect(() => {
    playLoadingRoll();
    
    // Cycle text every 2.5 seconds
    const interval = setInterval(() => {
      setTextIndex(prev => (prev + 1) % CYCLING_TEXTS.length);
    }, 2500);

    // Trigger API call
    mutation.mutate({ data: goalsData }, {
      onSuccess: (data) => {
        // slight delay for drama even if API is fast
        setTimeout(() => onSuccess(data), 2000);
      }
    });

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center p-6 z-10"
    >
      {!mutation.isError ? (
        <div className="flex flex-col items-center space-y-12">
          <WaxSeal isSpinning={true} className="scale-150" />
          
          <div className="h-12 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={textIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                className="text-xl font-mono text-secondary tracking-wider uppercase text-center"
              >
                {CYCLING_TEXTS[textIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="bg-black/80 border border-destructive p-8 max-w-md text-center space-y-6">
          <h2 className="text-2xl font-bold text-destructive">The Connection Severed</h2>
          <p className="font-mono text-muted-foreground">The threads of fate tangled. We could not reach the Oracle.</p>
          <Button onClick={onError} variant="outline" className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground">
            Return & Try Again
          </Button>
        </div>
      )}
    </motion.div>
  );
}
