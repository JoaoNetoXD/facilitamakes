import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import PurchaseToast from "@/components/PurchaseToast";
import CartDrawer from "@/components/CartDrawer";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  axes: ["opsz"],
});
const sans = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Facilita Makes & Acessórios | Maquiagem com preço justo e entrega rápida",
  description:
    "Maquiagens e acessórios em São Raimundo Nonato - PI e para todo o Brasil. Frete grátis acima de R$199, até 12x no cartão, 10% OFF no PIX e retirada grátis na loja.",
  keywords: [
    "maquiagem",
    "makes",
    "acessórios de beleza",
    "batom matte",
    "base",
    "paleta de sombras",
    "kit de maquiagem",
    "loja de maquiagem online",
    "loja de maquiagem São Raimundo Nonato",
    "maquiagem Piauí",
  ],
  openGraph: {
    title: "Facilita Makes & Acessórios",
    description: "Realce sua beleza. Facilite sua rotina.",
    type: "website",
    locale: "pt_BR",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans">
        {/* aplica o tema salvo antes da pintura — evita flash de cor */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("facilita-theme")==="beige")document.documentElement.dataset.theme="beige"}catch(e){}`,
          }}
        />
        <CartProvider>
          <TopBar />
          <Header />
          <main>{children}</main>
          <Footer />
          <WhatsAppButton />
          <PurchaseToast />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
