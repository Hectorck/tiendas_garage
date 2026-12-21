import { Metadata } from "next";
import { obtenerProductos } from "../lib/productos-db";
import OfertasClient from "./OfertasClient";

// Dynamic rendering para actualizaciones en tiempo real
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const title = `Ofertas Especiales | Tiendas Garage Elite - Moda Online`;
  const description = `Descubre nuestras ofertas especiales en ropa y moda. Descuentos exclusivos en vestidos, tops, pantalones y más con envíos a todo Ecuador.`;

  return {
    title,
    description,
    keywords: ["ofertas", "descuentos", "ropa en oferta", "moda online", "comprar ropa", "tienda online", "Tiendas Garage Elite", "envíos Ecuador"],
    openGraph: {
      title,
      description,
      url: `https://tiendasgarageelite.com/ofertas`,
      type: "website",
      siteName: "Tiendas Garage Elite",
      locale: "es_EC",
      images: [
        {
          url: "https://tiendasgarageelite.com/og-image.jpg",
          width: 1200,
          height: 630,
          alt: "Tiendas Garage Elite - Ofertas Especiales",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://tiendasgarageelite.com/twitter-image.jpg"],
    },
    alternates: {
      canonical: `https://tiendasgarageelite.com/ofertas`,
    },
  };
}

export default async function OfertasPage() {
  // Cargar productos en el servidor
  let productos: any[] = [];

  try {
    productos = await obtenerProductos({ incluirSinStock: false });
  } catch (error) {
    console.error("Error loading products:", error);
  }

  // Filtrar solo productos con oferta (promocionar=true o descuento>0)
  const ofertas = productos.filter((p: any) => {
    return p.promocionar === true || (p.descuento && p.descuento > 0);
  });

  // Serializar datos para evitar errores de hidratación
  const serializeData = (data: any) => {
    if (!data) return null;
    return JSON.parse(JSON.stringify(data, (key, value) => {
      // Convertir Timestamps de Firestore a strings ISO
      if (value && typeof value === 'object' && '_seconds' in value && '_nanoseconds' in value) {
        return new Date(value._seconds * 1000).toISOString();
      }
      // Convertir Timestamps de Firestore con toMillis()
      if (value && typeof value === 'object' && typeof value.toMillis === 'function') {
        return new Date(value.toMillis()).toISOString();
      }
      return value;
    }));
  };

  return (
    <OfertasClient
      initialProducts={serializeData(ofertas)}
      totalProducts={ofertas.length}
    />
  );
}
