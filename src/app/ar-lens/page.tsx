'use client';
import { useState, useRef, useEffect } from 'react';
import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Camera, ScanLine, Sparkles, Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { recognizeLandmark } from '@/lib/actions';
import type { LandmarkInfo } from '@/lib/types';

export default function ArLensPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [landmarkInfo, setLandmarkInfo] = useState<LandmarkInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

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

    // Cleanup function to stop video stream
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [toast]);

  const handleScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsLoading(true);
    setLandmarkInfo(null);
    setError(null);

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
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto max-w-4xl gap-8 px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="font-headline text-4xl font-bold text-primary">AR City Lens</h1>
            <p className="text-muted-foreground mt-2">Point your camera at a landmark to learn more about it.</p>
          </div>
          
          <Card className="overflow-hidden">
             <CardContent className="p-4 bg-muted/20">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
                  <video ref={videoRef} className="h-full w-full object-cover" autoPlay playsInline muted />
                   {hasCameraPermission === false && (
                     <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white">
                        <Camera className="h-16 w-16 text-muted-foreground mb-4" />
                        <h3 className="font-bold text-lg">Camera Access Required</h3>
                        <p className="text-sm text-muted-foreground max-w-sm text-center mt-1">{error || "Please allow camera access in your browser to use this feature."}</p>
                     </div>
                   )}
                </div>
             </CardContent>
             <div className="p-4 border-t flex justify-center">
                 <Button onClick={handleScan} disabled={isLoading || hasCameraPermission !== true} size="lg">
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Scanning...
                        </>
                    ) : (
                        <>
                            <ScanLine className="mr-2 h-5 w-5" />
                            Scan Landmark
                        </>
                    )}
                </Button>
             </div>
          </Card>
          
          <canvas ref={canvasRef} className="hidden"></canvas>

          <div className="mt-8">
              {isLoading && (
                  <Card className="animate-pulse">
                      <CardHeader><div className="h-8 w-3/4 rounded-md bg-muted"></div></CardHeader>
                      <CardContent className="space-y-4">
                          <div className="h-4 w-full rounded-md bg-muted"></div>
                          <div className="h-4 w-5/6 rounded-md bg-muted"></div>
                          <div className="h-4 w-3/4 rounded-md bg-muted"></div>
                      </CardContent>
                  </Card>
              )}
              {error && !isLoading && (
                  <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Scan Failed</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                  </Alert>
              )}
              {landmarkInfo && !isLoading && (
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

        </div>
      </main>
    </div>
  );
}
