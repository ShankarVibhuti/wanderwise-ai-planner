'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Wand2, Plus, Minus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const interestsList = [
  { id: 'heritage', label: 'Cultural Heritage' },
  { id: 'nightlife', label: 'Vibrant Nightlife' },
  { id: 'adventure', label: 'Outdoor Adventure' },
  { id: 'relaxation', label: 'Relaxation & Wellness' },
  { id: 'food', label: 'Culinary Experiences' },
  { id: 'stargazing', label: 'Stargazing' },
];

const formSchema = z.object({
  origin: z.string().min(2, {
    message: 'Origin must be at least 2 characters.',
  }),
  destinations: z.array(z.object({ value: z.string().min(2, "Destination must be at least 2 characters.")})).min(1, 'At least one destination is required.'),
  travelDates: z.object({
    from: z.date({ required_error: 'A start date is required.' }),
    to: z.date().optional(),
  }),
  budget: z.number().min(100).max(1000000),
  interests: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: 'You have to select at least one interest.',
  }),
  adults: z.number().min(1).max(10),
  children: z.number().min(0).max(10),
});

type ItineraryFormProps = {
  onSubmit: (values: z.infer<typeof formSchema>) => void;
  isLoading: boolean;
};

export default function ItineraryForm({ onSubmit, isLoading }: ItineraryFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      origin: 'Mumbai, India',
      destinations: [{ value: 'Goa, India' }],
      travelDates: {
        from: new Date(),
        to: new Date(new Date().setDate(new Date().getDate() + 7)),
      },
      budget: 80000,
      interests: ['heritage'],
      adults: 2,
      children: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "destinations"
  });

  const handleFormSubmit = (values: z.infer<typeof formSchema>) => {
    const destinationValues = values.destinations.map(d => d.value);
    onSubmit({ ...values, destinations: destinationValues as any });
  };


  return (
    <Card className="sticky top-24 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Plan Your Trip</CardTitle>
        <CardDescription>Tell us your preferences, and we'll craft the perfect journey.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
             <FormField
              control={form.control}
              name="origin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Origin</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Mumbai, India" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div>
              <FormLabel>Destinations</FormLabel>
              <div className="space-y-2 mt-2">
                {fields.map((field, index) => (
                  <FormField
                    control={form.control}
                    key={field.id}
                    name={`destinations.${index}.value`}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-2">
                          <FormControl>
                            <Input {...field} placeholder={`City ${index + 1}`} />
                          </FormControl>
                          <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                         <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => append({ value: "" })}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Destination
              </Button>
            </div>


            <FormField
              control={form.control}
              name="travelDates"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Travel Dates</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !field.value.from && 'text-muted-foreground'
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value.from ? (
                            field.value.to ? (
                              <>
                                {format(field.value.from, 'LLL dd, y')} -{' '}
                                {format(field.value.to, 'LLL dd, y')}
                              </>
                            ) : (
                              format(field.value.from, 'LLL dd, y')
                            )
                          ) : (
                            <span>Pick a date range</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                       <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={field.value.from}
                        selected={{ from: field.value.from, to: field.value.to }}
                        onSelect={field.onChange}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-2 gap-4">
               <FormField
                control={form.control}
                name="adults"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adults</FormLabel>
                    <div className="flex items-center gap-2">
                       <Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => field.onChange(Math.max(1, field.value - 1))}><Minus className="h-4 w-4" /></Button>
                       <Input className="w-12 text-center" {...field} readOnly />
                       <Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => field.onChange(Math.min(10, field.value + 1))}><Plus className="h-4 w-4" /></Button>
                    </div>
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="children"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Children</FormLabel>
                    <div className="flex items-center gap-2">
                       <Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => field.onChange(Math.max(0, field.value - 1))}><Minus className="h-4 w-4" /></Button>
                       <Input className="w-12 text-center" {...field} readOnly />
                       <Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => field.onChange(Math.min(10, field.value + 1))}><Plus className="h-4 w-4" /></Button>
                    </div>
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="budget"
              render={({ field: { value, onChange } }) => (
                <FormItem>
                  <FormLabel>Budget (INR per person)</FormLabel>
                  <FormControl>
                    <Slider
                      min={100}
                      max={1000000}
                      step={1000}
                      defaultValue={[value]}
                      onValueChange={(values) => onChange(values[0])}
                    />
                  </FormControl>
                  <FormDescription className="text-right font-medium text-primary">₹{value.toLocaleString('en-IN')}</FormDescription>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="interests"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel>Interests</FormLabel>
                    <FormDescription>
                      Select what you'd like to do.
                    </FormDescription>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {interestsList.map((item) => (
                    <FormField
                      key={item.id}
                      control={form.control}
                      name="interests"
                      render={({ field }) => {
                        return (
                          <FormItem
                            key={item.id}
                            className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-3 hover:bg-muted/50 transition-colors"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(item.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, item.id])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value) => value !== item.id
                                        )
                                      );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal text-sm cursor-pointer">
                              {item.label}
                            </FormLabel>
                          </FormItem>
                        );
                      }}
                    />
                  ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" size="lg" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Wand2 className="mr-2 h-4 w-4 animate-pulse" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Create My Itinerary
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
