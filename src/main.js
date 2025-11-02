// Sélectionne explicitement la grille dans <main> (évite une éventuelle grille vide ailleurs)
const grid =
  document.querySelector('main .grid') || document.querySelector('.grid');

function shuffleGrid() {
  const cards = Array.from(grid.children);
  // Fisher-Yates shuffle pour un mélange uniforme
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = cards[i];
    cards[i] = cards[j];
    cards[j] = tmp;
  }
  // Réinsère dans le DOM dans le nouvel ordre
  cards.forEach((card) => grid.appendChild(card));
}

function resetBoard(cards) {
  cards.forEach((card) => {
    card.classList.add('hidden');
    card.classList.remove('revealed', 'matched');
    card.style.backgroundImage = '';
  });
}

function game() {
  shuffleGrid(); // Mélanger au lancement

  // Récupérer les cartes déjà dans le HTML
  const cards = document.querySelectorAll('.card');

  resetBoard(cards);

  cards.forEach((card) => {
    card.classList.add('hidden');
  });

  // Logique du jeu
  let firstCard = null;
  let secondCard = null;
  let lock = false;
  let attempts = 0;
  let pairstrouves = 0;

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      if (lock || !card.classList.contains('hidden')) return;

      // Révéler la carte
      card.classList.remove('hidden');
      card.classList.add('revealed');
      card.style.backgroundImage = `url(${card.dataset.value})`;

      if (!firstCard) {
        // première carte
        firstCard = card;
      } else {
        // deuxième carte
        secondCard = card;
        lock = true;
        attempts++;
        document.getElementById('counter').textContent =
          `Nombre d'essais : ${attempts}`;

        if (firstCard.dataset.value === secondCard.dataset.value) {
          // Paire trouvée
          setTimeout(() => {
            firstCard.classList.add('matched');
            secondCard.classList.add('matched');
            firstCard = null;
            secondCard = null;
            lock = false;
          }, 1000);

          // Vérifier si toutes les paires sont trouvées
          pairstrouves++;
          document.getElementById('counter2').textContent =
            `Nombre de pairs trouvées : ${pairstrouves}`;

          if (pairstrouves === cards.length / 2) {
            confetti({
              particleCount: 200,
              spread: 70,
              origin: { y: 0.6 }, // départ du milieu-haut
            });
            setTimeout(() => {
              cards.forEach((card) => {
                card.classList.add('hidden');
                card.classList.remove('matched');
              });
              attempts = 0;
              pairstrouves = 0;
              document.getElementById('counter').textContent =
                `Nombre d'essais : 0`;
              document.getElementById('counter2').textContent =
                `Nombre de pairs trouvées : 0`;
              game();
            }, 3000); // délai avant de relancer
          }
        } else {
          // Pas une paire → on les retourne
          setTimeout(() => {
            firstCard.classList.add('hidden');
            firstCard.classList.remove('revealed');
            firstCard.style.backgroundImage = '';
            secondCard.classList.add('hidden');
            secondCard.classList.remove('revealed');
            secondCard.style.backgroundImage = '';
            firstCard = null;
            secondCard = null;
            lock = false;
          }, 1000);
        }
      }
    });
  });
}

// Note: l'appel à `game()` est déclenché depuis `index.html` après le chargement du script.
// Nous évitons ici un appel double qui créerait des listeners en double.
