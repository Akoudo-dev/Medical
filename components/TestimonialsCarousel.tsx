/* "use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { testimonials } from "@/lib/data";

export default function Testimonials() {
  const [start, setStart] = useState(0);
  const visibleCount = 4;

  const canGoPrev = start > 0;
  const canGoNext = start + visibleCount < testimonials.length;

  console.log('Visible testimonials:', testimonials);
const visible = testimonials.slice(start, start + visibleCount);

  useEffect(() => {
    const interval = setInterval(() => {
      setStart((s) => (s + 1) % (testimonials.length - visibleCount + 1));
    }, 5000); // Change every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="bg-bg-tint">
            <div className="mx-auto max-w-[1440px] px-6 py-20 sm:px-10 lg:px-[116px] lg:py-[160px]">
              <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
                <div className="flex max-w-[584px] flex-col gap-5">
                  <h2 className="font-display text-[32px] leading-tight font-bold text-brand-navy sm:text-[40px]">
                    Read feedback about our Services and wonderful team!
                  </h2>
                  <p className="text-base leading-normal text-text-muted">
                    We take care of our patients just like a family member. Read the testimonials from our patients.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <button
                    type="button"
                    aria-label="Previous testimonials"
                    disabled={!canGoPrev}
                    onClick={() => setStart((s) => Math.max(0, s - 1))}
                    className="flex size-10 items-center justify-center rounded-full bg-white text-brand-navy transition-colors enabled:hover:bg-brand-blue enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonials"
                    disabled={!canGoNext}
                    onClick={() => setStart((s) => Math.min(testimonials.length - visibleCount, s + 1))}
                    className="flex size-10 items-center justify-center rounded-full bg-brand-blue text-white transition-colors enabled:hover:bg-brand-blue-light disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </div>
              </div>
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((testimonial) => (
                  <div key={testimonial.id} className="testimonial">
                    <img src={testimonial.image} alt={testimonial.name} className="testimonial-image" />
<p>{testimonial.quote}</p>
                    <p>- {testimonial.name}</p>
                  </div>
                ))}
             
        </div>
      </div>
    </section>
  );
} */

  

"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { testimonials } from "@/lib/data/testimonials";

export default function TestimonialsCarousel() {
  const autoplay = Autoplay({
    delay: 5000,
    stopOnInteraction: false,
    stopOnMouseEnter: true,
  });

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "start",
      skipSnaps: false,
    },
    [autoplay]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = () => emblaApi?.scrollPrev();

  const scrollNext = () => emblaApi?.scrollNext();

  const scrollTo = (index: number) => emblaApi?.scrollTo(index);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;

    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    onSelect();

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section className="bg-[#F9FBFC] py-24">
      <div className="mx-auto max-w-7xl px-6">

        {/* Header */}

        <div className="mb-14 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

          <div className="max-w-xl">

            <h2 className="mb-5 text-4xl font-bold text-slate-900">

              What our patients say

            </h2>

            <p className="text-slate-500">

              Thousands of patients trust our medical team every day.
              Here are some of their experiences.

            </p>

          </div>

          <div className="flex gap-3">

            <button
              onClick={scrollPrev}
              className="rounded-full border p-3 transition hover:bg-blue-600 hover:text-white"
            >
              <ChevronLeft />
            </button>

            <button
              onClick={scrollNext}
              className="rounded-full bg-blue-600 p-3 text-white transition hover:bg-blue-700"
            >
              <ChevronRight />
            </button>

          </div>

        </div>

        {/* Carousel */}

        <div className="overflow-hidden" ref={emblaRef}>

          <div className="flex">

            {testimonials.map((testimonial) => (

              <div
                key={testimonial.id}
                className="min-w-full px-3 md:min-w-1/2 lg:min-w-1/3"
              >

                <div className="h-full rounded-3xl bg-white p-8 shadow-lg transition duration-300 hover:-translate-y-2 hover:shadow-2xl">

                  <Quote
                    className="mb-6 text-blue-600"
                    size={38}
                  />

                  <p className="mb-8 leading-7 text-slate-600">

                    "{testimonial.quote}"

                  </p>

                  <div className="mb-6 flex">

                    {[1,2,3,4,5].map((star)=>(
                      <Star
                        key={star}
                        size={18}
                        className="fill-yellow-400 text-yellow-400"
                      />
                    ))}

                  </div>

                  <div className="flex items-center gap-4">

                    

                    <div>

                      <h4 className="font-semibold text-slate-900">

                        {testimonial.name}

                      </h4>

                      <p className="text-sm text-slate-500">

                        {testimonial.role}

                      </p>

                    </div>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* Dots */}

        <div className="mt-12 flex justify-center gap-3">

          {testimonials.map((_, index) => (

            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={`transition-all duration-300 ${
                selectedIndex === index
                  ? "h-3 w-8 rounded-full bg-blue-600"
                  : "h-3 w-3 rounded-full bg-slate-300"
              }`}
            />

          ))}

        </div>

      </div>
    </section>
  );
}