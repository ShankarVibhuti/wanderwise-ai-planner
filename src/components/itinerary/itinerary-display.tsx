'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Share2, BookOpenCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import BookingModal from './booking-modal';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';

type ItineraryDisplayProps = {
  itinerary: string;
  summary: string;
};

interface DayPlan {
  day: string;
  title: string;
  activities: string[];
}

function parseItinerary(itineraryText: string): DayPlan[] {
  if (!itineraryText) return [];
  const dayPlans: DayPlan[] = [];

  const daySplits = itineraryText.split(/(?=Day\s\d+:)/g);

  if (daySplits.length <= 1 && !itineraryText.startsWith('Day 1:')) {
     return [{ day: 'Overview', title: 'Your Trip Plan', activities: itineraryText.split('\n').filter(Boolean) }];
  }

  for (const dayBlock of daySplits) {
    if (dayBlock.trim() === '') continue;

    const lines = dayBlock.trim().split('\n');
    const titleLine = lines.shift() || '';
    const titleMatch = titleLine.match(/Day\s(\d+):\s*(.*)/);

    if (!titleMatch) continue;

    const day = `Day ${titleMatch[1]}`;
    const title = titleMatch[2];

    const activities = lines
      .map(line => line.replace(/^-/, '').trim())
      .filter(line => line.length > 0);
    
    dayPlans.push({ day, title, activities });
  }

  return dayPlans.length > 0 ? dayPlans : [{ day: 'Overview', title: 'Trip Plan', activities: itineraryText.split('\n').filter(Boolean) }];
}


export default function ItineraryDisplay({ itinerary, summary }: ItineraryDisplayProps) {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const { toast } = useToast();
  const parsedItinerary = parseItinerary(itinerary);
  
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Link Copied!",
      description: "Itinerary link has been copied to your clipboard.",
    });
  };

  return (
    <>
      <Card className="overflow-hidden shadow-lg">
        <CardHeader className="bg-muted/50">
          <CardTitle className="font-headline text-3xl text-primary">Your Personalized Itinerary</CardTitle>
          <CardDescription>{summary}</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-8">
            {parsedItinerary.map((dayPlan, index) => (
              <div key={index} className="relative pl-10">
                <div className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-base">
                  {index + 1}
                </div>
                {index < parsedItinerary.length -1 && <div className="absolute left-4 top-8 h-full w-px bg-border" />}
                <h3 className="font-headline text-xl font-semibold -mt-1">{dayPlan.day}: {dayPlan.title}</h3>
                <ul className="mt-2 list-none space-y-3 text-muted-foreground">
                    {dayPlan.activities.map((activity, actIndex) => (
                        <li key={actIndex} className="flex items-start gap-3">
                          <div className="mt-1.5 h-2 w-2 rounded-full bg-primary/50 shrink-0"/>
                          <span>{activity}</span>
                        </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
        <Separator />
        <CardFooter className="flex-col items-start gap-4 bg-muted/50 p-6 sm:flex-row sm:justify-between sm:items-center">
            <div className="flex items-center gap-2">
                <Badge variant="secondary">Cost breakdown available at booking</Badge>
            </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleShare}>
              <Share2 className="mr-2" /> Share
            </Button>
            <Button onClick={() => setIsBookingOpen(true)} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <BookOpenCheck className="mr-2" /> Book Now
            </Button>
          </div>
        </CardFooter>
      </Card>
      <BookingModal isOpen={isBookingOpen} onOpenChange={setIsBookingOpen} />
    </>
  );
}
