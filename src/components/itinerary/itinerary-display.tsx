'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Share2, BookOpenCheck, Hotel, Plane, ChevronDown, Sparkles, Map, Film } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import BookingModal from './booking-modal';
import CinematicTourModal from './cinematic-tour-modal';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';
import { ItineraryOption, DayPlan, CinematicTourResult } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import ItineraryMap from './itinerary-map';
import { getCinematicTour } from '@/lib/actions';
import { Loader2 } from 'lucide-react';

type ItineraryDisplayProps = {
  options: ItineraryOption[];
};

export default function ItineraryDisplay({ options }: ItineraryDisplayProps) {
  const [selectedOption, setSelectedOption] = useState(options[0]);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [cinematicTourData, setCinematicTourData] = useState<CinematicTourResult | null>(null);
  const [isTourLoading, setIsTourLoading] = useState(false);

  const { toast } = useToast();

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: 'Link Copied!',
      description: 'Itinerary link has been copied to your clipboard.',
    });
  };
  
  const handleSelectOption = (option: ItineraryOption) => {
    setSelectedOption(option);
  };

  const handleExplore = async () => {
    setIsTourLoading(true);
    setCinematicTourData(null);
    try {
      const result = await getCinematicTour(selectedOption);
      if (result.success && result.data) {
        setCinematicTourData(result.data);
        setIsTourOpen(true);
      } else {
        toast({
          variant: 'destructive',
          title: 'Exploration Failed',
          description: result.error || 'Could not generate the cinematic tour.',
        });
      }
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: e.message || 'An unexpected error occurred.',
      });
    }
    setIsTourLoading(false);
  };


  if (!selectedOption) {
    return <div>No itineraries to display.</div>;
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline text-3xl text-primary">We found {options.length} trips for you!</h2>
         <div className="flex gap-2">
            <Button variant="outline" onClick={handleShare}>
              <Share2 className="mr-2" /> Share
            </Button>
            <Button onClick={() => setIsBookingOpen(true)} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <BookOpenCheck className="mr-2" /> Book Now
            </Button>
          </div>
      </div>
       <div className="grid grid-cols-3 gap-4 mb-8">
        {options.map((option) => (
           <Card 
            key={option.id}
            onClick={() => handleSelectOption(option)}
            className={cn("cursor-pointer transition-all hover:shadow-xl", selectedOption.id === option.id ? "ring-2 ring-primary shadow-xl" : "shadow-md")}
           >
             <CardHeader>
               <CardTitle className="font-headline text-lg flex items-center justify-between">
                 {option.title}
                 <Sparkles className={cn("w-5 h-5 text-muted-foreground", selectedOption.id === option.id && "text-primary")}/>
               </CardTitle>
               <CardDescription className="text-xs">{option.description}</CardDescription>
             </CardHeader>
             <CardFooter>
                <div className="text-lg font-bold text-primary">${option.totalPrice.toLocaleString()}</div>
             </CardFooter>
           </Card>
        ))}
      </div>


      <Card className="overflow-hidden shadow-lg">
        <CardHeader className="bg-muted/50">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="font-headline text-3xl text-primary">{selectedOption.title}</CardTitle>
              <CardDescription>{selectedOption.description}</CardDescription>
            </div>
            <Button onClick={handleExplore} disabled={isTourLoading}>
                {isTourLoading ? (
                    <><Loader2 className="mr-2 animate-spin" />Generating...</>
                ) : (
                    <><Film className="mr-2" /> Explore Itinerary</>
                )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs defaultValue="itinerary" className="w-full">
            <TabsList className="grid w-full grid-cols-4 rounded-none">
              <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
              <TabsTrigger value="map"><Map className="mr-2"/>Map</TabsTrigger>
              <TabsTrigger value="hotels"><Hotel className="mr-2"/>Hotels</TabsTrigger>
              <TabsTrigger value="flights"><Plane className="mr-2"/>Flights</TabsTrigger>
            </TabsList>
            
            <TabsContent value="itinerary" className="p-6">
               <div className="space-y-8">
                {selectedOption.plan.map((dayPlan, index) => (
                  <div key={index} className="relative pl-10">
                    <div className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-base">
                      {index + 1}
                    </div>
                    {index < selectedOption.plan.length - 1 && <div className="absolute left-4 top-8 h-full w-px bg-border" />}
                    <h3 className="font-headline text-xl font-semibold -mt-1">{dayPlan.day}: {dayPlan.title}</h3>
                    <ul className="mt-2 list-none space-y-3 text-muted-foreground">
                        {dayPlan.activities.map((activity, actIndex) => (
                            <li key={actIndex} className="flex items-start gap-3">
                              <div className="mt-1.5 h-2 w-2 rounded-full bg-primary/50 shrink-0"/>
                              <span>{activity.description}</span>
                            </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="map" className="p-0 bg-background">
                <ItineraryMap dayPlans={selectedOption.plan} />
            </TabsContent>

            <TabsContent value="hotels" className="p-6 bg-background">
              <div className="space-y-4">
                {selectedOption.hotels.map((hotel, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="text-lg">{hotel.name}</CardTitle>
                       <Badge variant={hotel.rating > 4 ? "default" : "secondary"} className="w-fit">{hotel.rating} Stars</Badge>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{hotel.description}</p>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                       <div className="font-bold text-primary">${hotel.pricePerNight} <span className="text-sm font-normal text-muted-foreground">/ night</span></div>
                       <Button variant="outline" size="sm">Select Hotel</Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="flights" className="p-6 bg-background">
                <ul className="space-y-3">
                  {selectedOption.flights.map((item, index) => (
                    <li key={index} className="flex items-center justify-between gap-3 rounded-md p-2 border bg-card">
                      <div className='flex items-center gap-3'>
                        <Plane className="h-5 w-5 text-primary"/>
                        <div>
                          <p className="font-semibold">{item.airline}</p>
                          <p className="text-xs text-muted-foreground">{item.departure_airport_name} to {item.arrival_airport_name}</p>
                        </div>
                      </div>
                      <div className='text-right'>
                        <p className="font-bold text-primary">${item.price}</p>
                        <Link href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline">
                            View Deal
                        </Link>
                      </div>
                    </li>
                  ))}
                  {selectedOption.flights.length === 0 && <li className="text-muted-foreground text-center p-4">No flight recommendations found.</li>}
                </ul>
            </TabsContent>

          </Tabs>
        </CardContent>
         {selectedOption.precautions.length > 0 && (
            <>
                <Separator />
                <Collapsible className="p-6">
                    <CollapsibleTrigger className="flex w-full justify-between items-center text-left">
                        <h4 className="font-headline text-lg font-semibold">Weather Insights & Precautions</h4>
                        <ChevronDown className="h-5 w-5 transition-transform data-[state=open]:rotate-180" />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pt-4">
                        <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
                            {selectedOption.precautions.map((precaution, i) => <li key={i}>{precaution}</li>)}
                        </ul>
                    </CollapsibleContent>
                </Collapsible>
            </>
        )}
      </Card>

      <BookingModal 
        isOpen={isBookingOpen} 
        onOpenChange={setIsBookingOpen} 
        itinerary={selectedOption}
      />

      {cinematicTourData && (
          <CinematicTourModal
            isOpen={isTourOpen}
            onOpenChange={setIsTourOpen}
            tourData={cinematicTourData}
           />
      )}
    </>
  );
}
