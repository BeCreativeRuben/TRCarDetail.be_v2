'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { FiCalendar, FiCheck } from 'react-icons/fi'
import TrackedBookLink from '@/components/analytics/TrackedBookLink'
import Button from '@/components/ui/Button'
import type { PackageComparison } from '@/lib/services-catalog'

function PackageBookButton({
  serviceId,
  level,
  href,
  disabled,
  label = 'Boek dit pakket',
}: {
  serviceId: string
  level: string
  href?: string
  disabled?: boolean
  label?: string
}) {
  if (disabled) {
    return (
      <div className="py-3 px-4 rounded-lg bg-secondary-dark bg-opacity-50 border-2 border-dashed border-secondary-dark text-center">
        <span className="font-semibold text-primary-dark uppercase tracking-wider text-sm">Coming soon</span>
      </div>
    )
  }

  const bookHref =
    href ??
    (serviceId.startsWith('extra-')
      ? '/booking?from=services_card#booking-extras'
      : `/booking?service=${serviceId}&from=services_card`)

  return (
    <TrackedBookLink href={bookHref} location="services_card" className="block leading-none">
      <Button
        variant="primary"
        size="md"
        className="pointer-events-none w-full flex items-center justify-center gap-2 whitespace-nowrap"
      >
        <FiCalendar className="w-4 h-4 flex-shrink-0" />
        {label}
        <span className="sr-only">, {level}</span>
      </Button>
    </TrackedBookLink>
  )
}

type ServiceComparisonTableProps = {
  comparison: PackageComparison
  /** Optional note under a specific column (e.g. link to Volledig Pakket). */
  columnFootnotes?: readonly (ReactNode | null)[]
}

