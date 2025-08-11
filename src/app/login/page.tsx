import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">
        Welcome to the Caution Dashboard
      </h1>
      <Button asChild size="lg">
        <Link href="/dashboard">Click to login</Link>
      </Button>
    </div>
  );
}


