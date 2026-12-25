# AI Art Shop

A simple shop website for selling AI-made pictures as digital downloads.
It is published with GitHub Pages.

## How to add your pictures

1. Put your image files in the `images/` folder. For example: `images/picture-1.jpg`.
2. In `index.html`, in the gallery, replace the placeholder line:
   `<img src="images/placeholder-1.svg" alt="Picture placeholder" />`
   with:
   `<img src="images/picture-1.jpg" alt="Describe the picture" />`
3. Change the title, the short text and the price for each picture in `index.html`.

## How to add payment links

Each Buy button is a link. For example:

`<a class="button button-small" href="#contact">Buy</a>`

Replace `#contact` with your real checkout link for that picture.
You get the checkout link from the service you use to take payments.

## Pages settings

In the repository, open Settings, then Pages. Set Source to "Deploy from a
branch", Branch to `main`, folder to `/ (root)`, and click Save.

## Live site

https://amenj8405-hash.github.io/my-website/
