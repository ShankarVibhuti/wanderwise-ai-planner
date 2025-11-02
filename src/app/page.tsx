'use client';

import { useState } from 'react';
import Header from '@/components/layout/header';
import ItineraryForm from '@/components/itinerary/itinerary-form';
import ItineraryDisplay from '@/components/itinerary/itinerary-display';
import Recommendations from '@/components/itinerary/recommendations';
import { getFullItinerary } from '@/lib/actions';
import type { ItineraryResult } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { Wind } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [itineraryData, setItineraryData] = useState<ItineraryResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = async (formData: any) => {
    setIsLoading(true);
    setItineraryData(null);
    setError(null);
    const result = await getFullItinerary(formData);
    if (result.success && result.data) {
      setItineraryData(result.data);
    } else {
      setError(result.error || 'An unexpected error occurred.');
    }
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto grid max-w-7xl gap-8 px-4 py-8 md:grid-cols-12">
          <div className="md:col-span-4 lg:col-span-4">
            <ItineraryForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>
          <div className="md:col-span-8 lg:col-span-8">
            {isLoading && <LoadingSkeleton />}
            {error && (
              <div className="flex h-full items-center justify-center rounded-lg border border-destructive/50 bg-card p-8 text-center text-destructive">
                <div>
                  <p className="font-bold">Oops! Something went wrong.</p>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            )}
            {!isLoading && !itineraryData && !error && <WelcomeMessage />}
            {itineraryData && (
              <div className="space-y-8">
                <ItineraryDisplay
                  itinerary={itineraryData.itinerary}
                  summary={itineraryData.summary}
                />
                <Recommendations recommendations={itineraryData.recommendations} />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

const LoadingSkeleton = () => (
  <div className="space-y-8">
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-3/4 rounded-md" />
        <Skeleton className="mt-2 h-4 w-1/2 rounded-md" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Skeleton className="h-6 w-1/3 rounded-md" />
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-5/6 rounded-md" />
        </div>
         <div className="space-y-2">
            <Skeleton className="h-6 w-1/3 rounded-md" />
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-5/6 rounded-md" />
        </div>
      </CardContent>
    </Card>
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-1/2 rounded-md" />
      </CardHeader>
      <CardContent>
        <div className="flex space-x-2">
            <Skeleton className="h-10 w-1/3 rounded-md" />
            <Skeleton className="h-10 w-1/3 rounded-md" />
            <Skeleton className="h-10 w-1/3 rounded-md" />
        </div>
        <Skeleton className="mt-4 h-24 w-full rounded-md" />
      </CardContent>
    </Card>
  </div>
);

const WelcomeMessage = () => (
  <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed bg-card/50 p-8 text-center shadow-inner">
     <div className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
       <Wind className="h-12 w-12" />
     </div>
    <h2 className="font-headline text-2xl font-bold tracking-tight text-primary">Welcome to WanderWise</h2>
    <p className="mt-2 text-muted-foreground">
      Your AI-powered travel companion.
      <br />
      Fill out the form to generate your personalized itinerary.
    </p>
    <div className="relative mt-6 h-64 w-full max-w-lg overflow-hidden rounded-lg">
       <Image
         src={PlaceHolderImages[0].imageUrl}
         alt={PlaceHolderImages[0].description}
         fill
         className="object-cover"
         data-ai-hint={PlaceHolderImages[0].imageHint}
       />
     </div>
  </div>
);
