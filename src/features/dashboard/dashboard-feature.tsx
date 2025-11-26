'use client'

import { useEffect, useMemo, useState } from 'react'
import { AppHero } from '@/components/app-hero'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  ArrowRightLeft,
  ArrowUpRight,
  Filter,
  MessageSquareMore,
  ShieldCheck,
  TimerReset,
  Users,
} from 'lucide-react'

type TimelineStatus = 'complete' | 'active' | 'upcoming'
type ListingStatus = 'Open Listing' | 'Negotiation Live' | 'Ready to Settle'

type TimelineStep = {
  caption: string
  label: string
  status: TimelineStatus
}

type ActivityEntry = {
  action: string
  actor: 'maker' | 'taker'
  detail: string
  handle: string
  id: string
  name: string
  ts: string
}

type OfferEntry = {
  amount: string
  delta: string
  expires: string
  id: string
  message: string
  name: string
  status: 'awaiting' | 'countered' | 'accepted'
}

type Listing = {
  activity: ActivityEntry[]
  avatar: string
  bestOffer?: {
    amount: string
    delta: string
    expires: string
    from: string
  }
  createdAt: string
  expiresIn: string
  id: string
  maker: string
  makerHandle: string
  negotiationState: string
  offers: OfferEntry[]
  status: ListingStatus
  terms: {
    label: string
    value: string
  }[]
  timeline: TimelineStep[]
  tokenA: {
    amount: number
    symbol: string
    usdValue: string
  }
  tokenB: {
    ask: number
    perToken: string
    symbol: string
  }
  watchers: number
}

const listingStatusStyles: Record<ListingStatus, string> = {
  'Negotiation Live': 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200',
  'Open Listing': 'bg-muted text-muted-foreground',
  'Ready to Settle': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200',
}

const negotiationFilters = ['All listings', 'Open only', 'Negotiations', 'Counter offers']

const dashboardStats: {
  helper: string
  icon: LucideIcon
  label: string
  value: string
}[] = [
  {
    label: 'Value locked',
    value: '$2.3M',
    helper: 'Across 312 escrows',
    icon: ShieldCheck,
  },
  {
    label: 'Live negotiations',
    value: '54',
    helper: '12 awaiting your response',
    icon: MessageSquareMore,
  },
  {
    label: 'Average close',
    value: '38m',
    helper: 'From offer to release',
    icon: TimerReset,
  },
]

