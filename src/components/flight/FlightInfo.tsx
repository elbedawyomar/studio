'use client';

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Plane, Clock, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlightData {
  flight_status: string;
  airline?: {
    name: string;
    iata: string;
  };
  flight?: {
    iata: string;
  };
  departure?: {
    airport: string;
    iata: string;
    scheduled: string;
    estimated?: string;
    delay?: number;
  };
  arrival?: {
    airport: string;
    iata: string;
  };
}

interface FlightInfoProps {
  flightData: FlightData;
  onSendAlert: () => void;
}

const getStatusInfo = (flightStatus: string, delay?: number) => {
    switch (flightStatus) {
        case 'cancelled':
            return { text: 'CANCELLED', variant: 'destructive' as const, showAlert: true };
        case 'delayed':
            return { text: `DELAYED ${delay ? `(${delay} min)` : ''}`.trim(), variant: 'destructive' as const, showAlert: true };
        case 'scheduled':
             if (delay && delay > 0) {
                return { text: `DELAYED (${delay} min)`, variant: 'destructive' as const, showAlert: true };
             }
             return { text: 'ON TIME', variant: 'secondary' as const, showAlert: false };
        case 'active':
             return { text: 'ACTIVE', variant: 'secondary' as const, showAlert: false };
        case 'landed':
            return { text: 'LANDED', variant: 'default' as const, showAlert: false };
        default:
            return { text: flightStatus.toUpperCase(), variant: 'default' as const, showAlert: false };
    }
}


export const FlightInfo = ({ flightData, onSendAlert }: FlightInfoProps) => {
  
  const statusInfo = getStatusInfo(flightData.flight_status, flightData.departure?.delay);
  const scheduled = new Date(flightData.departure?.scheduled || "");
  const estimated = new Date(
    flightData.departure?.estimated || flightData.departure?.scheduled || ""
  );

  return (
    <div className="space-y-6 animate-in fade-in-50 slide-in-from-bottom-4">
      <div className="flex justify-center">
        <Badge
          variant={statusInfo.variant}
          className={cn("text-base py-2 px-6 font-bold")}
        >
          {statusInfo.text}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Plane className="h-4 w-4" />
            <span className="font-medium">Flight</span>
          </div>
          <div className="text-lg font-bold">
            {flightData.airline?.iata || ""}
            {flightData.flight?.iata || ""}
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Plane className="h-4 w-4" />
            <span className="font-medium">Airline</span>
          </div>
          <div className="text-lg font-bold">{flightData.airline?.name || "Unknown"}</div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <MapPin className="h-4 w-4" />
            <span className="font-medium">Departure</span>
          </div>
          <div className="text-lg font-bold">
            {flightData.departure?.airport} ({flightData.departure?.iata})
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <MapPin className="h-4 w-4" />
            <span className="font-medium">Arrival</span>
          </div>
          <div className="text-lg font-bold">
            {flightData.arrival?.airport} ({flightData.arrival?.iata})
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Clock className="h-4 w-4" />
            <span className="font-medium">Scheduled</span>
          </div>
          <div className="text-base font-semibold">{scheduled.toLocaleString()}</div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Clock className="h-4 w-4" />
            <span className="font-medium">Estimated</span>
          </div>
          <div className="text-base font-semibold">{estimated.toLocaleString()}</div>
        </Card>
      </div>

      {statusInfo.showAlert && (
        <Button
          onClick={onSendAlert}
          variant="destructive"
          size="lg"
          className="w-full animate-in fade-in-50 slide-in-from-bottom-2"
        >
          <Shield className="mr-2 h-5 w-5" />
          Send No-Show Protection Alert
        </Button>
      )}
    </div>
  );
};
