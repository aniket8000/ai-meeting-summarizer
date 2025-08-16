export const metadata = {
  title: "AI Meeting Summarizer",
  description: "Upload transcript → Prompt → Editable summary → Share via email"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ maxWidth: 900, margin: "0 auto", fontFamily: "system-ui, sans-serif", padding: 20 }}>
        {children}
      </body>
    </html>
  );
}
