/* MyFit 5.85.0 - grocery prices checked against Alberta flyers (Sobeys/Safeway, Real Canadian Superstore,
   Walmart; Dec 10-16 2026). Regular (not sale) price per kg in CAD. These replace my estimates, the $8
   fallback, and a few Statistics Canada averages that the flyers showed were out of date.
   The user's own saved prices still win (itemCost517 checks myPrice517 first). */
(function(){
  const FLYER585 = {
    // Sobeys/Safeway
    "chicken wings":15, "ground turkey":17, "roast beef":30, "sliced ham":30,
    "smoked salmon":90, "cheese slice":24, "cream cheese":18, "tortilla":12, "burger bun":9,
    "hot dog bun":9, "bagel":8, "english muffin":13, "roti":11, "perogies":11, "cereal":11,
    "home fries":5, "maple syrup":20, "sauerkraut":6,
    // Real Canadian Superstore
    "chicken thighs skinless":17, "ground pork":11, "turkey bacon":20, "feta":28,
    "baked beans":4.5, "cashews":20, "paneer":17, "ginger":6, "honey":21,
    // Walmart
    "pork tenderloin":16, "pork chop":12, "chicken thighs skin on":11, "bacon":15,
    "cheddar cheese":16, "greek yogurt":9, "kraft dinner":12, "macaroni and cheese":12,
    "white rice":2.2, "sugar":2.2, "baguette":8, "sweet potato":4, "sardines":10
  };
  const LABEL = "Alberta grocery flyers, December 2026 (regular prices)";
  window.FLYER585 = FLYER585;
  const base = price516;
  price516 = function(n){ return Object.prototype.hasOwnProperty.call(FLYER585, n) ? FLYER585[n] : base(n); };
  if (typeof priceSource525 === "function") {
    const src = priceSource525;
    priceSource525 = function(n){ return Object.prototype.hasOwnProperty.call(FLYER585, n) ? false : src(n); };
  }
  if (typeof priceSheet517 === "function") {
    const sheet = priceSheet517;
    priceSheet517 = function(n, t){
      sheet.apply(this, arguments);
      if (!Object.prototype.hasOwnProperty.call(FLYER585, n)) return;
      const el = document.querySelector("#sheet517 .src525");
      if (el) el.textContent = "Source: " + LABEL + ". Type your real price to replace it.";
    };
  }
})();
