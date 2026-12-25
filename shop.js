(function () {
  var grid = document.getElementById("gallery-cards");
  if (!grid) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeCard(item) {
    var card = el("article", "card");

    var thumb = el("div", "thumb");
    var img = el("img");
    img.src = item.image;
    img.alt = item.title || "AI picture";
    img.loading = "lazy";
    thumb.appendChild(img);
    card.appendChild(thumb);

    var body = el("div", "card-body");
    body.appendChild(el("h3", "", item.title));
    if (item.description) body.appendChild(el("p", "", item.description));

    var row = el("div", "price-row");
    row.appendChild(el("span", "price", item.price));
    var buy = el("a", "button button-small", "Buy");
    buy.href = item.buy || "#contact";
    row.appendChild(buy);
    body.appendChild(row);

    card.appendChild(body);
    return card;
  }

  fetch("products.json")
    .then(function (res) {
      if (!res.ok) throw new Error("Could not load products.json");
      return res.json();
    })
    .then(function (items) {
      grid.textContent = "";
      items.forEach(function (item) {
        grid.appendChild(makeCard(item));
      });
    })
    .catch(function () {
      grid.textContent = "The gallery could not load. Please try again later.";
    });
})();