export default function ServiceComparisonTable({ comparison, columnFootnotes }: ServiceComparisonTableProps) {
  const { columnHeader, levels, serviceIds, rows, bookingHrefs, comingSoon, bookLabel } = comparison

  return (
    <div className="bg-white rounded-xl border border-primary-dark/10 p-6">
      <div className="md:hidden space-y-4">
        {levels.map((level, index) => (
          <div key={level} className="rounded-lg border border-primary-dark/10 overflow-hidden">
            <h4 className="bg-light px-4 py-3 font-bold text-primary-dark">{level}</h4>
            <dl>
              {rows.map((row) => (
                <div key={row.label} className="px-4 py-3 border-t border-primary-dark/10">
                  <dt className="text-sm font-semibold text-primary-dark">{row.label}</dt>
                  <dd
                    className={`mt-1 text-sm ${
                      row.emphasize ? 'font-bold text-accent-dark-red' : 'text-primary-dark opacity-80'
                    }`}
                  >
                    {row.values[index]}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="px-4 py-3 border-t border-primary-dark/10 space-y-2">
              <PackageBookButton
                serviceId={serviceIds[index]}
                level={level}
                href={bookingHrefs?.[index]}
                disabled={comingSoon?.[index]}
                label={bookLabel}
              />
              {columnFootnotes?.[index]}
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full min-w-[40rem] table-fixed text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-primary-dark/10">
              <th scope="col" className="w-[9.5rem] py-3 pr-4 font-semibold text-primary-dark align-bottom">
                {columnHeader}
              </th>
              {levels.map((level) => (
                <th key={level} scope="col" className="py-3 px-3 font-semibold text-primary-dark align-bottom">
                  {level}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-primary-dark/10 last:border-b-0">
                <th scope="row" className="py-3 pr-4 font-semibold text-primary-dark align-top whitespace-nowrap">
                  {row.label}
                </th>
                {row.values.map((value, i) => (
                  <td
                    key={`${row.label}-${levels[i]}`}
                    className={`py-3 px-3 align-top ${
                      row.emphasize
                        ? 'font-bold text-accent-dark-red whitespace-nowrap'
                        : 'text-primary-dark opacity-80'
                    }`}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="py-3 pr-4 align-top">
                <span className="sr-only">Boeken</span>
              </th>
              {levels.map((level, index) => (
                <td key={level} className="py-3 px-3 align-top space-y-2">
                  <PackageBookButton
                    serviceId={serviceIds[index]}
                    level={level}
                    href={bookingHrefs?.[index]}
                    disabled={comingSoon?.[index]}
                    label={bookLabel}
                  />
                  {columnFootnotes?.[index]}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function ServiceIncludedCard({ items, title = 'Wat is inbegrepen' }: { items: readonly string[]; title?: string }) {
  if (items.length === 0) return null
  return (
    <div className="bg-white rounded-xl border border-primary-dark/10 p-6">
      <h3 className="text-xl font-bold text-primary-dark mb-4">{title}</h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-primary-dark">
            <FiCheck className="text-accent-red flex-shrink-0 mt-1" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ServiceFaqCard({ items }: { items: readonly { question: string; answer: string }[] }) {
  if (items.length === 0) return null
  return (
    <div className="bg-white rounded-xl border border-primary-dark/10 p-6">
      <h3 className="text-xl font-bold text-primary-dark mb-4">Veelgestelde vragen</h3>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.question}>
            <h4 className="font-semibold text-primary-dark mb-1">{item.question}</h4>
            <p className="text-primary-dark opacity-80">{item.answer}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Single-option / add-on list using the same card chrome as the comparison table. */
export function ServiceOptionsList({
  items,
}: {
  items: readonly {
    id: string
    name: string
    description: string
    priceLabel: string
    href?: string
    comingSoon?: boolean
  }[]
}) {
  return (
    <div className="bg-white rounded-xl border border-primary-dark/10 p-6">
      <div className="md:hidden space-y-4">
        {items.map((item) => (
          <div key={item.id} className="rounded-lg border border-primary-dark/10 overflow-hidden">
            <h4 className="bg-light px-4 py-3 font-bold text-primary-dark">{item.name}</h4>
            <dl>
              <div className="px-4 py-3 border-t border-primary-dark/10">
                <dt className="text-sm font-semibold text-primary-dark">Wat</dt>
                <dd className="mt-1 text-sm text-primary-dark opacity-80">{item.description}</dd>
              </div>
              <div className="px-4 py-3 border-t border-primary-dark/10">
                <dt className="text-sm font-semibold text-primary-dark">Prijs</dt>
                <dd className="mt-1 text-sm font-bold text-accent-dark-red">{item.priceLabel}</dd>
              </div>
            </dl>
            <div className="px-4 py-3 border-t border-primary-dark/10">
              <PackageBookButton
                serviceId={item.id}
                level={item.name}
                href={item.href}
                disabled={item.comingSoon}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full min-w-[36rem] text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-primary-dark/10">
              <th scope="col" className="py-3 pr-4 font-semibold text-primary-dark">
                Extra
              </th>
              <th scope="col" className="py-3 px-3 font-semibold text-primary-dark">
                Wat
              </th>
              <th scope="col" className="py-3 px-3 font-semibold text-primary-dark whitespace-nowrap">
                Prijs
              </th>
              <th scope="col" className="py-3 pl-3 font-semibold text-primary-dark">
                <span className="sr-only">Boeken</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-primary-dark/10 last:border-b-0">
                <th scope="row" className="py-3 pr-4 font-semibold text-primary-dark align-top">
                  {item.name}
                </th>
                <td className="py-3 px-3 text-primary-dark opacity-80 align-top">{item.description}</td>
                <td className="py-3 px-3 font-bold text-accent-dark-red whitespace-nowrap align-top">
                  {item.priceLabel}
                </td>
                <td className="py-3 pl-3 align-middle min-w-[11rem]">
                  <PackageBookButton
                    serviceId={item.id}
                    level={item.name}
                    href={item.href}
                    disabled={item.comingSoon}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function CustomPackageCard({
  title,
  description,
  features,
  serviceId,
}: {
  title: string
  description: string
  features: readonly string[]
  serviceId: string
}) {
  return (
    <div className="bg-white rounded-xl border border-primary-dark/10 p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold text-primary-dark mb-2">{title}</h3>
          <p className="text-primary-dark opacity-80 mb-4">{description}</p>
          {features.length > 0 && (
            <ul className="space-y-2">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm text-primary-dark opacity-80">
                  <FiCheck className="text-accent-red flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="md:w-56 flex-shrink-0">
          <p className="text-sm font-semibold text-accent-dark-red mb-3 md:text-right">Richtprijs via boeking</p>
          <PackageBookButton serviceId={serviceId} level={title} />
        </div>
      </div>
    </div>
  )
}

/** Kept for callers that need an inline Volledig Pakket hint under Basis columns. */
export function FullPackageHint() {
  return (
    <p className="text-center text-xs">
      <Link href="/services?category=full" className="text-accent-dark-red font-semibold hover:underline">
        Of kies het Volledig Pakket (interieur + exterieur) →
      </Link>
    </p>
  )
}
