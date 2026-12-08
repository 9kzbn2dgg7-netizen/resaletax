(function(){
  var box = document.getElementById("checker");
  if (!box) return;
  var q2 = box.querySelector('[data-q="2"]');
  var out = box.querySelector(".checker-out");
  var state = {};

  var RESULTS = {
    own:    [["ok","No tax to pay"],["ok","No tax to pay"]],
    under1: [["ok","Tax-free, nothing to report"],["ok","Tax-free, nothing to report"]],
    "1to3": [["act","Tell HMRC, tax may be due"],["ok","Tax-free, nothing to report"]],
    over3:  [["act","Tell HMRC, tax may be due"],["act","Tell HMRC, tax may be due"]]
  };
  var NOTES = {
    own: "Selling your own used things is not trading. Even if a platform reports you after 30 sales, there is normally nothing to pay.",
    under1: "Your trading sales are within the trading allowance in both tax years.",
    "1to3": "This is exactly the group the April 2027 change helps: above the £1,000 allowance now, but under the new £3,000 limit next tax year.",
    over3: "You are above the allowance in both years. Your actual tax depends on your costs and other income."
  };

  function show(key){
    var r = RESULTS[key];
    out.innerHTML =
      '<div class="verdict-grid">' +
      '<div class="vcell ' + r[0][0] + '"><small>2026/27 · now</small><strong>' + r[0][1] + '</strong></div>' +
      '<div class="vcell ' + r[1][0] + '"><small>From 6 April 2027</small><strong>' + r[1][1] + '</strong></div>' +
      '</div><p class="sub" style="margin:12px 0 0">' + NOTES[key] + '</p>' +
      (key === "own" ? '' : '<a class="next" href="/tax-calculator/">Work out the exact amount →</a>');
    out.hidden = false;
  }

  box.addEventListener("click", function(e){
    var b = e.target.closest(".chip");
    if (!b) return;
    var group = b.parentNode;
    group.querySelectorAll(".chip").forEach(function(c){ c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
    var q = b.closest(".q").getAttribute("data-q");
    state[q] = b.getAttribute("data-v");
    if (q === "1"){
      if (state[1] === "own"){ q2.hidden = true; show("own"); }
      else {
        q2.hidden = false;
        if (state[2]) show(state[2]); else out.hidden = true;
      }
    } else {
      show(state[2]);
    }
  });
})();
