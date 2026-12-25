import "./globals.css";
import { SessionProvider } from "../lib/session";
export const metadata = {
  title: "RedRelay | Blood Donation Network",
  icons: { icon: '/images/brand-mark.png', apple: '/images/brand-mark.png' },
  description: "Connect with blood donors and find blood donation requests in Bangladesh.",
};
export default function RootLayout({ children }) {
  return <html lang="en"><body><SessionProvider>{children}</SessionProvider></body></html>;
}

