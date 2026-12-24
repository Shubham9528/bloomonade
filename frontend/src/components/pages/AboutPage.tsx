import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  ABOUT_BOTTLES_CARROT_BAND_IMAGE,
  ABOUT_FOUNDERS_IMAGE,
  ABOUT_GARDEN_IMAGE,
  ABOUT_PACKING_IMAGE,
} from '../../data/folkData';

interface AboutPageProps {
  onExploreFlavors: () => void;
  onBackHome: () => void;
}

interface TriptychPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  objectPosition: string;
}

const ABOUT_TRIPTYCH_PHOTOS: TriptychPhoto[] = [
  {
    id: 'founders',
    src: ABOUT_FOUNDERS_IMAGE,
    alt: 'Bloomonade founders tasting small-batch flower infusions beside bowls of marigold and chamomile blossoms',
    caption: 'Small-batch tasting studio',
    objectPosition: 'object-top',
  },
  {
    id: 'craft',
    src: ABOUT_PACKING_IMAGE,
    alt: 'Inspecting and packing pastel Bloomonade drinks beside apothecary jars of hibiscus and lavender buds',
    caption: 'Whole petals & botanicals',
    objectPosition: 'object-top',
  },
  {
    id: 'garden',
    src: ABOUT_GARDEN_IMAGE,
    alt: 'Bloomonade flower-crafted lemonades arranged with fresh rose, marigold, hibiscus, and sliced lemon',
    caption: 'Rooted in Indian blooms',
    objectPosition: 'object-center',
  },
];

const STORY_CHAPTERS = [
  {
    id: 'mission',
    heading: 'On a Mission for Calm Refreshment',
    paragraphs: [
      'This journey started in India with a simple observation: chilled shelf-ready drinks were either loud with artificial fizz and heavy sugar, or loaded with caffeine. We wanted something quieter—a floral lemonade that felt restorative at eleven in the morning or nine at night.',
      'By pairing whole botanical blossoms—from Kannauj damask roses and Kashmiri lavender to sunny chamomile and Indian marigold—with cold-pressed Gondhoraj lemon and kagzi lime, our small team turned slow kitchen trials into Bloomonade™.',
    ],
  },
  {
    id: 'purity',
    heading: 'Real Flowers. Zero Fizz. Zero Caffeine.',
    paragraphs: [
      'Our commitment to purity shapes every pour. We partner directly with regional Indian flower growers and citrus orchards, steeping whole dried petals and delicate herbs overnight instead of relying on synthetic essences or colourings.',
      'Keeping every batch completely non-carbonated and caffeine-free means crisp floral aromatics shine through gently on the palate—easy to sip, soothing on warm afternoons, and grounded in honest botanical craft.',
    ],
  },
  {
    id: 'flavor',
    heading: 'Flavor. Aroma. Purity.',
    paragraphs: [
      'Without pressurized bubbles masking the glass, balance is everything. Each Bloomonade recipe—from Sunny Chamomile and Jasmine Mist to Crimson Hibiscus and Saffron Bloom—leads with fragrant garden notes before finishing with bright citrus tang.',
      'Our team tests, refines, and seasonal-batches dozens of infusions so every still bottle tastes unmistakably fresh when poured over clear ice.',
    ],
  },
  {
    id: 'choice',
    heading: 'The Choice is Yours.',
    paragraphs: [
      'We believe everyone deserves a thoughtful, calm alternative to sugary sodas and high-caffeine pick-me-ups. Whether you are pausing between work blocks, setting the table for weekend brunch, or unwinding after dusk, Bloomonade lets you Pause. Pour. Peace.',
    ],
  },
];

const MinimalHorizonMotif: React.FC = () => (
  <svg
    viewBox="0 0 360 350"
    className="w-full max-w-[350px] h-auto select-none"
    role="img"
    aria-label="Minimalist Carrot Orange sun circle above a still semicircular vessel"
  >
    <defs>
      <linearGradient id="carrotMinimalGrad" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stopColor="#F5A644" />
        <stop offset="55%" stopColor="#EA8D2C" />
        <stop offset="100%" stopColor="#DC8638" />
      </linearGradient>

      <pattern
        id="carrotStipplePattern"
        width="10"
        height="10"
        patternUnits="userSpaceOnUse"
      >
        <circle cx="2" cy="2" r="1.15" fill="#B55814" fillOpacity="0.46" />
        <circle cx="7.5" cy="4.5" r="0.95" fill="#9E450A" fillOpacity="0.42" />
        <circle cx="4" cy="8" r="1.25" fill="#C4641A" fillOpacity="0.4" />
        <circle cx="9" cy="9" r="0.8" fill="#8C3906" fillOpacity="0.35" />
      </pattern>

      <linearGradient id="stippleFadeMask" x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
        <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.92" />
      </linearGradient>

      <mask id="minimalStippleMask">
        <rect x="0" y="0" width="360" height="350" fill="url(#stippleFadeMask)" />
      </mask>

      <path
        id="stillBowlShape"
        d="M 60 198 A 120 120 0 0 0 300 198 Z"
      />
    </defs>

    {/* Top Sun Circle */}
    <circle cx="180" cy="102" r="68" fill="url(#carrotMinimalGrad)" />
    <circle
      cx="180"
      cy="102"
      r="68"
      fill="url(#carrotStipplePattern)"
      mask="url(#minimalStippleMask)"
    />

    {/* Bottom Upward Semicircle Bowl */}
    <use href="#stillBowlShape" fill="url(#carrotMinimalGrad)" />
    <use
      href="#stillBowlShape"
      fill="url(#carrotStipplePattern)"
      mask="url(#minimalStippleMask)"
    />
  </svg>
);

