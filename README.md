# AI Art Shop

A shop website for selling AI-made pictures and short AI videos as digital
downloads. It is published with GitHub Pages.

## How the shop works

- `products.json` is the list of pictures and videos for sale. The page builds
  the gallery from this file with `shop.js`.
- `images/` holds the picture files.
- `bot/prompts.json` holds the prompts for the picture bot.
- `bot/make_art.py` makes one picture and adds it to `products.json`.
- `.github/workflows/make-art.yml` runs the picture bot every day, and also
  when you start it by hand.

Shirts are a separate website: **Dreamframe Tees** at
https://amenj8405-hash.github.io/shirts/ (repo `amenj8405-hash/shirts`).

## Turn on the picture bot

1. Make an account at https://wavespeed.ai and make an API key at
   https://wavespeed.ai/accesskey.
2. In this repo, open Settings > Secrets and variables > Actions, then click
   **New repository secret**. Name it `WAVESPEED_API_KEY` and paste the key.
3. Open the Actions tab, click **Make AI art**, then click **Run workflow**.
4. When the run is green, the new picture shows on the site.

The bot needs credits on your WaveSpeedAI account. Each run makes one picture.

## How to add or change prompts

Edit `bot/prompts.json`. Each run uses the first prompt and moves it to the
end of the list. You can also edit `title`, `description` and `price`.

## Prices

Each picture costs $0.99. Any 2 pictures cost $1.49 together.
Each AI video costs $1.99.

Why these prices are fair (WaveSpeedAI prices, December 2026):

- One picture costs about $0.005 to make. $0.99 is fair for a buyer and
  leaves room for payment fees.
- One 5 second video at 720p costs about $0.48 to make. $1.99 covers the cost
  and failed tries.
- The custom video plan (first 5 free, then $9.99 a month for up to 10 videos)
  costs about $4.75 a month in AI credits. The rest pays for the owner's time.
- The shirt shop price ($14.99) covers the print base cost (about $9.50) and
  card fees.

To change prices, edit `products.json` (the cards), `DEFAULT_PRICE` in
`bot/make_art.py` (new pictures), `DEFAULT_PRICE` in `bot/make_video.py` (new
videos), and `SYSTEM_PROMPT` plus `localAnswer` in `support.js` (the support
chat), and the price text in `index.html`.

## Launch offer (first 3 months)

20% off everything until March 31, 2027:

- Picture: $0.79 each, any 2 for $1.19 (regular: $0.99, 2 for $1.49).
- Gallery video: $1.59 (regular: $1.99).
- Custom video plan: $7.99 a month for the first 3 months, then $9.99 a month.
  The first 5 custom videos stay free.

How it works: `products.json` and the bots keep the regular prices. `shop.js`
and `support.js` show the 20% offer while the date is on or before
March 31, 2027 (`OFFER_END`). The banner, the card prices, the old price, the
chat answers and the chat facts all switch back by themselves after that date.
The shirt shop has the same offer (see its README).

The dates and banner live in `offer.css` (style only) and the `js-price` spans
in `index.html`.

To change or end the offer, edit `OFFER_END` and `OFFER_RATE` in `shop.js` and
the `OFFER_END` date in `support.js`, then edit the price text in `index.html`
and `support.js`.

## AI videos

Videos are products with `"type": "video"` in `products.json`. A video product
can have a `"video"` value (for example `videos/ocean-sunset.mp4`). The gallery
shows a small video player and a Video badge on it. Videos without a `"video"`
file show the poster picture with the badge. Buyers pay the same way as for
pictures and get the video file by email.

## Make your own video: first 5 free, then subscription

The shop page has a **Make your own AI video** form (`#make` in `index.html`,
script `video-request.js`). A visitor types an idea and their email, and the
button opens their email app with the request ready to send to
amenj8405@gmail.com. The owner makes the video with the video bot and emails
the file back.

Offer shown on the page and in the support chat:

- First 5 custom videos per customer are free.
- After 5 free videos: subscription of $9.99 a month for up to 10 videos a month,
  paid by card or Cash App at https://cash.app/$amenjohnson13.

GitHub Pages cannot count videos per customer, block free requests, or charge
recurring payments. The owner checks the customer's email history by hand and
sends a Cash App request for the subscription when the 5 free videos are used.
To change the numbers, edit the text in `#make` in `index.html`, and
`SYSTEM_PROMPT` plus `localAnswer` in `support.js`.

