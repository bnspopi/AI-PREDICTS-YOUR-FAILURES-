import { Button } from "@/components/ui/button";
import { Volume2, VolumeX } from "lucide-react";
import { useOracleAudio } from "@/lib/useOracleAudio";

export function AudioMuteToggle() {
  const { muted, toggleMute } = useOracleAudio();

  return (
    <Button 
      variant="ghost" 
      size="icon" 
      onClick={toggleMute}
      className="text-muted-foreground hover:text-primary transition-colors hover:bg-black/50 backdrop-blur"
      title={muted ? "Unmute Oracle" : "Silence Oracle"}
    >
      {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
    </Button>
  );
}