const AboutPage: React.FC<AboutPageProps> = ({
  onExploreFlavors,
  onBackHome,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [bandFailed, setBandFailed] = useState(false);

  return (
    <div className="w-full bg-[#3D8A9C] text-white">
      {/* 1. Editorial Hero Header */}
      <section className="w-full bg-[#3D8A9C] pt-10 sm:pt-16 pb-8 sm:pb-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.12em] text-white/80 mb-2.5">
              Our Story
            </p>
            <h1
              className="text-white font-bold tracking-[-0.03em] leading-[1.02] text-[clamp(2.85rem,7.6vw,6.2rem)]"
            >
              How it all{' '}
              <em className="font-serif italic font-normal tracking-[-0.015em]">
                started
              </em>
            </h1>
          </div>

          <p className="text-[15px] sm:text-[18px] font-medium text-white/95 tracking-[-0.01em] md:pb-2">
            #drinkbloomonade
          </p>
        </div>
      </section>

      {/* 2. Edge-to-Edge 3-Column Editorial Triptych */}
      <section
        aria-label="Bloomonade behind the scenes"
        className="w-full grid grid-cols-1 md:grid-cols-3 gap-0 bg-[#2E8E99]"
      >
        {ABOUT_TRIPTYCH_PHOTOS.map((photo) => (
          <figure
            key={photo.id}
            className="group relative aspect-[4/3] sm:aspect-square overflow-hidden bg-[#2E8E99]"
          >
            {failedImages[photo.id] ? (
              <div className="w-full h-full flex items-center justify-center bg-[#B6DCE1] text-[#111111] px-6 text-center text-sm font-semibold">
                {photo.caption}
              </div>
            ) : (
              <img
                src={photo.src}
                alt={photo.alt}
                loading="eager"
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                }
                className={`w-full h-full object-cover ${photo.objectPosition} transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
              />
            )}
          </figure>
        ))}
      </section>

      {/* 3. Two-Column Editorial Narrative + Carrot Orange Half-Moon Artwork */}
      <section className="w-full bg-[#3D8A9C] py-14 sm:py-24">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Narrative Chapters */}
          <div className="lg:col-span-7 max-w-[640px]">
            <p className="text-white text-[15.5px] sm:text-[16.5px] leading-[1.72] font-normal">
              Do you feel like you always have to choose between sugary carbonated
              sodas and high-caffeine beverages? Have you ever wondered why calm,
              flower-crafted refreshment is so hard to find at the table, at your
              desk, or at a weekend gathering?
            </p>
            <p className="mt-4 text-white text-[15.5px] sm:text-[16.5px] leading-[1.72] font-medium">
              That&apos;s where the story of Bloomonade begins.
            </p>

            {STORY_CHAPTERS.map((chapter) => (
              <article key={chapter.id} className="mt-10 sm:mt-12">
                <h2 className="text-[#111111] text-[24px] sm:text-[30px] font-bold tracking-[-0.02em] leading-[1.18] mb-3.5">
                  {chapter.heading}
                </h2>
                <div className="space-y-4">
                  {chapter.paragraphs.map((text, idx) => (
                    <p
                      key={idx}
                      className="text-white text-[15.5px] sm:text-[16.5px] leading-[1.72] font-normal"
                    >
                      {text}
                    </p>
                  ))}
                </div>
              </article>
            ))}

            {/* Quiet Navigation Actions */}
            <div className="mt-12 pt-8 border-t border-white/25 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExploreFlavors}
                className="px-7 py-3 rounded-full bg-white text-[#111111] text-[13.5px] sm:text-[14px] font-bold hover:bg-white/90 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Explore Top 10 Lemonades</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="px-6 py-3 rounded-full border border-white/65 text-white text-[13.5px] sm:text-[14px] font-semibold hover:bg-white hover:text-[#3D8A9C] transition-colors cursor-pointer whitespace-nowrap"
              >
                Back to Home
              </button>
            </div>
          </div>

          {/* Right Column: Minimalist Carrot Horizon Graphic (desktop only) */}
          <div className="hidden lg:flex lg:col-span-5 lg:sticky lg:top-28 lg:justify-end pt-2">
            <MinimalHorizonMotif />
          </div>
        </div>
      </section>

      {/* 4. Full-Width Warm Matte Carrot Showcase Band Bridging to Footer */}
      <section
        aria-label="Bloomonade pastel floral bottles"
        className="w-full bg-[#F5D8BC] relative overflow-hidden"
      >
        {!bandFailed ? (
          <div className="w-full overflow-hidden">
            <img
              src={ABOUT_BOTTLES_CARROT_BAND_IMAGE}
              alt="Four Bloomonade flower-crafted lemonade bottles lined up on a warm carrot apricot backdrop"
              referrerPolicy="no-referrer"
              onError={() => setBandFailed(true)}
              className="w-full h-auto lg:h-[640px] xl:h-[860px] 2xl:h-[920px] lg:object-cover object-center block"
            />
          </div>
        ) : (
          <div className="w-full min-h-[220px] lg:h-[640px] xl:h-[860px] 2xl:h-[920px] bg-[#F5D8BC]" />
        )}
      </section>
    </div>
  );
};

export default AboutPage;
