'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { Button } from '@/components/ui/button';
import { Play, Pause, SkipForward, SkipBack, Loader2, X } from 'lucide-react';
import type { CinematicTourResult, EnhancedActivity } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { AnimatePresence, motion } from 'framer-motion';

const MAP_ID = 'WANDERWISE_CINEMATIC_MAP';
const ANIMATION_DURATION_MS = 2000; // Duration for camera movement
const WAIT_AT_LOCATION_MS = 4000; // How long to pause at each POI

type CinematicTourModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  tourData: CinematicTourResult;
};

type CinematicMapProps = {
  tourData: CinematicTourResult;
  currentStep: number;
  onStepChange: (step: number) => void;
  isPlaying: boolean;
};

// Custom linear interpolation for smooth camera movement
function lerp(start: number, end: number, amt: number) {
  return (1 - amt) * start + amt;
}

const CinematicMap: React.FC<CinematicMapProps> = ({ tourData, currentStep, onStepChange, isPlaying }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const animationFrameId = useRef<number>();

  const allActivities = tourData.enhancedPlan.flatMap(day => day.activities);
  const currentActivity = allActivities[currentStep];

  useEffect(() => {
    if (ref.current && !map) {
      setMap(new window.google.maps.Map(ref.current, {
        mapId: MAP_ID,
        disableDefaultUI: true,
        gestureHandling: 'none',
        keyboardShortcuts: false,
      }));
    }
  }, [ref, map]);
  
  useEffect(() => {
    if (!map || !currentActivity) return;

    map.setMapTypeId('satellite');
    
    const startState = {
      center: map.getCenter()?.toJSON() || currentActivity.location,
      zoom: map.getZoom() || 15,
      heading: map.getHeading() || 0,
      tilt: map.getTilt() || 0,
    };

    const endState = {
      center: { lat: currentActivity.location.latitude, lng: currentActivity.location.longitude },
      zoom: currentActivity.mapCamera.zoom,
      heading: currentActivity.mapCamera.heading,
      tilt: currentActivity.mapCamera.tilt,
    };

    let startTime: number;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / ANIMATION_DURATION_MS, 1);
      
      const easedProgress = 0.5 - 0.5 * Math.cos(progress * Math.PI);

      map.moveCamera({
        center: {
          lat: lerp(startState.center.lat, endState.center.lat, easedProgress),
          lng: lerp(startState.center.lng, endState.center.lng, easedProgress),
        },
        zoom: lerp(startState.zoom, endState.zoom, easedProgress),
        heading: lerp(startState.heading, endState.heading, easedProgress),
        tilt: lerp(startState.tilt, endState.tilt, easedProgress),
      });

      if (progress < 1) {
        animationFrameId.current = requestAnimationFrame(animate);
      } else if (isPlaying) {
         setTimeout(() => {
            onStepChange(currentStep + 1);
         }, WAIT_AT_LOCATION_MS);
      }
    };
    
    animationFrameId.current = requestAnimationFrame(animate);
    
    return () => {
        if(animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
    };

  }, [map, currentStep, isPlaying, onStepChange, currentActivity]);


  return <div ref={ref} className="absolute inset-0" />;
};


export default function CinematicTourModal({ isOpen, onOpenChange, tourData }: CinematicTourModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const allActivities = tourData.enhancedPlan.flatMap(day => day.activities);
  const currentActivity = allActivities[currentStep];

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      setIsPlaying(true);
    }
  }, [isOpen]);
  
  const handleStepChange = useCallback((nextStep: number) => {
      if(nextStep >= allActivities.length) {
          setIsPlaying(false);
          setCurrentStep(allActivities.length - 1);
      } else if (nextStep < 0) {
          setCurrentStep(0);
      } else {
          setCurrentStep(nextStep);
      }
  }, [allActivities.length]);

  const togglePlay = () => {
    if (!isPlaying && currentStep === allActivities.length - 1) {
        handleStepChange(0);
    }
    setIsPlaying(!isPlaying);
  };
  
  const render = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return <div className="absolute inset-0 flex items-center justify-center bg-black/80"><Loader2 className="w-10 h-10 animate-spin text-white"/></div>;
      case Status.FAILURE:
        return <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-white">Failed to load map.</div>;
      case Status.SUCCESS:
        return <CinematicMap tourData={tourData} currentStep={currentStep} onStepChange={handleStepChange} isPlaying={isPlaying} />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl h-[90vh] p-0 border-0 !rounded-2xl overflow-hidden shadow-2xl">
         <div className="absolute inset-0 bg-black">
            <Wrapper apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!} render={render} />
         </div>
         
         <div className="absolute top-4 left-4 right-4 z-10">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                <DialogHeader>
                    <DialogTitle className="text-white text-shadow text-3xl font-headline">{tourData.title}</DialogTitle>
                    <DialogDescription className="text-white/80 text-shadow">A cinematic tour of your upcoming trip.</DialogDescription>
                </DialogHeader>
            </motion.div>
         </div>

         <div className="absolute bottom-4 left-4 z-10 w-96">
            <AnimatePresence>
                {currentActivity && (
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 50 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card className="bg-black/50 text-white backdrop-blur-md border-white/20">
                            <CardHeader>
                                <CardTitle className="text-xl font-headline text-primary-foreground">{`Stop ${currentStep + 1}/${allActivities.length}`}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-lg font-semibold">{currentActivity.description}</p>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
         </div>
         
         <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2 rounded-full bg-black/50 p-2 backdrop-blur-md border border-white/20">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => handleStepChange(currentStep - 1)}>
                <SkipBack/>
            </Button>
             <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 w-12 h-12" onClick={togglePlay}>
                {isPlaying ? <Pause/> : <Play/>}
            </Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => handleStepChange(currentStep + 1)}>
                <SkipForward/>
            </Button>
         </div>
         <Button variant="ghost" size="icon" className="absolute top-4 right-4 z-10 text-white hover:bg-white/20" onClick={() => onOpenChange(false)}>
            <X />
         </Button>
      </DialogContent>
    </Dialog>
  );
}
