import { motion } from "framer-motion";
import { useOracleAudio } from "@/lib/useOracleAudio";
import { Button } from "@/components/ui/button";

interface WarningScreenProps {
  onAccept: () => void;
}

export function WarningScreen({ onAccept }: WarningScreenProps) {
  const { init, playWarningToll, startDrone } = useOracleAudio();

  const handleAccept = async () => {
    await init();
    playWarningToll();
    startDrone();
    onAccept();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex items-center justify-center p-6 text-center z-10"
    >
      <div className="max-w-2xl space-y-12">
        <motion.h1 
          className="text-4xl md:text-6xl text-primary font-bold tracking-widest candle-flicker uppercase"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          The Oracle Sees
        </motion.h1>
        
        <motion.p 
          className="text-xl md:text-2xl text-muted-foreground font-mono leading-relaxed"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
        >
          What you are about to read will be uncomfortably accurate.
          <br /><br />
          The Oracle does not flatter.<br />
          The Oracle does not lie.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3, duration: 1 }}
        >
          <Button 
            onClick={handleAccept}
            className="bg-primary hover:bg-primary/80 text-primary-foreground font-bold text-xl px-12 py-8 uppercase tracking-widest border border-red-900 shadow-[0_0_20px_rgba(204,0,0,0.3)] hover:shadow-[0_0_30px_rgba(204,0,0,0.6)] transition-all duration-500"
          >
            I am ready
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
