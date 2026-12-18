import "./globals.css";

export const metadata = {
  title: "Self Value Scan · Master Value",
  description:
    "Hoe verkoopbaar en financierbaar is uw bedrijf zonder u? Doe de gratis Self Value Scan in twaalf minuten en ontvang een adviesrapport per domein.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl-BE">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700&family=Open+Sans:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
