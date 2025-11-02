'use client';
import { useState, useRef, useEffect } from 'react';
import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Camera, ScanLine, Sparkles, Loader2, AlertTriangle, Send, MessageSquare, Mic } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { recognizeLandmark, getContextualRecommendation } from '@/lib/actions';
import type { LandmarkInfo, ContextualRecommendation } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

type ChatMessage = {
  sender: 'user' | 'ai';
  text: string;
  recommendations?: ContextualRecommendation[];
}

export default function ArLensPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [landmarkInfo, setLandmarkInfo] = useState<LandmarkInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  
  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Camera API is not supported in this browser.');
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error('Error accessing camera:', err);
        setHasCameraPermission(false);
        setError('Camera access denied. Please enable camera permissions in your browser settings.');
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions to use the AR City Lens.',
        });
      }
    };

    getCameraPermission();

    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [toast]);

  const handleScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsScanning(true);
    setLandmarkInfo(null);
    setError(null);
    setChatMessages([]);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if(context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const photoDataUri = canvas.toDataURL('image/jpeg');
        
        try {
            const result = await recognizeLandmark(photoDataUri);
            if (result.success && result.data) {
                if(result.data.isLandmark) {
                    setLandmarkInfo(result.data);
                } else {
                    setError("No landmark recognized. Please try pointing at a different subject.");
                }
            } else {
                setError(result.error || 'Failed to analyze image.');
            }
        } catch (e: any) {
            setError(e.message || 'An unexpected error occurred.');
            console.error(e);
        }
    }
    setIsScanning(false);
  };
  
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!chatInput.trim() || isThinking) return;

    const newMessages: ChatMessage[] = [...chatMessages, { sender: 'user', text: chatInput }];
    setChatMessages(newMessages);
    setChatInput('');
    setIsThinking(true);

    try {
        const context = landmarkInfo ? JSON.stringify(landmarkInfo) : "No landmark context.";
        const result = await getContextualRecommendation(chatInput, context);
        if(result.success && result.data) {
            setChatMessages([...newMessages, {sender: 'ai', text: '', recommendations: result.data.recommendations}]);
        } else {
             setChatMessages([...newMessages, {sender: 'ai', text: result.error || 'Sorry, I had trouble with that.'}]);
        }
    } catch(e: any) {
        setChatMessages([...newMessages, {sender: 'ai', text: e.message || 'An unexpected error occurred.'}]);
    }
    setIsThinking(false);
  }
  
  const handleVoiceAssistant = () => {
      toast({
          title: "Coming Soon!",
          description: "The live voice assistant feature is currently under development."
      });
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-2 gap-8 px-4 py-8">
          
          {/* Left Column: Camera and Landmark Info */}
          <div className="space-y-8">
            <div className="text-center md:text-left">
                <h1 className="font-headline text-4xl font-bold text-primary">AR City Lens</h1>
                <p className="text-muted-foreground mt-2">Point, scan, and chat to discover the world around you.</p>
            </div>
            <Card className="overflow-hidden">
                <CardContent className="p-4 bg-muted/20">
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
                    <video ref={videoRef} className="h-full w-full object-cover" autoPlay playsInline muted />
                    {hasCameraPermission === false && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white p-4">
                            <Camera className="h-16 w-16 text-muted-foreground mb-4" />
                            <h3 className="font-bold text-lg">Camera Access Required</h3>
                            <p className="text-sm text-muted-foreground max-w-sm text-center mt-1">{error || "Please allow camera access in your browser to use this feature."}</p>
                        </div>
                    )}
                    </div>
                </CardContent>
                <div className="p-4 border-t flex justify-center items-center gap-4">
                    <Button onClick={handleScan} disabled={isScanning || hasCameraPermission !== true} size="lg">
                        {isScanning ? (
                            <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Scanning...</>
                        ) : (
                            <><ScanLine className="mr-2 h-5 w-5" /> Scan Landmark</>
                        )}
                    </Button>
                    <Button onClick={handleVoiceAssistant} variant="outline" size="lg">
                        <Mic className="mr-2 h-5 w-5"/> Voice Assistant
                    </Button>
                </div>
            </Card>
            <canvas ref={canvasRef} className="hidden"></canvas>
            
            {isScanning && (
              <Card className="animate-pulse">
                  <CardHeader><div className="h-8 w-3/4 rounded-md bg-muted"></div></CardHeader>
                  <CardContent className="space-y-4">
                      <div className="h-4 w-full rounded-md bg-muted"></div>
                      <div className="h-4 w-5/6 rounded-md bg-muted"></div>
                  </CardContent>
              </Card>
            )}
            {error && !isScanning && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Scan Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
             {landmarkInfo && !isScanning && (
                  <Card className="animate-in fade-in-50">
                      <CardHeader>
                          <CardTitle className="flex items-center gap-2 font-headline text-2xl">
                            <Sparkles className="text-primary"/>
                            {landmarkInfo.name}
                          </CardTitle>
                      </CardHeader>
                      <CardContent>
                          <p className="text-muted-foreground">{landmarkInfo.description}</p>
                          <div className="mt-4 prose prose-sm max-w-none text-card-foreground">
                            <h4 className="font-semibold">Interesting Facts:</h4>
                            <ul>
                                {landmarkInfo.facts.map((fact, index) => <li key={index}>{fact}</li>)}
                            </ul>
                          </div>
                      </CardContent>
                  </Card>
              )}
          </div>
          
          {/* Right Column: Chat Assistant */}
          <div className="flex flex-col">
              <Card className="flex-1 flex flex-col">
                <CardHeader className="border-b">
                    <CardTitle className="flex items-center gap-2 font-headline text-xl">
                        <MessageSquare className="text-primary"/>
                        Your Travel Assistant
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 p-0 flex flex-col">
                    <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                            {chatMessages.length === 0 && (
                                <div className="text-center text-muted-foreground p-8">
                                    <p>Scan a landmark and ask me anything about it!</p>
                                    <p className="text-xs mt-2">e.g., "What's the best spot to take a photo?" or "Any good cafes nearby?"</p>
                                </div>
                            )}
                            {chatMessages.map((msg, index) => (
                                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`rounded-lg px-4 py-2 max-w-sm ${msg.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                        {msg.text && <p>{msg.text}</p>}
                                        {msg.recommendations && (
                                            <div className="space-y-2">
                                                {msg.recommendations.map((rec, i) => (
                                                    <div key={i} className="p-3 rounded-md bg-background shadow-sm">
                                                        <p className="font-semibold">{rec.title}</p>
                                                        <p className="text-sm text-muted-foreground">{rec.description}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {isThinking && (
                                <div className="flex justify-start">
                                    <div className="rounded-lg px-4 py-2 bg-muted flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin"/>
                                        <span>Thinking...</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                    <div className="border-t p-4 bg-muted/50">
                        <form onSubmit={handleChatSubmit} className="flex gap-2">
                            <Input 
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder={landmarkInfo ? `Ask about ${landmarkInfo.name}...` : 'Ask me anything...'}
                                disabled={isThinking}
                            />
                            <Button type="submit" disabled={isThinking || !chatInput.trim()}>
                                <Send/>
                            </Button>
                        </form>
                    </div>
                </CardContent>
              </Card>
          </div>

        </div>
      </main>
    </div>
  );
}
