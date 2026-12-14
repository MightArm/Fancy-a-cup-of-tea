import {Header} from '@/components/layout/Header';
import {Footer} from '@/components/layout/Footer';
import {Hero} from '@/components/sections/Hero';
import {Books} from '@/components/sections/Books';
import {About} from '@/components/sections/About';
import {Donation} from '@/components/sections/Donation';
import {SupporterMessages} from '@/components/sections/SupporterMessages';
import {Contact} from '@/components/sections/Contact';
import {DemoCheckout} from '@/pages/DemoCheckout';
import {PaymentResult} from '@/pages/PaymentResult';

type Route =
  | {type: 'landing'}
  | {type: 'demo'; id: string}
  | {type: 'result'; id: string};

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseRoute(): Route {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const demoMatch = path.match(/^\/demo-payment\/([^/]+)$/);
  if (demoMatch) return {type: 'demo', id: safeDecode(demoMatch[1])};
  const resultMatch = path.match(/^\/donation\/([^/]+)$/);
  if (resultMatch) return {type: 'result', id: safeDecode(resultMatch[1])};
  return {type: 'landing'};
}

function LandingPage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-md bg-ink px-4 py-2 text-sm font-semibold text-cream focus:not-sr-only focus:fixed focus:top-3 focus:start-3"
      >
        رفتن به محتوای اصلی
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Books />
        <About />
        <Donation />
        <SupporterMessages />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const route = parseRoute();

  if (route.type === 'demo') return <DemoCheckout donationId={route.id} />;
  if (route.type === 'result') return <PaymentResult donationId={route.id} />;
  return <LandingPage />;
}
