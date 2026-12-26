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
    var isVideo = item.type === "video";
    var card = el("article", "card");

    var thumb = el("div", "thumb");
    if (isVideo && item.video) {
      var video = el("video");
      video.src = item.video;
      if (item.image) video.poster = item.image;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.controls = true;
      video.preload = "metadata";
      video.setAttribute("aria-label", item.title || "AI video");
      thumb.appendChild(video);
    } else {
      var img = el("img");
      img.src = item.image;
      img.alt = item.title || (isVideo ? "AI video" : "AI picture");
      img.loading = "lazy";
      thumb.appendChild(img);
    }
    if (isVideo) thumb.appendChild(el("span", "badge", "Video"));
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
