(function(){
  // ---- Tax rules (England, Wales & Northern Ireland) ----
  var YEARS = {
    "2026-27": {
      label: "2026/27", allowance: 1000, pa: 12570, taperStart: 100000,
      basicBand: 37700, addlStart: 125140,
      c4Lower: 12570, c4Upper: 50270, c4Main: 0.06, c4Top: 0.02,
      spt: 7105, register: "5 October 2027", file: "31 January 2028"
    },
    "2027-28": {
      label: "2027/28", allowance: 3000, pa: 12570, taperStart: 100000,
      basicBand: 37700, addlStart: 125140,
      c4Lower: 12570, c4Upper: 50270, c4Main: 0.06, c4Top: 0.02,
      spt: null, register: "5 October 2028", file: "31 January 2029"
    }
  };

  function personalAllowance(income, y){
    if (income <= y.taperStart) return y.pa;
    return Math.max(0, y.pa - Math.floor((income - y.taperStart) / 2));
  }
  function incomeTax(income, y){
    var taxable = Math.max(0, income - personalAllowance(income, y));
    var basic = Math.min(taxable, y.basicBand);
    var higher = Math.min(Math.max(taxable - y.basicBand, 0), y.addlStart - y.basicBand);
    var addl = Math.max(taxable - y.addlStart, 0);
    return basic * 0.20 + higher * 0.40 + addl * 0.45;
  }
  function class4(profit, y){
    var main = Math.max(0, Math.min(profit, y.c4Upper) - y.c4Lower);
    var top = Math.max(0, profit - y.c4Upper);
    return main * y.c4Main + top * y.c4Top;
  }
  // Exposed for testing
  window.ResaleTaxCalc = function(yearKey, gross, costs, other){
    var y = YEARS[yearKey];
    var res = { year: y, gross: gross, costs: costs, other: other };
    res.underAllowance = gross <= y.allowance;
    res.profitAllowance = Math.max(0, gross - y.allowance);
    res.profitExpenses = Math.max(0, gross - costs);
    res.method = res.profitExpenses < res.profitAllowance ? "expenses" : "allowance";
    var profit = res.underAllowance ? 0 : Math.min(res.profitAllowance, res.profitExpenses);
    res.profit = profit;
    res.tax = Math.max(0, incomeTax(other + profit, y) - incomeTax(other, y));
    res.nic = class4(profit, y);
    res.total = res.tax + res.nic;
    return res;
  };

  var form = document.getElementById("calc");
  if (!form) return;
  var moneyStep = document.getElementById("moneyStep");
  var out = document.getElementById("result");

  function val(id){
    var v = String(document.getElementById(id).value).replace(/[£,\s]/g, "");
    var n = parseFloat(v);
    return isFinite(n) && n > 0 ? n : 0;
  }
  function gbp(n){
    return n.toLocaleString("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: n % 1 === 0 ? 0 : 2, minimumFractionDigits: n % 1 === 0 ? 0 : 2 });
  }
  function selected(name){ return form.querySelector('input[name="' + name + '"]:checked').value; }

  function toggleMoney(){
    moneyStep.hidden = selected("kind") === "own";
  }
  form.addEventListener("change", function(e){
    if (e.target.name === "kind") toggleMoney();
  });
  toggleMoney();

  var reportingNote = '<div class="note"><strong>About platform reporting:</strong> if you make 30 or more sales or earn around £1,700 (€2,000) in a calendar year, the platform will share your details with HMRC. That on its own does not mean you owe tax.</div>';

  form.addEventListener("submit", function(e){
    e.preventDefault();
    var yearKey = selected("year");
    var kind = selected("kind");
    var html = "";

    if (kind === "own"){
      html += '<div class="verdict good"><h2>You most likely owe no tax</h2>' +
        '<p>Selling your own used belongings is not trading. You are usually selling for less than you paid, so there is no profit for HMRC to tax and nothing to report.</p></div>' +
        '<p>Two things to keep in mind:</p><ul class="clean">' +
        '<li>Selling a single valuable item (jewellery, art, collectables) for more than £6,000 can bring Capital Gains Tax into play.</li>' +
        '<li>If you start buying things specifically to resell, choose “Things I buy to resell” above and run the numbers.</li></ul>' +
        reportingNote;
      render(html); return;
    }

    var gross = val("gross"), costs = val("costs"), other = val("other");
    var r = window.ResaleTaxCalc(yearKey, gross, costs, other);
    var y = r.year;

    if (r.underAllowance){
      html += '<div class="verdict good"><h2>No tax and nothing to report</h2>' +
        '<p>Your sales of ' + gbp(gross) + ' are within the ' + gbp(y.allowance) + ' trading allowance for ' + y.label + '. You don’t need to register for Self Assessment for this income.</p></div>';
      if (yearKey === "2026-27"){
        html += '<div class="note tip"><strong>Good to know:</strong> from 6 April 2027 the allowance rises to £3,000, giving you more room to grow tax-free next tax year.</div>';
      }
      html += reportingNote;
      render(html); return;
    }

    var bestLabel = r.method === "expenses" ? "Deduct your actual costs" : "Use the " + gbp(y.allowance) + " trading allowance";
    if (r.total > 0){
      html += '<div class="verdict warn"><h2>You need to tell HMRC</h2>' +
        '<p>Estimated extra tax for ' + y.label + ':</p><div class="big">' + gbp(Math.round(r.total)) + '</div>' +
        '<p>Best option: <strong>' + bestLabel + '</strong>.</p></div>';
    } else {
      html += '<div class="verdict warn"><h2>You need to tell HMRC, but probably owe nothing</h2>' +
        '<p>Your sales are above the ' + gbp(y.allowance) + ' allowance, so you must register for Self Assessment. With your figures the estimated tax is £0.</p>' +
        '<p>Best option: <strong>' + bestLabel + '</strong>.</p></div>';
    }

    html += '<table><thead><tr><th>Option</th><th class="num">Taxable profit</th></tr></thead><tbody>' +
      '<tr class="' + (r.method === "allowance" ? "best" : "") + '"><td>Sales minus ' + gbp(y.allowance) + ' allowance' + (r.method === "allowance" ? '<span class="tag">Best</span>' : '') + '</td><td class="num">' + gbp(r.profitAllowance) + '</td></tr>' +
      '<tr class="' + (r.method === "expenses" ? "best" : "") + '"><td>Sales minus your costs' + (r.method === "expenses" ? '<span class="tag">Best</span>' : '') + '</td><td class="num">' + gbp(r.profitExpenses) + '</td></tr>' +
      '</tbody></table>';

    html += '<table><thead><tr><th>Breakdown</th><th class="num">Amount</th></tr></thead><tbody>' +
      '<tr><td>Extra Income Tax</td><td class="num">' + gbp(Math.round(r.tax)) + '</td></tr>' +
      '<tr><td>Class 4 National Insurance</td><td class="num">' + gbp(Math.round(r.nic)) + '</td></tr>' +
      '<tr><td><strong>Total</strong></td><td class="num"><strong>' + gbp(Math.round(r.total)) + '</strong></td></tr>' +
      '</tbody></table>';

    html += '<p><strong>Key dates for ' + y.label + ':</strong></p><ul class="clean">' +
      '<li>Register for Self Assessment by <strong>' + y.register + '</strong> (if you haven’t before)</li>' +
      '<li>File your tax return and pay by <strong>' + y.file + '</strong></li></ul>';

    if (yearKey === "2026-27" && gross <= 3000){
      html += '<div class="note tip"><strong>Next tax year this changes:</strong> from 6 April 2027 the allowance rises to £3,000. With the same sales in 2027/28 you would owe nothing and have nothing to report.</div>';
    }
    if (y.spt && r.profit > 0 && r.profit < y.spt && other < 12570){
      html += '<div class="note">Your profit is below ' + gbp(y.spt) + ', so it won’t count towards your State Pension automatically. You can choose to pay voluntary Class 2 National Insurance (£3.65 a week) to protect your record.</div>';
    }
    html += reportingNote;
    render(html);
  });

  function render(html){
    out.innerHTML = html + '<p class="disclaimer">This is an estimate for people living in England, Wales or Northern Ireland, using ' +
      'standard rates and the full Personal Allowance (reduced above £100,000). It is not tax advice. Scottish Income Tax bands differ.</p>';
    out.style.display = "block";
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }
})();
