import "./globals.css";

export const metadata = {
  title: "Alcheringa",
  description: "Alcheringa, the annual cultural festival of IIT Guwahati.",
  icons: { icon: "/images/icon.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
