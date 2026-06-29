(function () {
  "use strict";

  var CATEGORIES = {
    single: {
      label: "シングル",
      files: [
        "sin-1.jpg", "sin-2.jpg", "sin-3.jpg", "sin-4.jpg", "sin-5.jpg",
        "sin-6.jpg", "sin-7.jpg", "sin-8.jpg", "sin-9.gif", "sin-10.jpg",
        "sin-11.jpg", "sin-12.jpg", "sin-13.jpg", "sin-14.jpg", "sin-15.jpg",
        "sin-16.jpeg", "sin-17.jpg", "sin-18.jpg"
      ]
    },
    album: {
      label: "アルバム",
      files: ["al-1.png", "al-2.jpg", "al-3.jpg", "al-4.jpg", "al-5.jpg", "al-6.jpg"]
    },
    miniAlbum: {
      label: "ミニアルバム",
      files: ["mal-1.jpg", "mal-2.jpg"]
    },
    dvdBd: {
      label: "DVD&BD",
      files: ["db-1.jpg", "db-2.jpg"]
    },
    digital: {
      label: "デジタル",
      files: [
        "dig-1.jpg", "dig-2.jpg", "dig-3.jpg", "dig-4.jpg", "dig-5.jpg",
        "dig-6.jpeg", "dig-7.jpg", "dig-8.jpg", "dig-9.jpeg", "dig-10.jpeg",
        "dig-11.jpg", "dig-12.jpg", "dig-13.jpeg", "dig-14.jpg", "dig-15.jpg",
        "dig-16.jpeg", "dig-17.jpg", "dig-18.jpeg", "dig-19.jpg", "dig-20.jpg",
        "dig-21.jpeg", "dig-22.jpg", "dig-23.jpg"
      ]
    }
  };

  var IMG_DIR = "img/";
  var FLIP_BACK_DELAY = 800;
  var CARD_ASPECT = 1;
  var BOARD_GAP = 10;

  var homeScreen = document.getElementById("home-screen");
  var gameScreen = document.getElementById("game-screen");
  var board = document.getElementById("board");
  var categoryLabelEl = document.getElementById("category-label");
  var moveCountEl = document.getElementById("move-count");
  var pairCountEl = document.getElementById("pair-count");
  var clearOverlay = document.getElementById("clear-overlay");
  var clearStatsEl = document.getElementById("clear-stats");

  var state = {
    categoryKey: null,
    flipped: [],
    locked: false,
    moveCount: 0,
    matchedPairs: 0,
    totalPairs: 0
  };

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildDeck(files) {
    var deck = [];
    files.forEach(function (file, index) {
      deck.push({ pairId: index, file: file });
      deck.push({ pairId: index, file: file });
    });
    return shuffle(deck);
  }

  function updateStatus() {
    categoryLabelEl.textContent = CATEGORIES[state.categoryKey].label;
    moveCountEl.textContent = "手数: " + state.moveCount;
    pairCountEl.textContent = "残り: " + (state.totalPairs - state.matchedPairs) + " / " + state.totalPairs + " 組";
  }

  function renderBoard(deck) {
    board.innerHTML = "";
    deck.forEach(function (cardData) {
      var card = document.createElement("div");
      card.className = "card";
      card.dataset.pairId = String(cardData.pairId);

      var inner = document.createElement("div");
      inner.className = "card-inner";

      var back = document.createElement("div");
      back.className = "card-face card-back-design";

      var front = document.createElement("div");
      front.className = "card-face card-front-image";
      var img = document.createElement("img");
      img.src = IMG_DIR + cardData.file;
      img.alt = "";
      front.appendChild(img);

      inner.appendChild(back);
      inner.appendChild(front);
      card.appendChild(inner);

      card.addEventListener("click", function () {
        handleCardClick(card);
      });

      board.appendChild(card);
    });
  }

  function fitBoard(cardCount) {
    var width = board.clientWidth;
    var height = board.clientHeight;
    if (!width || !height || !cardCount) return;

    var bestCols = 1;
    var bestSize = 0;
    for (var cols = 1; cols <= cardCount; cols++) {
      var rows = Math.ceil(cardCount / cols);
      var widthFromCols = (width - BOARD_GAP * (cols - 1)) / cols;
      var widthFromRows = ((height - BOARD_GAP * (rows - 1)) / rows) * CARD_ASPECT;
      var cardWidth = Math.min(widthFromCols, widthFromRows);
      if (cardWidth > bestSize) {
        bestSize = cardWidth;
        bestCols = cols;
      }
    }

    var cardHeight = bestSize / CARD_ASPECT;
    board.style.gridTemplateColumns = "repeat(" + bestCols + ", " + bestSize + "px)";
    board.style.gridAutoRows = cardHeight + "px";
  }

  function handleCardClick(card) {
    if (state.locked) return;
    if (card.classList.contains("flipped") || card.classList.contains("matched")) return;

    card.classList.add("flipped");
    state.flipped.push(card);

    if (state.flipped.length === 2) {
      state.locked = true;
      state.moveCount++;
      updateStatus();
      evaluatePair();
    }
  }

  function evaluatePair() {
    var first = state.flipped[0];
    var second = state.flipped[1];
    var isMatch = first.dataset.pairId === second.dataset.pairId;

    if (isMatch) {
      window.setTimeout(function () {
        first.classList.add("matched");
        second.classList.add("matched");
        state.matchedPairs++;
        state.flipped = [];
        state.locked = false;
        updateStatus();
        if (state.matchedPairs === state.totalPairs) {
          window.setTimeout(showClear, 500);
        }
      }, 350);
    } else {
      window.setTimeout(function () {
        first.classList.remove("flipped");
        second.classList.remove("flipped");
        state.flipped = [];
        state.locked = false;
      }, FLIP_BACK_DELAY);
    }
  }

  function showClear() {
    clearStatsEl.textContent =
      CATEGORIES[state.categoryKey].label + " / 手数: " + state.moveCount + " / " + state.totalPairs + "組";
    clearOverlay.classList.remove("hidden");
  }

  function hideClear() {
    clearOverlay.classList.add("hidden");
  }

  function startGame(categoryKey) {
    var category = CATEGORIES[categoryKey];
    var deck = buildDeck(category.files);

    state.categoryKey = categoryKey;
    state.flipped = [];
    state.locked = false;
    state.moveCount = 0;
    state.matchedPairs = 0;
    state.totalPairs = category.files.length;

    hideClear();
    updateStatus();
    renderBoard(deck);

    homeScreen.classList.remove("active");
    gameScreen.classList.add("active");

    fitBoard(deck.length);
  }

  function goHome() {
    hideClear();
    gameScreen.classList.remove("active");
    homeScreen.classList.add("active");
    board.innerHTML = "";
  }

  document.querySelectorAll(".category-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      startGame(btn.dataset.category);
    });
  });

  document.getElementById("home-btn").addEventListener("click", goHome);
  document.getElementById("back-home-btn").addEventListener("click", goHome);
  document.getElementById("retry-btn").addEventListener("click", function () {
    startGame(state.categoryKey);
  });

  window.addEventListener("resize", function () {
    if (gameScreen.classList.contains("active")) {
      fitBoard(state.totalPairs * 2);
    }
  });
})();
