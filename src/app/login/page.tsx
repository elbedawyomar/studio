import AuthLayout from "@/components/layouts/AuthLayout";
import { LoginForm } from "@/components/forms/LoginForm";
import Link from 'next/link';

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back"
      description="Enter your credentials to access your account."
    >
      <LoginForm />
      <div className="mt-4 text-center text-sm">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="underline font-medium text-primary hover:text-primary/90">
          Sign up
        </Link>
      </div>
    </AuthLayout>
  );
}
