import AuthLayout from "@/components/layouts/AuthLayout";
import { SignUpForm } from "@/components/forms/SignUpForm";
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <AuthLayout
      title="Create an Account"
      description="Enter your details below to create your Hajiz account."
    >
      <SignUpForm />
       <div className="mt-4 text-center text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline font-medium text-primary hover:text-primary/90">
          Log in
        </Link>
      </div>
    </AuthLayout>
  );
}
