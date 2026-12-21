import { getProductBySlugServer, getBlogBySlugServer } from "../lib/metadata-helpers";
import type { Metadata } from "next";
import SlugPageClient from "./SlugPageClient";

// ISR: Revalidar cada 30 minutos
export const revalidate = 1800;

// Metadata generation for SEO (server-side)
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://tiendasgarageelite.com";
  const { slug } = await params;

  try {
    // Try to find a product first
    const product = await getProductBySlugServer(slug);
    if (product) {
      const firstImage = product.imagenes?.[0] || product.imagen;
      const description = product.descripcion || product.nombre;

      // Calculate price for SEO description
      const price = Number(product.precio || 0);
      const promoPrice = Number(product.precioPromocional || 0);
      const hasPromo = promoPrice > 0 && promoPrice < price;

      let priceText = `Precio: $${price.toFixed(2)}`;
      if (hasPromo) {
        priceText = `Precio: $${price.toFixed(2)} - Oferta: $${promoPrice.toFixed(2)}`;
      }

      const seoDescription = `${description.substring(0, 100)}. ${priceText}. Compra ropa online con envíos a Ecuador.`;

      return {
        title: `${product.nombre} | Tiendas Garage Elite`,
        description: seoDescription.substring(0, 160),
        keywords: [
          product.nombre,
          "Ropa online",
          "Moda",
          "Tiendas Garage Elite",
          product.categoria || "",
          product.subcategoria || "",
          `Ropa $${price.toFixed(2)}`,
        ].filter(Boolean),
        openGraph: {
          title: product.nombre,
          description: seoDescription.substring(0, 160),
          type: "website",
          locale: "es_EC",
          url: `${SITE_URL}/${product.slug}`,
          siteName: "Tiendas Garage Elite",
          images: [
            {
              url: firstImage,
              width: 1200,
              height: 1200,
              alt: product.nombre,
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: product.nombre,
          description: seoDescription.substring(0, 160),
          images: [firstImage],
        },
      };
    }

    // If no product, try to find a blog
    const blog = await getBlogBySlugServer(slug);
    if (blog) {
      const firstImage = blog.imagenes?.[0] || blog.coverImage;
      const description = blog.excerpt || blog.content?.substring(0, 160) || blog.title;

      return {
        title: `${blog.title} | Blog Tiendas Garage Elite`,
        description: description.substring(0, 160),
        keywords: [
          blog.title,
          "Blog Tiendas Garage Elite",
          "Moda",
          "Tips de moda",
          "Tendencias",
        ],
        openGraph: {
          title: blog.title,
          description: description.substring(0, 160),
          type: "article",
          locale: "es_EC",
          url: `${SITE_URL}/${blog.slug}`,
          siteName: "Tiendas Garage Elite",
          images: firstImage ? [
            {
              url: firstImage,
              width: 1200,
              height: 630,
              alt: blog.title,
            },
          ] : [],
        },
        twitter: {
          card: "summary_large_image",
          title: blog.title,
          description: description.substring(0, 160),
          images: firstImage ? [firstImage] : [],
        },
      };
    }
  } catch (error) {
    console.error("Error generating metadata:", error);
  }

  // Fallback metadata
  return {
    title: "Tiendas Garage Elite",
    description: "Tienda online de ropa y moda con envíos a Ecuador",
  };
}

export default async function SlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Cargar datos en el servidor para SSR
  let producto = null;
  let blog = null;

  try {
    producto = await getProductBySlugServer(slug);
    if (!producto) {
      blog = await getBlogBySlugServer(slug);
    }
  } catch (error) {
    console.error("Error loading content:", error);
  }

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

  return <SlugPageClient initialProducto={serializeData(producto)} initialBlog={serializeData(blog)} />;
}
