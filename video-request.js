(function () {
  var form = document.getElementById("video-request");
  if (!form) return;
  var idea = document.getElementById("vr-idea");
  var email = document.getElementById("vr-email");
  var note = document.getElementById("vr-note");
  if (!idea || !email) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = idea.value.trim();
    var addr = email.value.trim();
    if (!text || !addr) return;

    var body =
      "Hello,\n\n" +
      "I want an AI video.\n\n" +
      "Idea: " +
      text +
      "\n" +
      "My email: " +
      addr +
      "\n\n" +
      "(From the Make your own AI video form at dreamframe.isroot.in. " +
      "I understand my first 5 videos are free, then a subscription is $9.99 a month.)";

    var link =
      "mailto:amenj8405@gmail.com?subject=" +
      encodeURIComponent("AI video request") +
      "&body=" +
      encodeURIComponent(body);

    window.location.href = link;
    if (note) {
      note.textContent =
        "Opening your email app with the request. Press Send in your email app to finish.";
    }
  });
})();
