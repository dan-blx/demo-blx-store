(function () {
  var searchBar = document.getElementById('searchBar');
  var searchInput = document.getElementById('searchInput');
  var searchClose = document.getElementById('searchClose');
  var searchToggles = document.querySelectorAll('.header-icon-btn[title="Search"]');

  // ---- Toggle search bar ----
  function openSearch() {
    searchBar.classList.add('open');
    setTimeout(function () { searchInput.focus(); }, 100);
  }

  function closeSearch() {
    searchBar.classList.remove('open');
    searchInput.value = '';
    resetProducts();
  }

  searchToggles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (searchBar.classList.contains('open')) {
        closeSearch();
      } else {
        openSearch();
      }
    });
  });

  searchClose.addEventListener('click', closeSearch);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && searchBar.classList.contains('open')) {
      closeSearch();
    }
  });

  // ---- Product grid filtering (index page) ----
  var productGrid = document.querySelector('.product-section .product-grid');
  var productCards = productGrid ? Array.from(productGrid.querySelectorAll('.product-card')) : [];
  var resultCount = document.querySelector('.result-count');
  var noResultsEl = null;

  // Cache original names for restoring highlights
  var originalNames = productCards.map(function (card) {
    return card.querySelector('.product-name').innerHTML;
  });

  function filterProducts(query) {
    if (!productGrid) return;

    var q = query.toLowerCase().trim();

    // Remove existing no-results message
    if (noResultsEl) {
      noResultsEl.remove();
      noResultsEl = null;
    }

    if (!q) {
      resetProducts();
      return;
    }

    var visibleCount = 0;

    productCards.forEach(function (card, i) {
      var name = card.querySelector('.product-name');
      var brand = card.querySelector('.product-brand');
      var text = (name.textContent + ' ' + brand.textContent).toLowerCase();

      if (text.indexOf(q) !== -1) {
        card.style.display = '';
        // Highlight match in name
        name.innerHTML = highlightMatch(originalNames[i], q);
        visibleCount++;
      } else {
        card.style.display = 'none';
        name.innerHTML = originalNames[i];
      }
    });

    // Update result count
    if (resultCount) {
      resultCount.innerHTML = 'Showing <strong>' + visibleCount + '</strong> result' + (visibleCount !== 1 ? 's' : '') + ' for "<strong>' + escapeHtml(query) + '</strong>"';
    }

    // Show no-results message
    if (visibleCount === 0) {
      noResultsEl = document.createElement('div');
      noResultsEl.className = 'search-no-results';
      noResultsEl.innerHTML = 'No products found for "<strong>' + escapeHtml(query) + '</strong>"';
      productGrid.appendChild(noResultsEl);
    }
  }

  function resetProducts() {
    if (!productGrid) return;

    // Remove no-results message
    if (noResultsEl) {
      noResultsEl.remove();
      noResultsEl = null;
    }

    productCards.forEach(function (card, i) {
      card.style.display = '';
      card.querySelector('.product-name').innerHTML = originalNames[i];
    });

    if (resultCount) {
      resultCount.innerHTML = 'Showing all <strong>' + productCards.length + '</strong> results';
    }
  }

  function highlightMatch(html, query) {
    // Strip existing highlights first
    var text = html.replace(/<\/?[^>]+(>|$)/g, '');
    var lower = text.toLowerCase();
    var idx = lower.indexOf(query.toLowerCase());
    if (idx === -1) return html;

    var before = escapeHtml(text.substring(0, idx));
    var match = text.substring(idx, idx + query.length);
    var after = escapeHtml(text.substring(idx + query.length));
    return before + '<span class="search-highlight">' + escapeHtml(match) + '</span>' + after;
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---- Live search on input ----
  searchInput.addEventListener('input', function () {
    filterProducts(searchInput.value);
  });

  // ---- Cross-page: Enter key goes to global search results ----
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && searchInput.value.trim()) {
      window.location.href = 'search-results.html?search=' + encodeURIComponent(searchInput.value.trim());
    }
  });

  // ---- On page load: check for ?search= param ----
  var params = new URLSearchParams(window.location.search);
  var searchParam = params.get('search');
  if (searchParam) {
    openSearch();
    searchInput.value = searchParam;
    filterProducts(searchParam);
  }
})();
