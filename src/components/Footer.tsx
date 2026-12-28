import { SignupForm } from "@/components/SignupForm";
import { DISCLAIMER } from "@/lib/site";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer no-print">
      <div className="wrap footer-grid">
        <div>
          <p>{DISCLAIMER}</p>
          <p>
            <Link href="/tools/aar-builder">AAR builder</Link>
            {" · "}
            <Link href="/prompts">Prompts</Link>
            {" · "}
            <Link href="/submit">Submit a tool</Link>
            {" · "}
            <Link href="/sponsor">Sponsor</Link>
            {" · "}
            <Link href="/llms.txt">llms.txt</Link>
          </p>
        </div>
        <SignupForm id="footer" />
      </div>
    </footer>
  );
}
