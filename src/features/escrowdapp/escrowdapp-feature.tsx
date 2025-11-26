'use client'

import { useState } from 'react'
import { AppHero } from '@/components/app-hero'
import { useSolana } from '@/components/solana/use-solana'
import { WalletDropdown } from '@/components/wallet-dropdown'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn, ellipsify } from '@/lib/utils'
import { EscrowdappUiProgramExplorerLink } from './ui/escrowdapp-ui-program-explorer-link'
import { useMakeOfferMutation } from './data-access/use-make-offer-mutation'
import { useTakeOfferMutation } from './data-access/use-take-offer-mutation'
import { useViewOfferMutation } from './data-access/use-view-offer-mutation'
import { EscrowOfferView, useEscrowOffersQuery } from './data-access/use-escrow-offers-query'
import { UiWalletAccount } from '@wallet-ui/react'

const initialMakeForm = {
  seed: '',
  mintA: '',
  mintB: '',
  tokenAAmount: '',
  tokenBAmount: '',
}

export default function EscrowdappFeature() {
  const { account } = useSolana()
  if (!account) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="hero py-[64px]">
          <div className="hero-content text-center space-y-4">
            <p className="text-lg text-muted-foreground">Connect a wallet to create or fulfill escrow offers.</p>
            <WalletDropdown />
          </div>
        </div>
      </div>
    )
  }

  return <EscrowContent account={account} />
}

