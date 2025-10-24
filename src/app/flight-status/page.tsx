'use client';

import { useState, useCallback } from "react";
import { FlightSearch } from "@/components/flight/FlightSearch";
import { FlightInfo } from "@/components/flight/FlightInfo";
import { AlertModal, AlertFormData } from "@/components/flight/AlertModal";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Plane, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUser, useDoc, useMemoFirebase, useFirestore } from "@/firebase";
import { useRouter } from "next/navigation";
import { doc } from "firebase/firestore";
import { sendDisruptionEmail } from "@/ai/flows/send-disruption-email";

const API_KEY = "4e650ef93dabffc52b6ce1c1dbd0d80f";
const API_BASE_URL = "https://api.aviationstack.com/v1";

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

const FlightStatusPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [flightData, setFlightData] = useState<FlightData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, "users", user.uid);
  }, [user, firestore])

  const { data: userProfile } = useDoc(userProfileRef);

  if (!isUserLoading && !user) {
    router.push('/login');
    return null; 
  }

  const triggerAutoEmail = useCallback(async (flight: FlightData, profile: any, bookingRef: string) => {
    if (!profile) return;
    
    toast({
      title: "Flight Disrupted",
      description: "Automatically sending a no-show protection email to your hotel.",
    });

    try {
      const result = await sendDisruptionEmail({
        flightData: flight,
        userName: profile.name,
        userEmail: profile.email,
        hotelName: profile.hotelName,
        hotelEmail: profile.hotelEmail,
        bookingRef: bookingRef, // A booking ref is required for the email.
      });

      if (result.success) {
        toast({
          title: "Protection Email Sent!",
          description: `Your hotel (${profile.hotelName}) has been notified.`,
        });
      } else {
        throw new Error(result.message);
      }
    } catch (e: any) {
      console.error("Failed to send disruption email:", e);
      toast({
        variant: "destructive",
        title: "Email Failed",
        description: "Could not automatically send the protection email. Please contact your hotel directly.",
      });
    }
  }, [toast]);


  const handleSearch = async (flightNumber: string) => {
    setIsLoading(true);
    setError(null);
    setFlightData(null);
    
    try {
      const flightIata = flightNumber.toUpperCase();
      let response = await fetch(
        `${API_BASE_URL}/flights?access_key=${API_KEY}&flight_iata=${flightIata}`
      );
      let data = await response.json();

      if (!response.ok) {
        // Handle non-200 responses, including subscription errors
        if (data.error && data.error.code === 'missing_access_key' || data.error.code === 'invalid_access_key') {
             throw new Error("Invalid API Key. Please check your key in the settings.");
        }
        if (data.error && data.error.code === 'https_access_restricted') {
             throw new Error("HTTPS access is not available on your plan. Please upgrade your subscription.");
        }
        if (data.error && data.error.code?.includes('_not_supported')) {
            throw new Error("Your current subscription plan does not support this API function.");
        }
        throw new Error(data.error?.message || "An unknown API error occurred.");
      }

      if (!data.data || data.data.length === 0) {
        const match = flightNumber.match(/^([A-Z0-9]{2,3})(\d+)$/i);
        if (match) {
          const [, airlineCode, flightNum] = match;
          response = await fetch(
            `${API_BASE_URL}/flights?access_key=${API_KEY}&airline_iata=${airlineCode.toUpperCase()}&flight_number=${flightNum}`
          );
          data = await response.json();
        }
      }

      if (!data.data || data.data.length === 0) {
        throw new Error(
          `Flight ${flightNumber} not found. This could mean:\n• The flight is not active today.\n• The flight number is incorrect.\n• Your plan does not support historical data.`
        );
      }
      
      const foundFlight = data.data[0];
      setFlightData(foundFlight);
      toast({
        title: "Flight Found!",
        description: `Found ${foundFlight.airline?.name || "flight"} ${flightNumber}`,
      });

      // Automatically send email if delayed or cancelled
      if ((foundFlight.flight_status === 'delayed' || foundFlight.flight_status === 'cancelled') && userProfile) {
        setShowAlertModal(true);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch flight data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendAlert = async (formData: AlertFormData) => {
     if (!flightData || !userProfile) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Cannot send alert without flight and user data.",
      });
      return;
    }
    await triggerAutoEmail(flightData, userProfile, formData.bookingRef);
  };

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <div className="bg-card border rounded-2xl shadow-sm p-8 mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Plane className="h-12 w-12 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">Flight Status</h1>
          </div>
          <p className="text-lg md:text-xl text-muted-foreground">
            Enter a flight number to track its status in real-time.
          </p>
        </div>

        <div className="bg-card border rounded-2xl shadow-sm p-6 md:p-10 space-y-6">
          <FlightSearch onSearch={handleSearch} isLoading={isLoading} />

          {error && (
            <Alert variant="destructive" className="animate-in fade-in-50 slide-in-from-top-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="whitespace-pre-line">{error}</AlertDescription>
            </Alert>
          )}

          {flightData && (
            <FlightInfo flightData={flightData} onSendAlert={() => setShowAlertModal(true)} />
          )}
        </div>

        {showAlertModal && <AlertModal
          open={showAlertModal}
          onOpenChange={setShowAlertModal}
          onSubmit={handleSendAlert}
        />}
      </div>
    </div>
  );
};

export default FlightStatusPage;
