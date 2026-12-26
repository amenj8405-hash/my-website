# AI Art Shop

A shop website for selling AI-made pictures, short videos, and T-shirts as
digital downloads and shipped shirts. It is published with GitHub Pages.

## How the shop works

- `products.json` is the list of pictures and videos for sale. The page builds
  the gallery from this file with `shop.js`.
- `shirts.json` is the list of shirts for sale. The page builds the shirt rack
  from this file with `shirts.js`.
- `images/` holds the picture files and shirt mockup pictures.
- `images/shirts/` holds the shirt design files.
- `bot/prompts.json` holds the prompts for the picture bot.
- `bot/shirt_prompts.json` holds the prompts for the shirt bot.
- `bot/make_art.py` makes one picture and adds it to `products.json`.
- `bot/make_shirt.py` makes one shirt design and adds it to `shirts.json`.
- `.github/workflows/make-art.yml` runs the picture bot every day, and also
  when you start it by hand.
- `.github/workflows/make-shirt.yml` runs the shirt bot every Wednesday, and
  also when you start it by hand.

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

Each picture costs $2.99. Any 2 pictures cost $5 together.
Each AI video costs $4.99.
Each shirt costs $24.99, in sizes S, M, L, XL and XXL.

To change prices, edit `products.json` (the cards), `shirts.json` (the shirt
cards), `DEFAULT_PRICE` in `bot/make_art.py` (new pictures), `DEFAULT_PRICE` in
`bot/make_video.py` (new videos), `DEFAULT_PRICE` in `bot/make_shirt.py` (new
shirts), and `SYSTEM_PROMPT` plus `localAnswer` in `support.js` (the support
chat), and the price text in `index.html`.

## AI videos

Videos are products with `"type": "video"` in `products.json`. A video product
can have a `"video"` value (for example `videos/ocean-sunset.mp4`). The gallery
shows a small video player and a Video badge on it. Videos without a `"video"`
file show the poster picture with the badge. Buyers pay the same way as for
pictures and get the video file by email.

## Shirts: AI designs on cotton T-shirts

The page has a **Shirts** section (`#shirts` in `index.html`, script
`shirts.js`). It reads `shirts.json`. Each shirt card has a Shirt badge, the
price and a Buy link to Cash App.

How a shirt order works:

1. The buyer pays $24.99 on Cash App to `$amenjohnson13`.
2. The buyer emails the receipt to amenj8405@gmail.com with the shirt name,
   size (S to XXL) and shipping address.
3. The owner makes the shirt with the design file (`design` value in
   `shirts.json`, saved in `images/shirts/`) and ships it to the buyer.

To get shirts printed and shipped for you, use a print-on-demand shop. Printify
and Printful are common choices. Both need a free account from you. Upload the
design file from `images/shirts/`, set your price, and they print and ship each
order. Shirts are still paid on Cash App for now, so you place the order by
hand when a buyer emails you.

## Turn on the shirt bot

`bot/make_shirt.py` makes one shirt design with WaveSpeedAI
(`wavespeed-ai/z-image/turbo`, same image model as the picture bot), puts the
design on a plain shirt picture, and adds the shirt to the top of `shirts.json`.
It uses the same key secret as the picture bot. Open the Actions tab, click
**Make AI shirt**, then click **Run workflow**. The workflow also runs every
Wednesday at 16:00 UTC. Change the prompts in `bot/shirt_prompts.json`.

## Shirt safety rules (keep the shop from getting banned)

Shirt shops and print-on-demand services can close your shop if a design uses
someone else's property. `bot/make_shirt.py` checks every prompt before it
makes a design. If the prompt names a brand, a real person, or bad content, the
run stops with an error. Keep these rules when you add prompts:

- No brand names or logos (Nike, Disney, Coca-Cola, teams, car makes, and so on).
- No real people (celebrities, athletes, politicians, singers).
- No copyrighted characters or franchises (Mickey Mouse, Pokémon, Star Wars,
  Mario, and so on).
- No hate, violence, weapons, drugs, sexual content, or shock images.
- No copied art. Every prompt must ask for something new that we made.
- No text or slogans in the design picture. AI text looks bad, and a slogan can
  be a trademark.

The bot also adds a rule to every prompt: original artwork, flat vector shirt
graphic, plain white background, no text, no logos, no brand names, no real
people. The blocked word list is `BLOCKED_RE` in `bot/make_shirt.py`.

When you choose a print-on-demand service, also read its content rules. If a
design looks like a copy of something famous, do not list it.

## Make your own video: first 5 free, then subscription

The shop page has a **Make your own AI video** form (`#make` in `index.html`,
script `video-request.js`). A visitor types an idea and their email, and the
button opens their email app with the request ready to send to
amenj8405@gmail.com. The owner makes the video with the video bot and emails
the file back.

Offer shown on the page and in the support chat:

- First 5 custom videos per customer are free.
- After 5 free videos: subscription of $9.99 a month for up to 10 videos a month,
  paid on Cash App to `$amenjohnson13`.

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
Sunday at 16:00 UTC. Each video costs about $0.24 to $0.48 in WaveSpeedAI
credits. Change the prompts in `bot/video_prompts.json`.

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

## Pages settings

In the repository, open Settings, then Pages. Set Source to "Deploy from a
branch", Branch to `main`, folder to `/ (root)`, and click Save.

## Live site

https://dreamframe.isroot.in/
