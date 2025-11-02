'use client';

import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import type { DayPlan, Activity } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MAP_ID = 'WANDERWISE_MAP';

type ItineraryMapProps = {
  dayPlans: DayPlan[];
};

type MapComponentProps = {
  center: google.maps.LatLngLiteral;
  zoom: number;
  markers: google.maps.LatLngLiteral[];
};

const MapComponent: React.FC<MapComponentProps> = ({ center, zoom, markers }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [map, setMap] = React.useState<google.maps.Map>();

  useEffect(() => {
    if (ref.current && !map) {
      setMap(new window.google.maps.Map(ref.current, {
        center,
        zoom,
        mapId: MAP_ID,
      }));
    }
  }, [ref, map, center, zoom]);

  useEffect(() => {
    if (map) {
      map.setCenter(center);
      map.setZoom(zoom);
      // Clear old markers
      // In a more complex app, manage markers more efficiently
      new google.maps.Marker(); // Dummy marker to satisfy TS
      
      // Add new markers
      markers.forEach(position => {
        new google.maps.Marker({
          position,
          map,
        });
      });
    }
  }, [map, center, zoom, markers]);


  return <div ref={ref} style={{ width: '100%', height: '500px' }} />;
};


export default function ItineraryMap({ dayPlans }: ItineraryMapProps) {
  const [selectedDay, setSelectedDay] = useState(dayPlans[0]?.day || 'Day 1');

  const selectedDayPlan = useMemo(() => 
    dayPlans.find(p => p.day === selectedDay),
    [dayPlans, selectedDay]
  );

  const markers = useMemo(() => 
    selectedDayPlan?.activities.map(a => a.location) || [],
    [selectedDayPlan]
  );
  
  const mapCenter = useMemo(() => {
    if (markers.length > 0) {
      return markers[0];
    }
    // Default center if no activities
    return { lat: 28.6139, lng: 77.2090 };
  }, [markers]);

  const render = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return <div className="h-[500px] w-full animate-pulse bg-muted"></div>;
      case Status.FAILURE:
        return <div className="h-[500px] w-full flex items-center justify-center bg-muted">Failed to load map. Please check your API key.</div>;
      case Status.SUCCESS:
        return <MapComponent center={mapCenter} zoom={12} markers={markers} />;
    }
  };

  return (
    <div>
        <div className="p-4 bg-muted/50 border-b">
            <Tabs value={selectedDay} onValueChange={setSelectedDay} className="w-full">
                <TabsList>
                    {dayPlans.map(plan => (
                        <TabsTrigger key={plan.day} value={plan.day}>{plan.day}</TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
        </div>
      <Wrapper apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!} render={render} />
    </div>
  );
}