function EscrowContent({ account }: { account: UiWalletAccount }) {
  const offersQuery = useEscrowOffersQuery()
  const [makeForm, setMakeForm] = useState(initialMakeForm)
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null)
  const makeMutation = useMakeOfferMutation({ account })
  const takeMutation = useTakeOfferMutation({ account })
  const viewMutation = useViewOfferMutation({ account })
  const offers = offersQuery.data ?? []
  const selectedOffer = offers.find((offer) => offer.address === selectedAddress) ?? null

  const canCreateOffer =
    makeForm.seed && makeForm.mintA && makeForm.mintB && makeForm.tokenAAmount && makeForm.tokenBAmount

  const handleCreateOffer = async () => {
    if (!canCreateOffer) {
      return
    }

    try {
      await makeMutation.mutateAsync({
        seed: BigInt(makeForm.seed),
        mintA: makeForm.mintA.trim(),
        mintB: makeForm.mintB.trim(),
        tokenAAmount: BigInt(makeForm.tokenAAmount),
        tokenBAmount: BigInt(makeForm.tokenBAmount),
      })
      setMakeForm(initialMakeForm)
      offersQuery.refetch().catch(() => {})
    } catch {
      // Errors surface via the mutation toast.
    }
  }

  const handleFulfillOffer = () => {
    if (!selectedOffer) {
      return
    }

    takeMutation.mutate({
      maker: selectedOffer.maker,
      seed: selectedOffer.seed,
      mintA: selectedOffer.mintA,
      mintB: selectedOffer.mintB,
    })
  }

  const handleViewOffer = () => {
    if (!selectedOffer) {
      return
    }

    viewMutation.mutate({
      maker: selectedOffer.maker,
      seed: selectedOffer.seed,
    })
  }

  return (
    <div className="space-y-8 pb-16">
      <AppHero
        title="Escrow offers"
        subtitle="Lock Token A, advertise what Token B you expect, and let takers fulfill or counter."
      >
        <p className="mt-6 text-sm text-muted-foreground">
          Program address:{' '}
          <span className="font-mono text-foreground">
            <EscrowdappUiProgramExplorerLink />
          </span>
        </p>
      </AppHero>

      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
        <Card className="shadow-lg border-border/60">
          <CardHeader>
            <CardTitle>Create escrow offer</CardTitle>
            <CardDescription>Deposit Token A into the vault and publish what you expect for Token B.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="seed">Seed (u64)</Label>
                <Input
                  id="seed"
                  inputMode="numeric"
                  value={makeForm.seed}
                  onChange={(event) => setMakeForm((prev) => ({ ...prev, seed: event.target.value }))}
                  placeholder="e.g. 1"
                />
              </div>
              <div>
                <Label htmlFor="token-a-amount">Token A amount</Label>
                <Input
                  id="token-a-amount"
                  inputMode="numeric"
                  value={makeForm.tokenAAmount}
                  onChange={(event) => setMakeForm((prev) => ({ ...prev, tokenAAmount: event.target.value }))}
                  placeholder="lamports / smallest units"
                />
              </div>
              <div>
                <Label htmlFor="mint-a">Token A mint</Label>
                <Input
                  id="mint-a"
                  value={makeForm.mintA}
                  onChange={(event) => setMakeForm((prev) => ({ ...prev, mintA: event.target.value }))}
                  placeholder="Mint address"
                />
              </div>
              <div>
                <Label htmlFor="mint-b">Token B mint</Label>
                <Input
                  id="mint-b"
                  value={makeForm.mintB}
                  onChange={(event) => setMakeForm((prev) => ({ ...prev, mintB: event.target.value }))}
                  placeholder="Mint address"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="token-b-amount">Token B ask (what taker sends)</Label>
                <Input
                  id="token-b-amount"
                  inputMode="numeric"
                  value={makeForm.tokenBAmount}
                  onChange={(event) => setMakeForm((prev) => ({ ...prev, tokenBAmount: event.target.value }))}
                  placeholder="lamports / smallest units"
                />
              </div>
            </div>
            <Button
              onClick={handleCreateOffer}
              disabled={!canCreateOffer || makeMutation.isPending}
              className="w-full"
            >
              {makeMutation.isPending ? 'Submitting offer…' : 'Create escrow offer'}
            </Button>
            <p className="text-xs text-muted-foreground">
              Make sure you already hold Token A in your wallet. The associated token account for the escrow vault is
              derived automatically.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-border/60">
          <CardHeader>
            <CardTitle>Offer actions</CardTitle>
            <CardDescription>
              Select a live offer to review the on-chain details, fulfill it, or record that you viewed it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedOffer ? (
              <SelectedOfferDetails
                offer={selectedOffer}
                onFulfill={handleFulfillOffer}
                onView={handleViewOffer}
                isFulfilling={takeMutation.isPending}
                isViewing={viewMutation.isPending}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-border/70 p-4 text-sm text-muted-foreground">
                Pick an offer from the list to see token details.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mx-auto max-w-6xl border-border/60 shadow-lg">
        <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Active escrow offers</CardTitle>
            <CardDescription>Every entry corresponds to a PDA derived from the maker address and seed.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => offersQuery.refetch()} disabled={offersQuery.isFetching}>
            {offersQuery.isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {offersQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading offers…</p>
          ) : offersQuery.isError ? (
            <p className="text-sm text-destructive">Unable to fetch offers for this cluster.</p>
          ) : offers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/70 p-6 text-sm text-muted-foreground">
              No escrow accounts found. Create one above to seed the marketplace.
            </div>
          ) : (
            offers.map((offer) => (
              <button
                key={offer.address}
                className={cn(
                  'w-full rounded-2xl border p-4 text-left transition-colors',
                  offer.address === selectedAddress
                    ? 'border-primary bg-primary/5'
                    : 'border-border/60 hover:border-primary/40 hover:bg-primary/5',
                )}
                onClick={() => setSelectedAddress(offer.address)}
              >
                <OfferSummary offer={offer} />
              </button>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function OfferSummary({ offer }: { offer: EscrowOfferView }) {
  const createdAt = Number(offer.createdAt) * 1000
  const createdLabel = Number.isFinite(createdAt)
    ? new Date(createdAt).toLocaleString()
    : 'Unknown timestamp'

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">Seed {offer.seed.toString()}</p>
        <span className="text-xs font-mono text-muted-foreground">{ellipsify(offer.address, 4)}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-xs uppercase text-muted-foreground">Token A locked</p>
          <p className="font-semibold">{offer.tokenAAmount.toString()}</p>
          <p className="text-xs text-muted-foreground">{ellipsify(offer.mintA, 5)}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-muted-foreground">Token B ask</p>
          <p className="font-semibold">{offer.tokenBAmount.toString()}</p>
          <p className="text-xs text-muted-foreground">{ellipsify(offer.mintB, 5)}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-muted-foreground">Maker</p>
          <p className="font-semibold">{ellipsify(offer.maker, 5)}</p>
          <p className="text-xs text-muted-foreground">{createdLabel}</p>
        </div>
      </div>
    </div>
  )
}

function SelectedOfferDetails({
  offer,
  onFulfill,
  onView,
  isFulfilling,
  isViewing,
}: {
  offer: EscrowOfferView
  onFulfill: () => void
  onView: () => void
  isFulfilling: boolean
  isViewing: boolean
}) {
  const createdAt = Number(offer.createdAt) * 1000
  const createdLabel = Number.isFinite(createdAt)
    ? new Date(createdAt).toLocaleString()
    : 'Unknown timestamp'

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border/70 p-3">
          <p className="text-xs uppercase text-muted-foreground">Maker</p>
          <p className="font-mono text-sm">{offer.maker}</p>
        </div>
        <div className="rounded-xl border border-border/70 p-3">
          <p className="text-xs uppercase text-muted-foreground">Escrow PDA</p>
          <p className="font-mono text-sm">{offer.address}</p>
        </div>
        <div className="rounded-xl border border-border/70 p-3">
          <p className="text-xs uppercase text-muted-foreground">Token A locked</p>
          <p className="font-semibold">{offer.tokenAAmount.toString()}</p>
          <p className="text-xs text-muted-foreground">{offer.mintA}</p>
        </div>
        <div className="rounded-xl border border-border/70 p-3">
          <p className="text-xs uppercase text-muted-foreground">Token B ask</p>
          <p className="font-semibold">{offer.tokenBAmount.toString()}</p>
          <p className="text-xs text-muted-foreground">{offer.mintB}</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Created at: {createdLabel}</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onFulfill} disabled={isFulfilling}>
          {isFulfilling ? 'Fulfilling…' : 'Fulfill offer'}
        </Button>
        <Button onClick={onView} variant="outline" disabled={isViewing}>
          {isViewing ? 'Recording…' : 'Record view'}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        When you fulfill an offer the program moves Token B from your account to the maker, then releases Token A from
        the vault into your wallet.
      </p>
    </div>
  )
}
