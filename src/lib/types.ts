export type DayPlan = {
  day: string;
  title: string;
  activities: Activity[];
};

export type Activity = {
  description: string;
  location: {
    latitude: number;
    longitude: number;
  };
};

export type Hotel = {
  name: string;
  rating: number;
  pricePerNight: number;
  description: string;
};

export type Flight = {
  departure_airport_name: string;
  arrival_airport_name: string;
  price: number;
  airline: string;
  link: string;
};

export type ItineraryOption = {
  id: string;
  title: string;
  description:string;
  plan: DayPlan[];
  hotels: Hotel[];
  flights: Flight[];
  totalPrice: number;
  precautions: string[];
};

export type ItineraryResult = {
  itineraries: ItineraryOption[];
};

export type LandmarkInfo = {
    isLandmark: boolean;
    name: string;
    description: string;
    facts: string[];
}

export type ContextualRecommendation = {
  title: string;
  description: string;
  type: 'food' | 'activity' | 'navigation' | 'fact' | 'general';
}

export type ContextualRecommendationResult = {
  recommendations: ContextualRecommendation[];
}

export type TextToSpeechResult = {
    audioDataUri: string;
}

export type CinematicTourResult = {
  title: string;
  enhancedPlan: {
      day: string;
      title: string;
      activities: EnhancedActivity[];
  }[];
}

export type EnhancedActivity = {
  description: string;
  location: {
      latitude: number;
      longitude: number;
  };
  mapCamera: {
      tilt: number;
      heading: number;
      zoom: number;
  };
};
