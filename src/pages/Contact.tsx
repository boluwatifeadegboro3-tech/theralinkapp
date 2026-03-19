import { Link } from "react-router-dom";
import { Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TheralinkLogo } from "@/components/TheralinkLogo";

export default function Contact() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md text-center space-y-6">
        <TheralinkLogo size="lg" className="mx-auto" />

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Get in touch</h1>
          <p className="text-muted-foreground">
            Have a question or want to learn more? Reach out to our team.
          </p>
        </div>

        <Button asChild size="lg" className="w-full gap-2">
          <a href="mailto:info@theralinkapp.me">
            <Mail className="h-5 w-5" />
            Send us an email
          </a>
        </Button>

        <p className="text-sm text-muted-foreground">
          info@theralinkapp.me
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      </div>
    </div>
  );
}
