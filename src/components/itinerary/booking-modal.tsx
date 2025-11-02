'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Separator } from '../ui/separator';
import { CreditCard, Calendar, Lock, CheckCircle } from 'lucide-react';
import type { ItineraryOption } from '@/lib/types';

type BookingModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  itinerary: ItineraryOption;
};

export default function BookingModal({ isOpen, onOpenChange, itinerary }: BookingModalProps) {
  const { toast } = useToast();

  const handleBooking = () => {
    onOpenChange(false);
    toast({
      title: "Booking Confirmed!",
      description: `Your trip "${itinerary.title}" is booked. Your tickets and vouchers are on their way to your email.`,
      variant: 'default',
    });
  };
  
  if (!itinerary) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Complete Your Booking</DialogTitle>
          <DialogDescription>
            Finalize your trip with our secure one-click booking.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="rounded-lg border bg-muted/50 p-4">
                <h4 className="font-semibold">{itinerary.title}</h4>
                <p className="text-sm text-muted-foreground">{itinerary.description}</p>
                <Separator className="my-2"/>
                <div className="flex justify-between font-bold text-lg">
                    <span>Total Price:</span>
                    <span>₹{itinerary.totalPrice.toLocaleString('en-IN')}</span>
                </div>
            </div>
          
            <div className="space-y-2">
                <Label htmlFor="card-number">Card Number</Label>
                <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                    <Input id="card-number" placeholder="0000 0000 0000 0000" className="pl-10" />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="expiry">Expiry Date</Label>
                     <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                        <Input id="expiry" placeholder="MM/YY" className="pl-10"/>
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="cvc">CVC</Label>
                     <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                        <Input id="cvc" placeholder="123" className="pl-10"/>
                    </div>
                </div>
            </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleBooking}
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            size="lg"
          >
            <CheckCircle className="mr-2"/>
            Confirm & Pay ₹{itinerary.totalPrice.toLocaleString('en-IN')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
