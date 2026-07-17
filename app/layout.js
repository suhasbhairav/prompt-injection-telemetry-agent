import "./globals.css";

export const metadata = {
  title: "Prompt Injection Telemetry Agent",
  description: "Detect injection signals, score agent risk, and produce response-ready telemetry.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
