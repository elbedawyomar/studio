'use client';

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2 } from "lucide-react";

interface FlightSearchProps {
  onSearch: (flightNumber: string) => Promise<void>;
  isLoading: boolean;
}

export const FlightSearch = ({ onSearch, isLoading }: FlightSearchProps) => {
  const [flightNumber, setFlightNumber] = useState("");

  const handleSearch = async () => {
    if (!flightNumber.trim()) {
      return;
    }
    await onSearch(flightNumber.trim().toUpperCase());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Input
          type="text"
          placeholder="Enter flight number (e.g., SV101, EK203)"
          value={flightNumber}
          onChange={(e) => setFlightNumber(e.target.value)}
          onKeyPress={handleKeyPress}
          maxLength={10}
          disabled={isLoading}
          className="flex-1 h-12 text-base"
        />
        <Button
          onClick={handleSearch}
          disabled={isLoading || !flightNumber.trim()}
          size="lg"
          className="px-8"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Check Status
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
