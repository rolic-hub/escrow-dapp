# escrow-dapp

An end-to-end escrow marketplace template:

- **Anchor 0.32 program** locking Token A in a PDA-owned vault with instructions to `make`, `take`, `refund`, and `view_offer`. Every escrow account records maker, mint pair, ask amounts, and emits `OfferPublished`/`OfferViewed` events.
- **Front-end marketplace** built with Next.js 15, Tailwind, and shadcn/ui that lets any connected wallet create offers, fulfill them, or log a view. Data is sourced directly from on-chain escrow accounts through Codama-generated clients.
- **Wallet-ready UX** powered by Wallet UI + Gill so mobile adapters, React Query, and RPC batching all work out of the box.
- **Codama generated SDK** (`anchor/src/client/js`) provides type-safe TS helpers for every instruction/account/event so both UI and tests stay in sync with the program.

## Getting Started

### Installation

#### Download the template

```shell
npx create-solana-dapp@latest -t gh:solana-foundation/templates/gill/escrow-dapp
```

#### Install Dependencies

```shell
npm install
```

### Project Layout Highlights

| Path | Description |
| ---- | ----------- |
| `anchor/programs/escrowdapp` | Anchor program with instructions in `src/instructions/{make,take,refund,view}.rs` and shared state/events. |
| `anchor/target/idl/escrowdapp.json` | Generated IDL—update it by running `npm run anchor-build`. |
| `anchor/src/client/js` | Codama-generated JS SDK for the program (imported via `@project/anchor`). |
| `src/features/escrowdapp` | Front-end feature module containing hooks (`data-access/`) and UI for creating/taking/viewing offers. |
| `src/components/solana` | Hooks for Wallet UI + Gill clients used across the app. |

## Apps

### anchor

This is a Solana program written in Rust using the Anchor framework.

#### Commands

You can use any normal anchor commands. Either move to the `anchor` directory and run the `anchor` command or prefix the
command with `npm run`, eg: `npm run anchor`.

#### Sync the program id:

Running this command will create a new keypair in the `anchor/target/deploy` directory and save the address to the
Anchor config file and update the `declare_id!` macro in the `./src/lib.rs` file of the program. This will also update
the constant in `anchor/src/basic-exports.ts` file.

```shell
npm run setup
```

#### Build the program:

```shell
npm run anchor-build
```

#### Start the test validator with the program deployed:

```shell
npm run anchor-localnet
```

#### Run the tests

```shell
npm run anchor-test
```

#### Deploy to Devnet

```shell
npm run anchor deploy --provider.cluster devnet
```

> **Note:** The current program uses `init_if_needed` ATAs; make sure your CLI/toolchain is Solana 2.x + Anchor 0.32 so the build links against the correct SDK. Set `[toolchain]` versions in `Anchor.toml` to enforce this.

### web

This is a React app that uses the Anchor generated client to interact with the Solana program.

#### Commands

Start the app

```shell
npm run dev
```

Build the app

```shell
npm run build
```
