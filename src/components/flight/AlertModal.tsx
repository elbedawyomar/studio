'use client';

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useUser, useDoc, useMemoFirebase } from "@/firebase";
import { doc, DocumentData } from "firebase/firestore";
import { useFirestore } from "@/firebase";

interface AlertModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AlertFormData) => Promise<void>;
}

export interface AlertFormData {
  userName: string;
  userEmail: string;
  hotelName: string;
  hotelEmail: string;
  bookingRef: string;
  checkInDate: string;
}

export const AlertModal = ({ open, onOpenChange, onSubmit }: AlertModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, "users", user.uid);
  }, [user, firestore])

  const { data: userProfile } = useDoc(userProfileRef);

  const [formData, setFormData] = useState<AlertFormData>({
    userName: "",
    userEmail: "",
    hotelName: "",
    hotelEmail: "",
    bookingRef: "",
    checkInDate: new Date(Date.now() + 86400000).toISOString().split("T")[0], // Tomorrow
  });

  useEffect(() => {
    if (userProfile) {
      setFormData(prev => ({
        ...prev,
        userName: (userProfile as any).name || "",
        userEmail: (userProfile as any).email || "",
        hotelName: (userProfile as any).hotelName || "",
        hotelEmail: (userProfile as any).hotelEmail || "",
      }));
    }
  }, [userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(formData);
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Send Protection Alert</DialogTitle>
          <DialogDescription>
            Notify your hotel about the flight disruption to protect your reservation.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="userName">Your Name *</Label>
              <Input
                id="userName"
                value={formData.userName}
                onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userEmail">Your Email *</Label>
              <Input
                id="userEmail"
                type="email"
                value={formData.userEmail}
                onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                placeholder="your.email@example.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hotelName">Hotel Name *</Label>
              <Input
                id="hotelName"
                value={formData.hotelName}
                onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
                placeholder="Enter hotel name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hotelEmail">Hotel Email *</Label>
              <Input
                id="hotelEmail"
                type="email"
                value={formData.hotelEmail}
                onChange={(e) => setFormData({ ...formData, hotelEmail: e.target.value })}
                placeholder="hotel@example.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bookingRef">Booking Reference *</Label>
              <Input
                id="bookingRef"
                value={formData.bookingRef}
                onChange={(e) => setFormData({ ...formData, bookingRef: e.target.value })}
                placeholder="Enter booking reference"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="checkInDate">Check-in Date *</Label>
              <Input
                id="checkInDate"
                type="date"
                value={formData.checkInDate}
                onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send Alert"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
