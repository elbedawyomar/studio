import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Logo } from '@/components/icons/Logo';

export default function AuthLayout({ children, title, description }: { children: React.ReactNode, title: string, description: string }) {
  const authImage = PlaceHolderImages.find(p => p.id === 'auth-background');

  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-[400px] gap-6">
            <div className="grid gap-2 text-center">
                <Logo className="mx-auto" />
                <h1 className="text-3xl font-bold font-headline mt-4">{title}</h1>
                <p className="text-balance text-muted-foreground">
                    {description}
                </p>
            </div>
            {children}
        </div>
      </div>
      <div className="hidden bg-muted lg:block relative">
        {authImage && (
            <Image
                src={authImage.imageUrl}
                alt={authImage.description}
                data-ai-hint={authImage.imageHint}
                fill
                className="object-cover dark:brightness-[0.3] dark:grayscale"
            />
        )}
      </div>
    </div>
  );
}