const listings: Listing[] = [
  {
    id: 'escrow-9823',
    maker: 'Lena Orbit',
    makerHandle: '@lena.sol',
    avatar: 'LO',
    status: 'Negotiation Live',
    watchers: 21,
    expiresIn: '2h 13m',
    createdAt: '14m ago',
    tokenA: {
      symbol: 'SOL',
      amount: 120,
      usdValue: '$17,640 locked',
    },
    tokenB: {
      symbol: 'USDC',
      ask: 16500,
      perToken: '$137.50 / SOL',
    },
    bestOffer: {
      amount: '16,150 USDC',
      delta: '-2.1%',
      from: 'atlas.sol',
      expires: '15m',
    },
    negotiationState: 'Counter offer pending',
    timeline: [
      { label: 'Listing created', caption: '2:11 PM', status: 'complete' },
      { label: 'Funded escrow', caption: '2:12 PM', status: 'complete' },
      { label: 'Offer selected', caption: 'Awaiting maker decision', status: 'active' },
      { label: 'Release & close', caption: 'Pending taker payment', status: 'upcoming' },
    ],
    terms: [
      { label: 'Settlement window', value: '4h before auto-refund' },
      { label: 'Refund policy', value: 'Maker can cancel if unpaid' },
      { label: 'Oracle', value: 'Pyth SOL feed' },
    ],
    activity: [
      {
        id: 'activity-1',
        actor: 'maker',
        name: 'Lena Orbit',
        handle: '@lena.sol',
        ts: '2:37 PM',
        action: 'Countered atlas.sol',
        detail: 'Adjusted ask to 16,150 USDC and extended the expiry by 45 minutes.',
      },
      {
        id: 'activity-2',
        actor: 'taker',
        name: 'Atlas',
        handle: '@atlas.sol',
        ts: '2:32 PM',
        action: 'Sent new offer',
        detail: '16,000 USDC upfront. Promises payment proof the moment tx is mined.',
      },
      {
        id: 'activity-3',
        actor: 'maker',
        name: 'Lena Orbit',
        handle: '@lena.sol',
        ts: '2:24 PM',
        action: 'Enabled negotiation guard',
        detail: 'Auto decline any offer under 15,900 USDC or expiry < 20 min.',
      },
    ],
    offers: [
      {
        id: 'offer-21',
        name: 'Atlas',
        amount: '16,150 USDC',
        delta: '-2.1% vs ask',
        expires: '14m',
        status: 'awaiting',
        message: 'Transfer hits in ~2 min. Release SOL once payment signature confirmed.',
      },
      {
        id: 'offer-22',
        name: 'Raya',
        amount: '16,000 USDC',
        delta: '-3.0% vs ask',
        expires: '45m',
        status: 'countered',
        message: 'Matching OTC desk quote. Can share proof-of-funds snapshot.',
      },
    ],
  },
  {
    id: 'escrow-0741',
    maker: 'Noah Vertex',
    makerHandle: '@vertex.sol',
    avatar: 'NV',
    status: 'Open Listing',
    watchers: 8,
    expiresIn: '6h 02m',
    createdAt: '38m ago',
    tokenA: {
      symbol: 'JUP',
      amount: 8500,
      usdValue: '$11,210 locked',
    },
    tokenB: {
      symbol: 'USDC',
      ask: 11800,
      perToken: '$1.39 / JUP',
    },
    negotiationState: 'Waiting for first taker',
    timeline: [
      { label: 'Listing created', caption: '1:42 PM', status: 'complete' },
      { label: 'Funded escrow', caption: '1:44 PM', status: 'complete' },
      { label: 'Offer selected', caption: 'No offer chosen', status: 'upcoming' },
      { label: 'Release & close', caption: 'Auto-release disabled', status: 'upcoming' },
    ],
    terms: [
      { label: 'Minimum fill', value: '50% of the listing' },
      { label: 'Negotiation mode', value: 'Maker responds manually' },
      { label: 'Oracle', value: 'Switchboard JUP feed' },
    ],
    activity: [
      {
        id: 'activity-4',
        actor: 'maker',
        name: 'Noah Vertex',
        handle: '@vertex.sol',
        ts: '1:44 PM',
        action: 'Funded escrow',
        detail: '8,500 JUP locked with 6h settlement window.',
      },
      {
        id: 'activity-5',
        actor: 'maker',
        name: 'Noah Vertex',
        handle: '@vertex.sol',
        ts: '1:42 PM',
        action: 'Published listing',
        detail: 'Accepting USDC. Willing to listen to bundle offers.',
      },
    ],
    offers: [],
  },
  {
    id: 'escrow-4410',
    maker: 'Myra Stone',
    makerHandle: '@myra.sol',
    avatar: 'MS',
    status: 'Ready to Settle',
    watchers: 4,
    expiresIn: '32m',
    createdAt: '1h 12m ago',
    tokenA: {
      symbol: 'mSOL',
      amount: 230,
      usdValue: '$40,780 locked',
    },
    tokenB: {
      symbol: 'USDC',
      ask: 40900,
      perToken: '$177.30 / mSOL',
    },
    bestOffer: {
      amount: '40,900 USDC',
      delta: '+0.0%',
      from: 'zenith.sol',
      expires: '32m',
    },
    negotiationState: 'Taker transferring funds',
    timeline: [
      { label: 'Listing created', caption: '1:02 PM', status: 'complete' },
      { label: 'Funded escrow', caption: '1:03 PM', status: 'complete' },
      { label: 'Offer selected', caption: 'zenith.sol accepted', status: 'complete' },
      { label: 'Release & close', caption: 'Awaiting maker approval', status: 'active' },
    ],
    terms: [
      { label: 'Settlement window', value: '90m before auto-refund' },
      { label: 'Release condition', value: 'Taker TX + maker approval' },
      { label: 'Messaging', value: 'Negotiation locked' },
    ],
    activity: [
      {
        id: 'activity-6',
        actor: 'taker',
        name: 'Zenith Desk',
        handle: '@zenith.sol',
        ts: '1:55 PM',
        action: 'Shared payment proof',
        detail: 'USDC transfer initiated from multisig wallet.',
      },
      {
        id: 'activity-7',
        actor: 'maker',
        name: 'Myra Stone',
        handle: '@myra.sol',
        ts: '1:49 PM',
        action: 'Accepted zenith.sol',
        detail: 'Ready to settle once USDC lands.',
      },
    ],
    offers: [
      {
        id: 'offer-31',
        name: 'Zenith Desk',
        amount: '40,900 USDC',
        delta: 'At asking',
        expires: '32m',
        status: 'awaiting',
        message: 'Payment TX: 3Ty...a9q. Please release as soon as it confirms.',
      },
    ],
  },
]