For automatic limits and automatic monthly card payments, use a checkout
service. Payhip sells memberships with free trials and recurring card payments
(free plan: 5% fee per sale plus payment processing; see payhip.com). Setting
that up needs the owner's Payhip/Stripe account.

## Turn on the video bot

`bot/make_video.py` makes one 5 second video with WaveSpeedAI
(`alibaba/happywan/text-to-video`, 720p) and adds it to `products.json`.
It uses the same key secret as the picture bot. Open the Actions tab, click
**Make AI video**, then click **Run workflow**. The workflow also runs every
Sunday at 16:00 UTC. Each video costs about $0.48 in WaveSpeedAI credits.
Change the prompts in `bot/video_prompts.json`.

## How buyers pay

Buyers pay at https://cash.app/$amenjohnson13 with a debit card, a credit card
(Visa, Mastercard, American Express, Discover), or their Cash App balance. Every
picture has a `buy` value in `products.json` that points to that link. New
pictures made by the bots also use that link (`DEFAULT_BUY` in `bot/make_art.py`
and `bot/make_video.py`).

After paying, the buyer emails the receipt to amenj8405@gmail.com. Then send the
full-size file back by email. GitHub Pages cannot check payments or send files,
so this step is manual.

Venmo and PayPal are coming soon.

### Turn on card payments

Card payments need a Cash App for Business account. A personal Cash App account
can only receive money from other Cash App accounts. To turn on cards for the
same link:

1. Open the Cash App app. Tap the profile icon (top right), then **Create a
   business account**. Follow the steps to verify your identity and business.
2. Move the `$amenjohnson13` cashtag to the business account when Cash App
   asks. If you pick a new cashtag instead, send it to me and I will update
   the links on both sites, `products.json`, and the bots.
3. Test it: open https://cash.app/$amenjohnson13 in a private browser window.
   When you see the card form (debit or credit card), cards are on. A green
   business badge shows in the app.

Cash App takes a fee from each business payment: 2.6% + $0.15 on payments
from a Cash App account. Other card fees are shown in the app. Cash App does
not support every business type (for example partnerships and large
corporations); see https://cash.app/help/us/en-US/6546.

If you would rather use another card service, Stripe Payment Links need a
Stripe account. Send me the links and I will add them to the Buy buttons.

## Support chat

The Support button at the bottom right opens a chat helper. `support.js` sends
the question to the free Pollinations text API (`https://text.pollinations.ai/openai`).
No account or key is needed. The free plan allows one reply every 45 seconds
per visitor network. If the API is busy or slow, the chat uses set answers
from `localAnswer` in `support.js`.

To change the shop facts the AI uses, edit `SYSTEM_PROMPT` in `support.js`
and the set answers in `localAnswer`.

### When a visitor asks for an agent

If a visitor writes "agent", "human", "real person", or "owner", the chat does
not ask the AI. It shows an **Email the owner** button. The button opens the
visitor's email app with their message ready to send to amenj8405@gmail.com,
and a **Copy owner email** button copies the address. GitHub Pages has no
server, so the chat cannot carry live two-way messages by itself.

### Live two-way chat (optional, Tawk.to)

For real live chat with a human (you), use Tawk.to. It is free forever, has
phone apps, and can open chats from the visitor's message.

1. Sign up at https://dashboard.tawk.to/signup (free).
2. In the dashboard, open **Administration**, then **Chat Widget**.
3. Copy the widget code and send it to me. The code is public and safe to
   share. It looks like `https://embed.tawk.to/PROPERTY_ID/WIDGET_ID`.
4. I add it to `index.html` before `</body>` and remove `support.js`.
   Then the Tawk.to chat (with its free AI Assist) runs the chat, and you
   answer in the Tawk.to web dashboard or phone app.

## Security

See [SECURITY.md](SECURITY.md) for what protects the site and the steps the owner
must take (2FA, secret keys, key rotation). If you add a chat widget such as
Tawk.to or a shop embed, update the Content Security Policy in `index.html`, or
the widget will be blocked.

## Pages settings

In the repository, open Settings, then Pages. Set Source to "Deploy from a
branch", Branch to `main`, folder to `/ (root)`, and click Save.

## Live site

https://dreamframe.isroot.in/
