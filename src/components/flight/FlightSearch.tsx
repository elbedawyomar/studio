'use client';

import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Search, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

interface FlightSearchProps {
  onSearch: (flightNumber: string, flightDate: Date) => Promise<void>;
  isLoading: boolean;
}

export const FlightSearch = ({ onSearch, isLoading }: FlightSearchProps) => {
  const [flightNumber, setFlightNumber] = useState("");
  const [date, setDate] = useState<Date>(new Date());

  const handleSearch = async () => {
    if (!flightNumber.trim() || !date) {
      return;
    }
    await onSearch(flightNumber.trim().toUpperCase(), date);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          type="text"
          placeholder="Enter flight number (e.g., SV101)"
          value={flightNumber}
          onChange={(e) => setFlightNumber(e.target.value)}
          onKeyPress={handleKeyPress}
          maxLength={10}
          disabled={isLoading}
          className="flex-1 h-12 text-base"
        />
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full sm:w-[280px] h-12 justify-start text-left font-normal",
                !date && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, "PPP") : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => setDate(d || new Date())}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <Button
          onClick={handleSearch}
          disabled={isLoading || !flightNumber.trim() || !date}
          size="lg"
          className="h-12 px-8"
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