export default function DashboardFeature() {
  const [activeFilter, setActiveFilter] = useState<string>('Negotiations')
  const [query, setQuery] = useState('')
  const [selectedListingId, setSelectedListingId] = useState(listings[0]?.id ?? '')

  const filteredListings = useMemo(() => {
    const base = listings.filter((listing) => {
      if (activeFilter === 'Open only') {
        return listing.status === 'Open Listing'
      }
      if (activeFilter === 'Negotiations') {
        return listing.status !== 'Open Listing'
      }
      if (activeFilter === 'Counter offers') {
        return listing.offers.some((offer) => offer.status === 'awaiting')
      }
      return true
    })

    if (!query) {
      return base
    }

    const normalized = query.toLowerCase()
    return base.filter((listing) => {
      return (
        listing.maker.toLowerCase().includes(normalized) ||
        listing.tokenA.symbol.toLowerCase().includes(normalized) ||
        listing.tokenB.symbol.toLowerCase().includes(normalized)
      )
    })
  }, [activeFilter, query])

  useEffect(() => {
    const match = filteredListings.find((listing) => listing.id === selectedListingId)
    if (!match && filteredListings[0]) {
      setSelectedListingId(filteredListings[0].id)
    }
  }, [filteredListings, selectedListingId])

  const fallbackListing = filteredListings[0] ?? listings[0]
  const selectedListing = listings.find((listing) => listing.id === selectedListingId) ?? fallbackListing

  if (!selectedListing) {
    return null
  }

  const actionableOffers = selectedListing.offers.filter((offer) => offer.status !== 'accepted')

  return (
    <div className="space-y-10 pb-16">
      <AppHero
        title={<span className="text-4xl md:text-5xl font-semibold">Escrow Marketplace</span>}
        subtitle={
          <div className="space-y-3 text-base text-muted-foreground">
            <p>List Token A, lock it in escrow, and let takers fulfill or negotiate their Token B settlement.</p>
            <p>Every listing shows the agreement state, best offer, and protections before you sign anything.</p>
          </div>
        }
      >
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg">
            <ArrowUpRight className="h-4 w-4" />
            List tokens in escrow
          </Button>
          <Button variant="outline" size="lg">
            <ArrowRightLeft className="h-4 w-4" />
            Simulate a negotiation
          </Button>
        </div>
      </AppHero>

      <section className="mx-auto max-w-6xl px-4">
        <div className="grid gap-4 md:grid-cols-3">
          {dashboardStats.map((stat) => (
            <Card key={stat.label} className="border-border/60 bg-card/70 shadow-md shadow-black/5 backdrop-blur">
              <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
                <div>
                  <CardDescription>{stat.label}</CardDescription>
                  <CardTitle className="text-2xl mt-1">{stat.value}</CardTitle>
                </div>
                <stat.icon className="h-10 w-10 rounded-xl bg-primary/5 p-2 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{stat.helper}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card className="border-border/70 bg-card/70 shadow-lg shadow-black/5">
          <CardHeader className="border-b border-border/60">
            <div className="flex flex-col gap-4">
              <div>
                <CardTitle>Live escrow listings</CardTitle>
                <CardDescription>Pick a listing to review the escrow state, incoming offers, and settlement plan.</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {negotiationFilters.map((filter) => (
                  <Button
                    key={filter}
                    variant={filter === activeFilter ? 'default' : 'ghost'}
                    size="sm"
                    className={cn(filter === activeFilter ? 'shadow-sm' : 'text-muted-foreground')}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </Button>
                ))}
              </div>
              <div className="flex flex-col gap-3 md:flex-row">
                <Input
                  placeholder="Search by token or maker"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                <Button variant="secondary" className="md:w-auto">
                  <Filter className="h-4 w-4" />
                  Save filter
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {filteredListings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
                No listings match this view yet. Adjust your filters or clear the search query.
              </div>
            ) : (
              filteredListings.map((listing) => (
                <button
                  key={listing.id}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition-all',
                    'hover:border-primary/50 hover:bg-primary/5',
                    listing.id === selectedListing.id
                      ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                      : 'border-transparent bg-muted/40',
                  )}
                  onClick={() => setSelectedListingId(listing.id)}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          {listing.tokenA.symbol} → {listing.tokenB.symbol}
                        </p>
                        <p className="text-lg font-semibold">
                          {listing.tokenA.amount.toLocaleString()} {listing.tokenA.symbol} for{' '}
                          {listing.tokenB.ask.toLocaleString()} {listing.tokenB.symbol}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'rounded-full px-3 py-1 text-xs font-medium',
                          listingStatusStyles[listing.status],
                        )}
                      >
                        {listing.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5 font-medium text-foreground">
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        {listing.tokenA.usdValue}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <TimerReset className="h-4 w-4" />
                        {listing.expiresIn} left
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="h-4 w-4" />
                        {listing.watchers} watchers
                      </span>
                      {listing.bestOffer ? (
                        <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                          <ArrowUpRight className="h-4 w-4" />
                          Best {listing.bestOffer.amount} ({listing.bestOffer.delta})
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          <MessageSquareMore className="h-4 w-4" />
                          {listing.negotiationState}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border/70 bg-card/80 shadow-lg shadow-black/5">
            <CardHeader className="border-b border-border/60">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">
                    {selectedListing.tokenA.symbol} → {selectedListing.tokenB.symbol}
                  </CardTitle>
                  <CardDescription>
                    Maker {selectedListing.maker} · {selectedListing.makerHandle} · {selectedListing.createdAt}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="rounded-full bg-primary/10 px-3 py-1 font-medium text-primary">
                    {selectedListing.negotiationState}
                  </span>
                  <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">
                    {selectedListing.watchers} watchers
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-border/70 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Locked in escrow</p>
                  <p className="text-2xl font-semibold mt-2">
                    {selectedListing.tokenA.amount.toLocaleString()} {selectedListing.tokenA.symbol}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{selectedListing.tokenA.usdValue}</p>
                </div>
                <div className="rounded-2xl border border-border/70 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Asking in Token B</p>
                  <p className="text-2xl font-semibold mt-2">
                    {selectedListing.tokenB.ask.toLocaleString()} {selectedListing.tokenB.symbol}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{selectedListing.tokenB.perToken}</p>
                </div>
                <div className="rounded-2xl border border-border/70 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Best live offer</p>
                  {selectedListing.bestOffer ? (
                    <>
                      <p className="text-2xl font-semibold mt-2">{selectedListing.bestOffer.amount}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {selectedListing.bestOffer.delta} · expires in {selectedListing.bestOffer.expires}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">No counter offers yet.</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button size="lg">
                  <ShieldCheck className="h-4 w-4" />
                  Release funds once paid
                </Button>
                <Button size="lg" variant="outline">
                  <ArrowRightLeft className="h-4 w-4" />
                  Make counter offer
                </Button>
                <Button size="lg" variant="ghost">
                  Pause listing
                </Button>
              </div>

              <div className="rounded-2xl border border-border/70 p-4">
                <p className="text-sm font-semibold mb-4">Agreement timeline</p>
                <div className="grid gap-4 md:grid-cols-4">
                    {selectedListing.timeline.map((step, index) => (
                    <div key={`${step.label}-${index}`} className="flex items-start gap-3">
                      <span
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold',
                          step.status === 'complete' && 'border-emerald-300 bg-emerald-500/10 text-emerald-600',
                          step.status === 'active' && 'border-amber-300 bg-amber-500/10 text-amber-600 animate-pulse',
                          step.status === 'upcoming' && 'border-border text-muted-foreground',
                        )}
                      >
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium">{step.label}</p>
                        <p className="text-xs text-muted-foreground">{step.caption}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold">Negotiation log</p>
                    <p className="text-xs text-muted-foreground">Every step is stamped on-chain, so both sides agree.</p>
                  </div>
                  <div className="space-y-4">
                    {selectedListing.activity.map((entry) => (
                      <div key={entry.id} className="flex gap-3 rounded-2xl border border-border/70 p-4">
                        <Avatar className={entry.actor === 'maker' ? 'bg-primary/10 text-primary' : 'bg-secondary/60'}>
                          <AvatarFallback>
                            {entry.name
                              .split(' ')
                              .map((part) => part[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-semibold text-foreground">{entry.name}</span>
                            <span className="text-muted-foreground">{entry.handle}</span>
                            <span className="text-xs text-muted-foreground">· {entry.ts}</span>
                          </div>
                          <p className="text-sm font-medium">{entry.action}</p>
                          <p className="text-sm text-muted-foreground">{entry.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold">Offer composer</p>
                    <p className="text-xs text-muted-foreground">
                      Takers can send a new price, attach a note, and let the maker approve or counter.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/70 p-4 space-y-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <Label htmlFor="offer-amount">Token B amount</Label>
                        <Input
                          id="offer-amount"
                          placeholder={`${selectedListing.tokenB.ask.toLocaleString()} ${selectedListing.tokenB.symbol}`}
                        />
                      </div>
                      <div>
                        <Label htmlFor="expiry">Expiry (minutes)</Label>
                        <Input id="expiry" placeholder="30" />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="negotiation-note">Negotiation note</Label>
                      <textarea
                        id="negotiation-note"
                        placeholder="Share settlement instructions or proof-of-funds context."
                        className="min-h-[96px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
                      />
                    </div>
                    <Button className="w-full">
                      <ArrowRight className="h-4 w-4" />
                      Send counter offer
                    </Button>
                  </div>

                  <div className="rounded-2xl border border-border/70 p-4 space-y-4">
                    <p className="text-sm font-semibold">Incoming offers</p>
                    <div className="space-y-3">
                      {actionableOffers.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No taker offers yet.</p>
                      ) : (
                        actionableOffers.map((offer) => (
                          <div
                            key={offer.id}
                            className="rounded-xl border border-border/70 p-3 text-sm shadow-sm shadow-black/5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-semibold">{offer.name}</p>
                              <span className="text-xs text-muted-foreground">{offer.expires} to respond</span>
                            </div>
                            <p className="mt-1 text-lg font-semibold">{offer.amount}</p>
                            <p className="text-xs text-muted-foreground">{offer.delta}</p>
                            <p className="mt-2 text-sm text-muted-foreground">{offer.message}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Button size="sm">Accept</Button>
                              <Button size="sm" variant="outline">
                                Counter
                              </Button>
                              <Button size="sm" variant="ghost">
                                Decline
                              </Button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 p-4">
                <p className="text-sm font-semibold mb-3">Agreement terms</p>
                <div className="grid gap-4 md:grid-cols-3">
                  {selectedListing.terms.map((term) => (
                    <div key={term.label} className="rounded-xl border border-border/60 p-3 text-sm">
                      <p className="text-xs uppercase text-muted-foreground">{term.label}</p>
                      <p className="mt-1 font-medium text-foreground">{term.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/80 shadow-lg shadow-black/5">
            <CardHeader>
              <CardTitle>Maker command center</CardTitle>
              <CardDescription>Respond quickly to offers and keep every listing in a healthy state.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {actionableOffers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border/70 p-5 text-sm text-muted-foreground">
                  There are no offers awaiting a response. Sit tight or open negotiations on another listing.
                </div>
              ) : (
                actionableOffers.map((offer) => (
                  <div key={offer.id} className="rounded-2xl border border-border/70 p-4">
                    <p className="text-sm font-semibold">Respond to {offer.name}</p>
                    <p className="text-xs text-muted-foreground mb-3">
                      Offer expires in {offer.expires}. Accept to settle immediately or counter with new price.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button size="sm">
                        <ArrowUpRight className="h-4 w-4" />
                        Approve release
                      </Button>
                      <Button size="sm" variant="outline">
                        Send counter
                      </Button>
                      <Button size="sm" variant="ghost">
                        Snooze 10m
                      </Button>
                    </div>
                  </div>
                ))
              )}
              <div className="rounded-2xl border border-dashed border-primary/40 p-4 text-sm">
                <p className="font-semibold text-primary">Escrow health</p>
                <p className="text-muted-foreground">
                  All listings are funded and tracked. Add a watcher or enable auto-accept to boost conversions.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Button size="sm" variant="secondary">
                    Invite watcher
                  </Button>
                  <Button size="sm" variant="ghost">
                    Configure automations
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
