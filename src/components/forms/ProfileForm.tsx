"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { doc } from "firebase/firestore";
import { useUser, useAuth, updateDocumentNonBlocking, useFirestore } from "@/firebase";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ProfileSchema } from "@/lib/schemas";
import { Loader2, Save } from "lucide-react";


export interface UserProfile {
    name: string;
    email: string;
    hotelName: string;
    hotelEmail: string;
}

interface ProfileFormProps {
  userProfile: UserProfile;
}

export function ProfileForm({ userProfile }: ProfileFormProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof ProfileSchema>>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      name: userProfile.name || "",
      hotelName: userProfile.hotelName || "",
      hotelEmail: userProfile.hotelEmail || "",
    },
  });

  async function onSubmit(values: z.infer<typeof ProfileSchema>) {
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to update your profile.",
        variant: "destructive",
      });
      return;
    }
    
    if (!firestore) {
        toast({
            title: "Database Error",
            description: "Could not connect to the database.",
            variant: "destructive",
        });
        return;
    }

    try {
      const userDocRef = doc(firestore, "users", user.uid);
      updateDocumentNonBlocking(userDocRef, {
        name: values.name,
        hotelName: values.hotelName,
        hotelEmail: values.hotelEmail,
      });
      toast({
        title: "Profile Updated",
        description: "Your details have been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Could not save your changes. Please try again.",
        variant: "destructive",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormItem>
            <FormLabel>Account Email</FormLabel>
            <FormControl>
            <Input value={userProfile.email} disabled />
            </FormControl>
            <p className="text-sm text-muted-foreground">Your account email cannot be changed.</p>
        </FormItem>

        <FormField
          control={form.control}
          name="hotelName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hotel Name</FormLabel>
              <FormControl>
                <Input placeholder="The Grand Hotel" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="hotelEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hotel Contact Email</FormLabel>
              <FormControl>
                <Input placeholder="contact@grandhotel.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Save className="mr-2 h-4 w-4" />
                )}
                Save Changes
            </Button>
        </div>
      </form>
    </Form>
  );
}
