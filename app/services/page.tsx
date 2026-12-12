'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  categoryIntros,
  coatingFaq,
  coatingPackageComparison,
  exterieurPackageComparison,
  extrasIncluded,
  extrasOptionRows,
  fullCustomService,
  fullPackageComparison,
  interieurPackageComparison,
  motoPackageComparison,
  polierenFaq,
  polierenPackageComparison,
} from '@/lib/services-catalog'
import Button from '@/components/ui/Button'
import CTASection from '@/components/sections/CTASection'
import ServiceComparisonTable, {
  CustomPackageCard,
  FullPackageHint,
  ServiceFaqCard,
  ServiceIncludedCard,
  ServiceOptionsList,
} from '@/components/sections/ServiceComparisonTable'
import { FiCalendar, FiShield, FiCheck, FiPlusCircle } from 'react-icons/fi'
import TrackedBookLink from '@/components/analytics/TrackedBookLink'
import PageHero from '@/components/brand/PageHero'
import type { PackageComparison } from '@/lib/services-catalog'

type ServiceCategory = 'interieur' | 'exterieur' | 'full' | 'polieren' | 'coating' | 'moto' | 'extras'

const VALID_CATEGORIES: ServiceCategory[] = ['interieur', 'exterieur', 'full', 'polieren', 'coating', 'moto', 'extras']

function categoryFromParam(param: string | null): ServiceCategory {
  return param && VALID_CATEGORIES.includes(param as ServiceCategory) ? (param as ServiceCategory) : 'exterieur'
}

function comparisonFor(category: ServiceCategory): PackageComparison | null {
  switch (category) {
    case 'exterieur':
      return exterieurPackageComparison
    case 'interieur':
      return interieurPackageComparison
    case 'full':
      return fullPackageComparison
    case 'polieren':
      return polierenPackageComparison
    case 'coating':
      return coatingPackageComparison
    case 'moto':
      return motoPackageComparison
    default:
      return null
  }
}

/**
 * Inhoud van één categorie. Alle categorieën worden server-side gerenderd (inactieve met `hidden`),
 * zodat zoekmachines en AI-crawlers alle pakketten en prijzen in de HTML zien.
 */
