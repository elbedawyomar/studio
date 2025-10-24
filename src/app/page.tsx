import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Logo } from '@/components/icons/Logo';
import { KeyRound, UserPlus } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center">
        <Logo />
      </header>
      <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
        <div className="space-y-4 max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tighter text-balance">
            Experience Unmatched Luxury with <span className="text-primary">Hajiz</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Seamlessly manage your exclusive hotel reservations and details. Your journey into opulence starts here.
          </p>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg">
            <Link href="/login">
              <KeyRound className="mr-2" />
              Member Login
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/signup">
              <UserPlus className="mr-2" />
              Join Now
            </Link>
          </Button>
        </div>
      </main>
      <footer className="flex items-center justify-center p-6">
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Hajiz. All rights reserved.</p>
      </footer>
    </div>
  );
}
