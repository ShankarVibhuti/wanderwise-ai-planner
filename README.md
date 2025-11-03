# WanderWise ✈️✨

**Your Personal AI Travel Agent**

WanderWise is an intelligent, AI-powered travel planner that automates the entire process of creating personalized and bookable trip itineraries. Built for the modern traveler, it transforms hours of stressful planning into a delightful, interactive experience in just a few seconds.

---

## 🚀 Key Features

-   **🤖 Agentic AI Itinerary Generation**: At its core, WanderWise uses a sophisticated AI agent that acts like a real travel expert, taking user preferences to craft complete, multi-city travel plans.
-   **⚖️ Multi-Option Itineraries**: Instantly generates three distinct trip options (**Budget**, **Mid-Range**, and **Luxury**) in a single request, empowering users with immediate choice.
-   **🛠️ Real-Time Data Integration (Tool Use)**: The AI agent uses tools to fetch live, real-world data:
    -   **✈️ Flight Search**: Checks for current flight availability and pricing.
    -   **☀️ Weather Forecast**: Retrieves real-time weather data to provide practical advice and precautions.
-   **🗺️ Cinematic 3D Tour**: A standout "3D Explore" feature uses an AI "virtual cinematographer" to create a stunning, animated fly-through of the itinerary on a photorealistic 3D map.
-   **📸 AR City Lens**: An augmented reality mode that uses your phone's camera to recognize real-world landmarks instantly.
-   **🗣️ Contextual AI Assistant**: A voice-enabled conversational assistant within the AR Lens that provides context-aware recommendations and answers user questions on the spot.
-   **✅ One-Click Booking**: A seamless, integrated booking flow to finalize and "book" the chosen itinerary.

---

## 🛠️ Technology Stack

-   **Frontend**: [Next.js](https://nextjs.org/) (with App Router), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
-   **Generative AI**: [Google AI](https://ai.google/) with [Genkit](https://firebase.google.com/docs/genkit), leveraging Gemini models for agentic workflows, function calling, text-to-speech, and vision.
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/) with [ShadCN/UI](https://ui.shadcn.com/) for beautiful, pre-built components.
-   **Mapping**: [Google Maps Platform](https://developers.google.com/maps) for 2D maps and 3D cinematic tours.
-   **Animation**: [Framer Motion](https://www.framer.com/motion/) for smooth UI animations.

---

## ⚙️ Getting Started

To run this project locally, you will need to have Node.js and npm installed.

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/ShankarVibhuti/wanderwise-ai-planner.git
    cd wanderwise
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root of the project and add your API keys:
    ```
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY"
    SERPER_API_KEY="YOUR_SERPER_API_KEY"
    OPENWEATHER_API_KEY="YOUR_OPENWEATHER_API_KEY"
    GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

Open [http://localhost:9002](http://localhost:9002) in your browser to see the application.
