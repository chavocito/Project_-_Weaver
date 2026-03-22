<template>
  <section class="hero">
    <div class="hero-content">
      <p class="tag">Seasonal cards, reimagined</p>
      <h1 class="page-title">Send a gift card that feels like a moment.</h1>
      <p class="page-subtitle">
        Build a personalized card, drop in sparkling assets, and add a playful guess-the-gift
        surprise. Share it instantly with a single link.
      </p>
      <div class="hero-actions">
        <NuxtLink to="/cards/new" class="button">Start a card</NuxtLink>
        <NuxtLink to="/auth" class="button outline">Sign in</NuxtLink>
      </div>
    </div>
    <div class="hero-preview card-panel">
      <h2>Holiday Preview</h2>
      <p class="preview-message">"You make every season shine. Guess what's inside?"</p>
      <div class="preview-assets">
        <img src="/assets/evergreen-stars.svg" alt="Evergreen stars" />
        <img src="/assets/sparkle-burst.svg" alt="Sparkle burst" />
      </div>
      <div class="preview-game">
        <p>Hint 1: It's warm.</p>
        <p>Hint 2: You'll wear it daily.</p>
        <button class="button">Reveal Surprise</button>
      </div>
    </div>
  </section>

  <section class="grid two feature-grid">
    <div class="card-panel">
      <h3>Design your vibe</h3>
      <p>
        Pick a seasonal template, set the tone with custom messages, and switch between portrait or
        landscape layouts instantly.
      </p>
    </div>
    <div class="card-panel">
      <h3>Add playful surprises</h3>
      <p>
        Build a guess-the-gift game with hints and a reveal moment. Perfect for birthdays, holidays,
        or romantic occasions.
      </p>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  gap: 32px;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  align-items: center;
}

.hero-preview h2 {
  font-family: 'Fraunces', serif;
  margin-top: 0;
}

.preview-message {
  font-size: 1.1rem;
  margin-bottom: 16px;
}

.preview-assets {
  display: flex;
  gap: 16px;
}

.preview-assets img {
  width: 90px;
  border-radius: 18px;
}

.preview-game {
  margin-top: 20px;
  background: #fff6e8;
  padding: 16px;
  border-radius: 16px;
}

.hero-actions {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

.feature-grid {
  margin-top: 48px;
}
</style>