function CategoryPanel({ category }: { category: ServiceCategory }) {
  const intro = categoryIntros[category]
  const comparison = comparisonFor(category)
  const fullHints =
    category === 'exterieur' || category === 'interieur'
      ? comparison?.levels.map((_, i) => (i === 0 ? <FullPackageHint key="full-hint" /> : null))
      : undefined

  return (
    <>
      {intro && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto mb-12 text-center"
        >
          <p className="text-lg text-primary-dark opacity-80 leading-relaxed">{intro}</p>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto mb-12 space-y-8"
      >
        {comparison && (
          <>
            <ServiceComparisonTable comparison={comparison} columnFootnotes={fullHints} />
            <ServiceIncludedCard items={comparison.included} />
          </>
        )}

        {category === 'extras' && (
          <>
            <ServiceOptionsList items={extrasOptionRows} />
            <ServiceIncludedCard items={extrasIncluded} />
          </>
        )}

        {category === 'full' && fullCustomService && (
          <CustomPackageCard
            title={fullCustomService.name}
            description={fullCustomService.description}
            features={fullCustomService.features}
            serviceId={fullCustomService.id}
          />
        )}

        {category === 'coating' && (
          <>
            <div className="bg-white rounded-xl border border-primary-dark/10 p-6">
              <h3 className="text-xl font-bold text-primary-dark mb-3">Extra lakcorrectie mogelijk</h3>
              <p className="text-primary-dark opacity-80 mb-4">
                Wil je een uitgebreidere lakcorrectie (bv. 2- of 3-staps polijsten) bij een lichter pakket? Dat kan
                tegen meerprijs:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex justify-between items-center bg-light rounded-lg px-4 py-3">
                  <span className="text-primary-dark font-medium">2-staps polijsten</span>
                  <span className="text-accent-dark-red font-bold">+ €120</span>
                </div>
                <div className="flex justify-between items-center bg-light rounded-lg px-4 py-3">
                  <span className="text-primary-dark font-medium">3-staps polijsten</span>
                  <span className="text-accent-dark-red font-bold">+ €220</span>
                </div>
              </div>
            </div>

            <p className="text-sm text-primary-dark opacity-70 text-center">
              Coating gebeurt bij voorkeur op een overdekte locatie voor het beste resultaat. Contacteer ons voor de
              mogelijkheden.
            </p>

            <ServiceFaqCard items={coatingFaq} />
          </>
        )}

        {category === 'polieren' && (
          <>
            <p className="text-lg text-primary-dark opacity-80 leading-relaxed">
              Wist je dat je je resultaat kan laten duren? Na een polijstbeurt is je lak op z&apos;n mooist, en dat is
              het perfecte moment om ze te beschermen met een keramische coating. Zo blijft die diepe glans jarenlang
              behouden in plaats van na een paar maanden weer te vervagen. Vraag ernaar bij je afspraak, of bekijk
              onze{' '}
              <Link href="/services?category=coating" className="text-accent-red font-semibold hover:underline">
                Keramische Coating pagina
              </Link>{' '}
              voor de mogelijkheden.
            </p>
            <ServiceFaqCard items={polierenFaq} />
          </>
        )}
      </motion.div>
    </>
  )
}

/** Leest ?category= na hydratatie, zodat de pagina zelf statisch (en crawlbaar) gerenderd blijft. */
function CategoryFromUrl({ onChange }: { onChange: (category: ServiceCategory) => void }) {
  const searchParams = useSearchParams()
  useEffect(() => {
    onChange(categoryFromParam(searchParams.get('category')))
  }, [searchParams, onChange])
  return null
}

function ServicesPageContent() {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('exterieur')

  return (
    <div className="pb-0 bg-light min-h-screen">
      <PageHero eyebrow="Precisiedetailing voor sportieve & exclusieve wagens" title="Onze Diensten">
        <p className="text-lg md:text-xl text-light/85 max-w-3xl mx-auto mb-6">
          Car detailing aan huis in Vlaanderen – interieur, exterieur, polieren en volledige pakketten.
        </p>
        <TrackedBookLink href="/booking?from=services_top" location="services_top" className="inline-flex">
          <Button variant="primary" size="md" className="flex items-center gap-2 mx-auto">
            <FiCalendar className="w-5 h-5" />
            Direct boeken
          </Button>
        </TrackedBookLink>
      </PageHero>
      <div className="container-custom">
        <Suspense fallback={null}>
          <CategoryFromUrl onChange={setActiveCategory} />
        </Suspense>

        <div className="max-lg:sticky max-lg:top-[81px] max-lg:z-30 max-lg:bg-light max-lg:-mx-4 max-lg:px-4 max-lg:py-2 flex flex-wrap justify-center gap-3 mb-12">
          <button
            type="button"
            aria-pressed={activeCategory === 'exterieur'}
            onClick={() => setActiveCategory('exterieur')}
            className={`min-h-11 px-5 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 ${activeCategory === 'exterieur' ? 'bg-accent-red text-primary-dark' : 'bg-primary-dark text-light hover:bg-secondary-dark'}`}
          >
            Exterieur
          </button>
          <button
            type="button"
            aria-pressed={activeCategory === 'interieur'}
            onClick={() => setActiveCategory('interieur')}
            className={`min-h-11 px-5 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 ${activeCategory === 'interieur' ? 'bg-accent-red text-primary-dark' : 'bg-primary-dark text-light hover:bg-secondary-dark'}`}
          >
            Interieur
          </button>
          <button
            type="button"
            aria-pressed={activeCategory === 'full'}
            onClick={() => setActiveCategory('full')}
            className={`min-h-11 px-5 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 ${activeCategory === 'full' ? 'bg-accent-red text-primary-dark' : 'bg-primary-dark text-light hover:bg-secondary-dark'}`}
          >
            <FiShield /> Volledig Pakket
          </button>
          <button
            type="button"
            aria-pressed={activeCategory === 'polieren'}
            onClick={() => setActiveCategory('polieren')}
            className={`min-h-11 px-5 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 ${activeCategory === 'polieren' ? 'bg-accent-red text-primary-dark' : 'bg-primary-dark text-light hover:bg-secondary-dark'}`}
          >
            Polieren
          </button>
          <button
            type="button"
            aria-pressed={activeCategory === 'coating'}
            onClick={() => setActiveCategory('coating')}
            className={`min-h-11 px-5 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 ${activeCategory === 'coating' ? 'bg-accent-red text-primary-dark' : 'bg-primary-dark text-light hover:bg-secondary-dark'}`}
          >
            <FiShield /> Keramische Coating
          </button>
          <button
            type="button"
            aria-pressed={activeCategory === 'moto'}
            onClick={() => setActiveCategory('moto')}
            className={`min-h-11 px-5 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 ${activeCategory === 'moto' ? 'bg-accent-red text-primary-dark' : 'bg-primary-dark text-light hover:bg-secondary-dark'}`}
          >
            Moto
          </button>
          <button
            type="button"
            aria-pressed={activeCategory === 'extras'}
            onClick={() => setActiveCategory('extras')}
            className={`min-h-11 px-5 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 ${activeCategory === 'extras' ? 'bg-accent-red text-primary-dark' : 'bg-primary-dark text-light hover:bg-secondary-dark'}`}
          >
            <FiPlusCircle /> Extra&apos;s
          </button>
        </div>

        {VALID_CATEGORIES.map((category) => (
          <div key={category} id={`diensten-${category}`} hidden={category !== activeCategory}>
            {/* key wisselt bij activeren zodat de bestaande in-animaties opnieuw afspelen */}
            <CategoryPanel key={category === activeCategory ? `${category}-active` : category} category={category} />
          </div>
        ))}

        {activeCategory !== 'coating' && (
          <p className="text-center text-sm text-primary-dark opacity-70 max-w-2xl mx-auto mb-12">
            Bij diensten aan huis maken we gebruik van uw water en elektriciteit om de werken uit te voeren.
          </p>
        )}
      </div>

      <section className="py-20 bg-primary-dark">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-light mb-4">
              PROFESSIONELE AUTOREINIGING,<span className="block text-accent-red">KRASVRIJ & GRONDIG</span>
            </h2>
            <p className="text-lg text-light opacity-90 mb-6">
              Wij maken gebruik van professionele producten en technieken. Iedere wagen wordt gereinigd met een
              contactloze voorwas, gevolgd door een veilige handwas volgens de 2-emmer methode.
            </p>
            <ul className="space-y-3 mb-6 text-light opacity-90">
              {[
                'Contactloze voorwas voor veilige reiniging',
                '2-emmer methode – krasvrij en grondig',
                'pH-neutrale shampoos voor optimale bescherming',
                'Professionele producten en technieken',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <FiCheck className="text-accent-red flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <TrackedBookLink href="/booking?from=services_mid" location="services_mid">
              <Button variant="primary" size="md" className="flex items-center gap-2 w-fit">
                <FiCalendar className="w-5 h-5" />
                Boek Nu
              </Button>
            </TrackedBookLink>
          </motion.div>
        </div>
      </section>

      <CTASection
        title="Klaar om te Boeken?"
        description="Kies hierboven een pakket of start meteen het boekingsformulier."
        primaryAction={{ label: 'Boek Nu', to: '/booking?from=services_cta', icon: 'calendar' }}
        secondaryAction={{ label: 'Contact', to: '/contact', icon: 'contact' }}
        trackLocation="services_cta"
        noTopMargin
      />

      {/* Sticky book CTA on mobile */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden p-3 bg-primary-dark/95 border-t border-secondary-dark safe-area-pb">
        <TrackedBookLink href="/booking?from=services_sticky" location="services_sticky" className="block">
          <Button variant="primary" size="md" className="w-full flex items-center justify-center gap-2">
            <FiCalendar className="w-5 h-5" />
            Boek Nu
          </Button>
        </TrackedBookLink>
      </div>
      <div className="h-20 md:hidden" aria-hidden />
    </div>
  )
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="pt-20 pb-0 bg-light min-h-screen flex items-center justify-center">
          <p className="text-primary-dark opacity-70">Laden...</p>
        </div>
      }
    >
      <ServicesPageContent />
    </Suspense>
  )
}
