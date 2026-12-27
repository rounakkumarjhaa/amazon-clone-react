import { useEffect, useState } from "react";
import { Carousel } from "react-responsive-carousel";
import { Link } from "react-router-dom";
import "react-responsive-carousel/lib/styles/carousel.min.css";

import SlideImg1 from "../assets/slider/01.jpg";
import SlideImg2 from "../assets/slider/02.jpg";
import SlideImg3 from "../assets/slider/03.jpg";
import SlideImgMobile1 from "../assets/slider/01-mobile.jpg";
import SlideImgMobile2 from "../assets/slider/02-mobile.jpg";
import SlideImgMobile3 from "../assets/slider/03-mobile.jpg";

const SLIDES = [
  {
    desktop: SlideImg1,
    mobile: SlideImgMobile1,
    badge: "SEASONAL SALE",
    title: "Next-Level Tech & Daily Essentials",
    subtitle: "Up to 45% off top-rated gear with Free Next-Day Prime delivery.",
    ctaLabel: "Shop Flash Deals",
    ctaTo: "/deals",
  },
  {
    desktop: SlideImg2,
    mobile: SlideImgMobile2,
    badge: "CURATED STYLE",
    title: "Fresh Fits for Every Season",
    subtitle: "Explore trending men's & women's apparel with easy 30-day returns.",
    ctaLabel: "Browse Apparel",
    ctaTo: "/search?category=women%27s%20clothing",
  },
  {
    desktop: SlideImg3,
    mobile: SlideImgMobile3,
    badge: "PRIME EXCLUSIVE",
    title: "Save Extra 20% With PRIME20",
    subtitle: "Apply promo code PRIME20 at checkout on orders over $100.",
    ctaLabel: "Explore Electronics",
    ctaTo: "/search?category=electronics",
  },
];

export default function Slider() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="relative rounded-none sm:rounded-b-2xl overflow-hidden shadow-md">
      <Carousel
        autoPlay
        showThumbs={false}
        stopOnHover
        infiniteLoop
        interval={4800}
        showIndicators
        emulateTouch
        showStatus={false}
        showArrows
      >
        {SLIDES.map((slide, idx) => (
          <div key={idx} className="relative">
            <img
              className={`${
                isMobile ? "h-[300px]" : "h-[460px] lg:h-[520px]"
              } w-full object-cover object-right`}
              src={isMobile ? slide.mobile : slide.desktop}
              alt={slide.title}
            />
            {/* Stronger gradient scrim so overlaid typography stays crisp over baked-in banner text */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/80 to-slate-900/15 flex items-center">
              <div className="text-left px-6 sm:px-14 max-w-xl pb-12 sm:pb-20">
                <span className="inline-block bg-amazonOrange text-slate-900 text-[10px] sm:text-xs font-extrabold tracking-wider px-2.5 py-1 rounded-full mb-3 shadow">
                  {slide.badge}
                </span>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight drop-shadow">
                  {slide.title}
                </h1>
                <p className="text-xs sm:text-base text-slate-200 mt-2.5 mb-5 max-w-md drop-shadow">
                  {slide.subtitle}
                </p>
                <Link
                  to={slide.ctaTo}
                  className="btn-orange text-xs sm:text-sm px-5 py-2.5 shadow-lg"
                >
                  {slide.ctaLabel} →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </Carousel>
      <div className="bg-gradient-to-t from-slate-100 dark:from-slate-900 via-slate-100/40 dark:via-slate-900/40 to-transparent h-32 sm:h-40 w-full absolute bottom-0 pointer-events-none z-[1]" />
    </div>
  );
}
