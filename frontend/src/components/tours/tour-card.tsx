import { Link } from "react-router-dom";
import { ArrowRight, MapPinned, Star } from "lucide-react";

import { TourResponse } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface TourCardProps {
  tour: TourResponse;
}

export function TourCard({ tour }: TourCardProps) {
  const coverImage = tour.imageUrls[0];

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      {coverImage ? (
        <div className="relative h-40 w-full bg-slate-100">
          <img src={coverImage} alt={tour.title} className="h-full w-full object-cover" loading="lazy" />
          {tour.featured && (
            <Badge className="absolute left-4 top-4 bg-white/90 text-slate-900 shadow">Featured</Badge>
          )}
        </div>
      ) : (
        tour.featured && <Badge className="m-4 self-start bg-primary/10 text-primary">Featured</Badge>
      )}
      <CardHeader>
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          <MapPinned className="h-4 w-4" />
          {tour.destination}
        </div>
        <CardTitle className="line-clamp-1 text-xl">{tour.title}</CardTitle>
        <CardDescription className="line-clamp-2 text-sm">{tour.summary}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-amber-500">
          <Star className="h-4 w-4" />
          Premium rating
        </div>
        <span className="text-base font-semibold">${tour.basePrice.toLocaleString()}</span>
      </CardContent>
      <CardFooter className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{tour.durationDays} days</span>
        <Button asChild variant="ghost" className="gap-2 text-primary">
          <Link to={`/tours/${tour.id}`}>
            View details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
