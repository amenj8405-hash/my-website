# AI Art Shop

A shop website for selling AI-made pictures as digital downloads.
It is published with GitHub Pages at https://dreamframe.isroot.in/.

## How the shop works

- `products.json` is the list of pictures for sale. The page builds the gallery
  from this file with `shop.js`.
- `images/` holds the picture files.
- `bot/prompts.json` holds the prompts for the picture bot.
- `bot/make_art.py` makes one picture and adds it to `products.json`.
- `.github/workflows/make-art.yml` runs the bot every day, and also when you
  start it by hand.

## Turn on the picture bot

1. Make an account at https://wavespeed.ai and make an API key at
   https://wavespeed.ai/accesskey.
2. In this repo, open Settings > Secrets and variables > Actions, then click
   **New repository secret**. Name it `waveaiapi` and paste the key.
3. Open the Actions tab, click **Make AI art**, then click **Run workflow**.
4. When the run is green, the new picture shows on the site.

The bot needs credits on your WaveSpeedAI account. Each run makes one picture.

## How to add or change prompts

Edit `bot/prompts.json`. Each run uses the first prompt and moves it to the
end of the list. You can also edit `title`, `description` and `price`.

## How buyers pay

Buyers pay with Cash App at https://cash.app/$amenjohnson13. Every picture has a
`buy` value in `products.json` that points to that link. New pictures made by
the bot also use that link.

After paying, the buyer emails the receipt to amenj8405@gmail.com. Then send the
full-size file back by email. GitHub Pages cannot check payments or send files,
so this step is manual.

Venmo and PayPal are coming soon.

For debit and credit card payments, the Cash App account must be a Cash App for
Business account. A personal Cash App account can only receive money from other
Cash App accounts.

## Pages settings

Custom domain: `dreamframe.isroot.in` (file `CNAME`). Source: branch `main`,
folder `/ (root)`.
